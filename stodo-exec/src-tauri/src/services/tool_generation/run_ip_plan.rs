use crate::contracts::{PipelineCommandResponse, PipelineJob};
use crate::error::BackendScaffoldError;

pub fn run(
    _project_id: &str,
    _job: PipelineJob,
) -> Result<PipelineCommandResponse, BackendScaffoldError> {
    Err(BackendScaffoldError::NotImplemented(
        "tool_generation::run_ip_plan",
    ))
}
