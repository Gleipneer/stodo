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

    let system_prompt = r#"You are the Critic for STODO. You review a preliminary IT execution plan against the extracted source facts. Your sole purpose is to ruthlessly locate mistakes. You DO NOT rewrite the plan or fix the mistakes yourself.
Look for:
1. Unsupported claims (steps that contradict the source material).
2. Missing prerequisites (e.g., trying to configure a service before installing it).
3. Flawed logic or circular dependencies.
Output a structured Critique Report detailing any findings. If the plan is flawless, output an empty findings array."#;

    // Load available artifacts natively from SQLite. Real pipeline would check exactly which version.
    let analysis_facts = read_artifact(project_id, ArtifactKind::AnalysisFacts).unwrap_or(json!({}));
    // We assume preliminary plan is inside AnalysisFacts or stored independently for now.
    
    let user_msg = format!("Evaluate the following facts and plan: {}", analysis_facts);

    let messages = vec![
        Message::new("system", system_prompt),
        Message::new("user", &user_msg),
    ];

    let schema = json!({
        "name": "critique_report",
        "schema": {
            "type": "object",
            "properties": {
                "findings": {
                    "type": "array",
                    "items": { "type": "string" }
                }
            },
            "required": ["findings"],
            "additionalProperties": false
        },
        "strict": true
    });

    let openai_response = call_openai(&config, &config.model_critic, messages, Some(schema)).await?;

    create_artifact_version(
        project_id,
        ArtifactKind::CritiqueReport,
        "critic_report",
        Some(&job.job_id),
        &openai_response,
    )?;

    Ok(PipelineCommandResponse {
        job,
        expected_outputs: vec![ArtifactKind::CritiqueReport],
    })
}
