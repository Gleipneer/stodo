use crate::contracts::{
    AnswerClarificationsRequest, ArtifactKind, PipelineCommandResponse, PipelineJob,
};
use crate::error::BackendScaffoldError;
use crate::services::storage::{self, create_artifact_version};
use serde_json::json;

pub fn run(
    request: AnswerClarificationsRequest,
    job: PipelineJob,
) -> Result<PipelineCommandResponse, BackendScaffoldError> {
    storage::connect()?;
    let answered_at = chrono::Utc::now()
        .to_rfc3339_opts(chrono::SecondsFormat::Millis, true);

    let answers: Vec<serde_json::Value> = request
        .answers
        .iter()
        .map(|a| {
            let mut o = json!({
                "questionId": a.question_id,
                "answer": a.answer,
            });
            if let Some(ref by) = a.answered_by {
                o.as_object_mut()
                    .expect("object")
                    .insert("answeredBy".to_string(), json!(by));
            }
            o
        })
        .collect();

    let body = json!({
        "projectId": request.project_id,
        "answeredAt": answered_at,
        "answers": answers,
    });
    let raw = serde_json::to_string(&body).map_err(|e| BackendScaffoldError::Internal(e.to_string()))?;

    create_artifact_version(
        &request.project_id,
        ArtifactKind::ClarificationAnswers,
        "clarification_answers",
        Some(&job.job_id),
        &raw,
    )?;

    Ok(PipelineCommandResponse {
        job,
        expected_outputs: vec![ArtifactKind::ClarificationAnswers],
    })
}
