use crate::contracts::{AnalyzeProjectRequest, PipelineCommandResponse, PipelineJob, ArtifactKind};
use crate::error::BackendScaffoldError;
use super::config::AppConfig;
use super::client::{call_openai, Message};
use serde_json::json;
use crate::services::storage::{create_artifact_version, read_artifact};

pub async fn run(
    request: AnalyzeProjectRequest,
    job: PipelineJob,
) -> Result<PipelineCommandResponse, BackendScaffoldError> {
    let config = AppConfig::load().map_err(|e| BackendScaffoldError::Internal(e))?;

    // In a real pipeline we read the source manifest. For the synthetic test, we assume the user's free text in the request.
    // Wait, AnalyzeProjectRequest structure? We just pass "Start working on X" as user context.
    // For now:
    let system_prompt = r#"You are the Primary Analyst for STODO. You analyze IT operations material and output structured facts, a preliminary sequence of tasks, and identify explicit ambiguities.
RAW FACTS: Extract all hard facts (IPs, hostnames, roles, rules) without alteration. Treat user-provided free-text notes as first-class authoritative sources alongside documents.
PRELIMINARY PLAN: Outline the steps needed to complete the objective from start to finish. DO NOT finalize the plan and NEVER invent steps that are not supported by the sources.
AMBIGUITIES (Crucial): If there is missing information that prevents a safe, complete execution of a step, YOU MUST declare it as an ambiguity. NEVER guess.
"#;

    // Load source manifest from DB to provide context
    let source_manifest_json = read_artifact(&request.project_id, ArtifactKind::SourceManifest)
        .unwrap_or_else(|_| json!({"sources": []}));

    let user_msg = format!("Please perform primary analysis. Source Manifest: {}", source_manifest_json);

    let messages = vec![
        Message::new("system", system_prompt),
        Message::new("user", &user_msg),
    ];

    let schema = json!({
        "name": "primary_analysis_output",
        "schema": {
            "type": "object",
            "properties": {
                "facts": { "type": "array", "items": { "type": "string" } },
                "preliminary_plan_steps": { "type": "array", "items": { "type": "string" } },
                "ambiguities": { "type": "array", "items": { "type": "string" } }
            },
            "required": ["facts", "preliminary_plan_steps", "ambiguities"],
            "additionalProperties": false
        },
        "strict": true
    });

    let openai_response = call_openai(&config, &config.model_primary, messages, Some(schema)).await?;

    // Save outputs
    create_artifact_version(
        &request.project_id,
        ArtifactKind::AnalysisFacts,
        "facts",
        Some(&job.job_id),
        &openai_response,
    )?;

    // Parse to check for ambiguities
    let parsed: serde_json::Value = serde_json::from_str(&openai_response)
        .unwrap_or(json!({"ambiguities": []}));
        
    let needs_clarification = if let Some(ambiguities) = parsed.get("ambiguities").and_then(|a| a.as_array()) {
        !ambiguities.is_empty()
    } else {
        false
    };

    if needs_clarification {
        // Automatically build questions
        crate::services::clarification::build_questions(&request.project_id, job).await
    } else {
        // Return ok completed
        Ok(PipelineCommandResponse {
            job,
            expected_outputs: vec![ArtifactKind::AnalysisFacts],
        })
    }
}
