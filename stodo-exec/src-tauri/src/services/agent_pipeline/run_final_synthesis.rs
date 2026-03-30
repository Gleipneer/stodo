use crate::contracts::{PipelineCommandResponse, PipelineJob, ArtifactKind};
use crate::error::BackendScaffoldError;
use super::config::AppConfig;
use super::client::{call_openai, Message};
use serde_json::json;
use crate::services::storage::{create_artifact_version, read_artifact};

pub async fn run(
    project_id: &str,
    job: PipelineJob,
) -> Result<PipelineCommandResponse, BackendScaffoldError> {
    let config = AppConfig::load().map_err(|e| BackendScaffoldError::Internal(e))?;

    let system_prompt = r#"You are the Final Synthesizer for STODO. You must construct the final, canonical step-by-step IT operational plan.
RULES:
1. Address EVERY point raised in the Critique Report by appropriately altering the affected steps.
2. Integrate the user's Clarification Answers as absolute truth.
3. Every single task must have a clear title, a description, and at least one verifiable acceptance criteria.
4. If any detail remains missing and unresolved, move it explicitly to the 'assumptions' or 'blockers' fields of the plan. Do NOT hide missing parameters inside a step instruction.
5. You MUST maintain traceability by referencing the source IDs from the manifest where appropriate.
Generate the final output matching the strict plan.json schema."#;

    let analysis_facts = read_artifact(project_id, ArtifactKind::AnalysisFacts).unwrap_or(json!({}));
    let critic = read_artifact(project_id, ArtifactKind::CritiqueReport).unwrap_or(json!({}));

    let user_msg = format!("Combine these inputs into a final plan.\nFacts: {}\nCritique: {}", analysis_facts, critic);

    let messages = vec![
        Message::new("system", system_prompt),
        Message::new("user", &user_msg),
    ];

    let schema = json!({
        "name": "final_plan",
        "schema": {
            "type": "object",
            "properties": {
                "tasks": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "id": { "type": "string" },
                            "title": { "type": "string" },
                            "description": { "type": "string" },
                            "verification": { "type": "string" }
                        },
                        "required": ["id", "title", "description", "verification"],
                        "additionalProperties": false
                    }
                },
                "assumptions": { "type": "array", "items": { "type": "string" } },
                "blockers": { "type": "array", "items": { "type": "string" } }
            },
            "required": ["tasks", "assumptions", "blockers"],
            "additionalProperties": false
        },
        "strict": true
    });

    let openai_response = call_openai(&config, &config.model_final, messages, Some(schema)).await?;

    create_artifact_version(
        project_id,
        ArtifactKind::Plan,
        "final_plan",
        Some(&job.job_id),
        &openai_response,
    )?;

    Ok(PipelineCommandResponse {
        job,
        expected_outputs: vec![ArtifactKind::Plan],
    })
}
