pub mod run_ip_plan;

use crate::contracts::{ExportAuditBundleRequest, PipelineCommandResponse, PipelineJob};
use crate::error::BackendScaffoldError;

pub fn export_audit_bundle(
    _request: ExportAuditBundleRequest,
    _job: PipelineJob,
) -> Result<PipelineCommandResponse, BackendScaffoldError> {
    Err(BackendScaffoldError::NotImplemented(
        "tool_generation::export_audit_bundle",
    ))
}

pub fn run_ip_plan(
    project_id: &str,
    job: PipelineJob,
) -> Result<PipelineCommandResponse, BackendScaffoldError> {
    run_ip_plan::run(project_id, job)
}
