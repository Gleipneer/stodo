use chrono::{SecondsFormat, Utc};
use serde_json::{json, Value};
use std::collections::{HashMap, HashSet};

use crate::error::BackendScaffoldError;

fn as_str(v: &Value) -> Option<&str> {
    v.as_str()
}

fn rotate_cycle(ids: &[String]) -> Vec<String> {
    if ids.is_empty() {
        return ids.to_vec();
    }
    let mut best = ids.to_vec();
    for index in 1..ids.len() {
        let rotated: Vec<String> = ids[index..]
            .iter()
            .chain(ids[..index].iter())
            .cloned()
            .collect();
        if rotated.join("\0") < best.join("\0") {
            best = rotated;
        }
    }
    best
}

fn normalize_cycle_key(cycle: &[String]) -> String {
    let body: Vec<String> = if cycle.len() >= 2 && cycle.first() == cycle.last() {
        cycle[..cycle.len() - 1].to_vec()
    } else {
        cycle.to_vec()
    };
    rotate_cycle(&body).join(">")
}

fn detect_circular_dependencies(steps: &[Value]) -> Vec<Vec<String>> {
    let mut step_map: HashMap<String, Vec<String>> = HashMap::new();
    for step in steps {
        let Some(id) = step.get("id").and_then(as_str).map(str::to_string) else {
            continue;
        };
        let deps = step
            .get("dependsOn")
            .and_then(|d| d.as_array())
            .map(|arr| {
                arr.iter()
                    .filter_map(|v| v.as_str().map(str::to_string))
                    .collect::<Vec<_>>()
            })
            .unwrap_or_default();
        step_map.insert(id, deps);
    }

    let mut visited = HashSet::<String>::new();
    let mut stack: Vec<String> = Vec::new();
    let mut visiting = HashSet::<String>::new();
    let mut found = HashSet::<String>::new();
    let mut cycles: Vec<Vec<String>> = Vec::new();

    fn visit(
        step_id: &str,
        step_map: &HashMap<String, Vec<String>>,
        visited: &mut HashSet<String>,
        stack: &mut Vec<String>,
        visiting: &mut HashSet<String>,
        found: &mut HashSet<String>,
        cycles: &mut Vec<Vec<String>>,
    ) {
        visiting.insert(step_id.to_string());
        stack.push(step_id.to_string());

        if let Some(step_deps) = step_map.get(step_id) {
            for dependency in step_deps {
                if !step_map.contains_key(dependency) {
                    continue;
                }
                if visiting.contains(dependency) {
                    if let Some(index) = stack.iter().position(|s| s == dependency) {
                        let mut cycle: Vec<String> = stack[index..].to_vec();
                        cycle.push(dependency.clone());
                        let key = normalize_cycle_key(&cycle);
                        if !found.contains(&key) {
                            found.insert(key);
                            cycles.push(cycle);
                        }
                    }
                    continue;
                }
                if !visited.contains(dependency) {
                    visit(
                        dependency,
                        step_map,
                        visited,
                        stack,
                        visiting,
                        found,
                        cycles,
                    );
                }
            }
        }

        stack.pop();
        visiting.remove(step_id);
        visited.insert(step_id.to_string());
    }

    for step in steps {
        let Some(id) = step.get("id").and_then(as_str) else {
            continue;
        };
        if !visited.contains(id) {
            visit(id, &step_map, &mut visited, &mut stack, &mut visiting, &mut found, &mut cycles);
        }
    }

    cycles
}

fn step_ids_missing_source_refs(steps: &[Value]) -> Vec<String> {
    let mut out = Vec::new();
    for step in steps {
        let Some(id) = step.get("id").and_then(as_str) else {
            continue;
        };
        let refs = step
            .get("sourceRefs")
            .and_then(|r| r.as_array())
            .cloned()
            .unwrap_or_default();
        if refs.is_empty() {
            out.push(id.to_string());
        }
    }
    out
}

fn step_ids_missing_verification(steps: &[Value]) -> Vec<String> {
    let mut out = Vec::new();
    for step in steps {
        let Some(id) = step.get("id").and_then(as_str) else {
            continue;
        };
        let ver = step
            .get("verification")
            .and_then(|r| r.as_array())
            .cloned()
            .unwrap_or_default();
        if ver.is_empty() {
            out.push(id.to_string());
        }
    }
    out
}

fn step_ids_low_confidence(steps: &[Value]) -> Vec<String> {
    let mut out = Vec::new();
    for step in steps {
        let Some(id) = step.get("id").and_then(as_str) else {
            continue;
        };
        if let Some(c) = step.get("confidence").and_then(|c| c.as_f64()) {
            if c < 0.75 {
                out.push(id.to_string());
            }
        }
    }
    out
}

fn structural_warnings(steps: &[Value]) -> Vec<String> {
    let mut warnings = Vec::new();
    let step_map: HashSet<String> = steps
        .iter()
        .filter_map(|s| s.get("id").and_then(as_str).map(str::to_string))
        .collect();

    for step in steps {
        let Some(id) = step.get("id").and_then(as_str) else {
            continue;
        };
        let deps = step
            .get("dependsOn")
            .and_then(|d| d.as_array())
            .cloned()
            .unwrap_or_default();
        for dep in deps {
            let Some(d) = dep.as_str() else { continue };
            if d == id {
                warnings.push(format!("Step {id} depends on itself"));
            } else if !step_map.contains(d) {
                warnings.push(format!("Step {id} depends on missing step {d}"));
            }
        }
    }
    warnings
}

fn missing_manifest_paths(
    source_manifest_json: &Value,
    available_paths: &HashSet<String>,
) -> Vec<String> {
    let mut missing = Vec::new();
    if available_paths.is_empty() {
        return missing;
    }
    if let Some(items) = source_manifest_json.get("items").and_then(|i| i.as_array()) {
        for item in items {
            if let Some(p) = item.get("path").and_then(as_str) {
                if !available_paths.contains(p) {
                    missing.push(p.to_string());
                }
            }
            if let Some(p) = item.get("extractedTextPath").and_then(as_str) {
                if !available_paths.contains(p) {
                    missing.push(p.to_string());
                }
            }
        }
    }
    missing.sort();
    missing.dedup();
    missing
}

/// Deterministic structural review (aligned with frontend `generateReviewReport`).
pub fn build_review_report(
    plan_json: &Value,
    source_manifest_json: &Value,
    available_paths: &HashSet<String>,
) -> Result<Value, BackendScaffoldError> {
    let plan_id = plan_json
        .get("planId")
        .and_then(as_str)
        .ok_or_else(|| BackendScaffoldError::Internal("plan.planId missing".into()))?;

    let steps = plan_json
        .get("steps")
        .and_then(|s| s.as_array())
        .cloned()
        .unwrap_or_default();

    let missing_source_refs = step_ids_missing_source_refs(&steps);
    let missing_verification = step_ids_missing_verification(&steps);
    let low_confidence_steps = step_ids_low_confidence(&steps);
    let circular_dependencies = detect_circular_dependencies(&steps);
    let mut warnings = structural_warnings(&steps);

    for path in missing_manifest_paths(source_manifest_json, available_paths) {
        warnings.push(format!(
            "Source manifest path is missing from bundle: {path}"
        ));
    }

    let generated_at = Utc::now().to_rfc3339_opts(SecondsFormat::Millis, true);

    Ok(json!({
        "planId": plan_id,
        "schemaValid": true,
        "missingSourceRefs": missing_source_refs,
        "missingVerification": missing_verification,
        "circularDependencies": circular_dependencies,
        "lowConfidenceSteps": low_confidence_steps,
        "warnings": warnings,
        "generatedAt": generated_at,
    }))
}
