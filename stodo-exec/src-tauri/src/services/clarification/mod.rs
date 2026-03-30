pub mod apply_answers;
pub mod build_questions;

use crate::contracts::{AnswerClarificationsRequest, PipelineCommandResponse, PipelineJob};
use crate::error::BackendScaffoldError;

pub async fn build_questions(
    project_id: &str,
    job: PipelineJob,
) -> Result<PipelineCommandResponse, BackendScaffoldError> {
    build_questions::run(project_id, job).await
}

pub fn apply_answers(
    request: AnswerClarificationsRequest,
    job: PipelineJob,
) -> Result<PipelineCommandResponse, BackendScaffoldError> {
    apply_answers::run(request, job)
}
