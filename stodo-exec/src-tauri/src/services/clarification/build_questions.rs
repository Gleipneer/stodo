use crate::contracts::{ArtifactKind, PipelineCommandResponse, PipelineJob};
use crate::error::BackendScaffoldError;
use crate::services::agent_pipeline::client::{call_openai, Message};
use crate::services::agent_pipeline::config::AppConfig;
use crate::services::storage::{create_artifact_version, read_artifact};
use chrono::{SecondsFormat, Utc};
use serde_json::json;

pub async fn run(
    project_id: &str,
    job: PipelineJob,
) -> Result<PipelineCommandResponse, BackendScaffoldError> {
    let config = AppConfig::load().map_err(|e| BackendScaffoldError::Internal(e))?;

    let system_prompt = r#"You are the Clarification Builder for STODO. You are handed a list of ambiguities that block the completion of an IT operation plan.
Your job is to translate these ambiguities into a concise, actionable Queue of Questions for the human operator.
For each ambiguity:
- Formulate exactly one clear question.
- Explain WHY the answer is needed.
- Specify WHAT part of the plan it blocks.
- Assign a severity (High if it blocks the entire deployment/security concept, Low if it blocks a minor cosmetic task).
- If there are obvious candidate choices based on standard practices, list them as suggested answers WITHOUT guessing which one is right."#;

    let analysis_facts = read_artifact(project_id, ArtifactKind::AnalysisFacts).unwrap_or(json!({}));
    
    let user_msg = format!("Based on these analysis facts containing ambiguities, build the clarification queue:\n{}", analysis_facts);

    let messages = vec![
        Message::new("system", system_prompt),
        Message::new("user", &user_msg),
    ];

    let schema = json!({
        "name": "clarification_queue_questions",
        "schema": {
            "type": "object",
            "properties": {
                "questions": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "id": { "type": "string" },
                            "question": { "type": "string" },
                            "reason": { "type": "string" },
                            "blocks": { "type": "array", "items": { "type": "string" } },
                            "severity": { "type": "string", "enum": ["low", "medium", "high"] },
                            "suggestedAnswers": { "type": "array", "items": { "type": "string" } }
                        },
                        "required": ["id", "question", "reason", "blocks", "severity", "suggestedAnswers"],
                        "additionalProperties": false
                    }
                }
            },
            "required": ["questions"],
            "additionalProperties": false
        },
        "strict": true
    });

    let openai_response = call_openai(&config, &config.model_primary, messages, Some(schema)).await?;

    let parsed: serde_json::Value = serde_json::from_str(&openai_response)
        .map_err(|e| BackendScaffoldError::Internal(e.to_string()))?;
    let generated_at = Utc::now().to_rfc3339_opts(SecondsFormat::Millis, true);
    let wrapped = json!({
        "projectId": project_id,
        "generatedAt": generated_at,
        "questions": parsed.get("questions").cloned().unwrap_or(json!([])),
    });
    let raw = serde_json::to_string(&wrapped).map_err(|e| BackendScaffoldError::Internal(e.to_string()))?;

    create_artifact_version(
        project_id,
        ArtifactKind::ClarificationQueue,
        "clarification_queue",
        Some(&job.job_id),
        &raw,
    )?;

    Ok(PipelineCommandResponse {
        job,
        expected_outputs: vec![ArtifactKind::ClarificationQueue],
    })
}
