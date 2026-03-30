mod local_review;

use std::collections::HashSet;

use crate::contracts::{ArtifactKind, PipelineCommandResponse, PipelineJob, ValidateProjectRequest};
use crate::error::BackendScaffoldError;
use crate::services::storage::{self, create_artifact_version, read_artifact};

pub fn run_review(
    request: ValidateProjectRequest,
    job: PipelineJob,
) -> Result<PipelineCommandResponse, BackendScaffoldError> {
    storage::connect()?;
    let plan = read_artifact(&request.project_id, ArtifactKind::Plan)?;
    let manifest = read_artifact(&request.project_id, ArtifactKind::SourceManifest)?;
    let empty_paths = HashSet::new();
    let report = local_review::build_review_report(&plan, &manifest, &empty_paths)?;
    let raw = serde_json::to_string(&report).map_err(|e| BackendScaffoldError::Internal(e.to_string()))?;

    create_artifact_version(
        &request.project_id,
        ArtifactKind::ReviewReport,
        "review_report",
        Some(&job.job_id),
        &raw,
    )?;

    Ok(PipelineCommandResponse {
        job,
        expected_outputs: vec![ArtifactKind::ReviewReport],
    })
}
