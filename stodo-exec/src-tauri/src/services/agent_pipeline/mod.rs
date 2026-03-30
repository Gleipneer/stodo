pub mod run_critic;
pub mod run_final_synthesis;
pub mod run_primary_analysis;
pub mod config;
pub mod client;
pub mod spec;

use crate::contracts::{AnalyzeProjectRequest, PipelineCommandResponse, PipelineJob};
use crate::error::BackendScaffoldError;

pub async fn run_primary_analysis(
    request: AnalyzeProjectRequest,
    job: PipelineJob,
) -> Result<PipelineCommandResponse, BackendScaffoldError> {
    run_primary_analysis::run(request, job).await
}

pub async fn run_critic(project_id: &str, job: PipelineJob) -> Result<PipelineCommandResponse, BackendScaffoldError> {
    run_critic::run(project_id, job).await
}

pub async fn run_final_synthesis(
    project_id: &str,
    job: PipelineJob,
) -> Result<PipelineCommandResponse, BackendScaffoldError> {
    run_final_synthesis::run(project_id, job).await
}
