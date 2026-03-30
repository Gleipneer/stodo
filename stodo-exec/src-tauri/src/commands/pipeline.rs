use crate::contracts::{
    parse_artifact_kind, AnalyzeProjectRequest, AnswerClarificationsRequest, ExportAuditBundleRequest,
    IngestProjectInputRequest, PipelineCommandResponse, PipelineJobType, RegeneratePlanRequest,
    ValidateProjectRequest,
};
use crate::error::BackendScaffoldError;
use crate::services::{
    agent_pipeline, clarification, document_analysis, jobs, review_engine, storage, tool_generation,
};

#[tauri::command]
pub fn ingest_project_input(
    request: IngestProjectInputRequest,
) -> Result<PipelineCommandResponse, BackendScaffoldError> {
    let job = jobs::new_queued_job(&request.project_id, PipelineJobType::Ingest);
    document_analysis::prepare_ingest(request, job)
}

#[tauri::command]
pub async fn analyze_project(
    request: AnalyzeProjectRequest,
) -> Result<PipelineCommandResponse, BackendScaffoldError> {
    let job = jobs::new_queued_job(&request.project_id, PipelineJobType::Analyze);
    agent_pipeline::run_primary_analysis(request, job).await
}

#[tauri::command]
pub fn answer_clarifications(
    request: AnswerClarificationsRequest,
) -> Result<PipelineCommandResponse, BackendScaffoldError> {
    let job = jobs::new_queued_job(&request.project_id, PipelineJobType::Clarify);
    clarification::apply_answers(request, job)
}

#[tauri::command]
pub async fn regenerate_plan(
    request: RegeneratePlanRequest,
) -> Result<PipelineCommandResponse, BackendScaffoldError> {
    let job = jobs::new_queued_job(&request.project_id, PipelineJobType::Synthesize);
    agent_pipeline::run_final_synthesis(&request.project_id, job).await
}

#[tauri::command]
pub fn validate_project(
    request: ValidateProjectRequest,
) -> Result<PipelineCommandResponse, BackendScaffoldError> {
    let job = jobs::new_queued_job(&request.project_id, PipelineJobType::Validate);
    review_engine::run_review(request, job)
}

#[tauri::command]
pub fn export_audit_bundle(
    request: ExportAuditBundleRequest,
) -> Result<PipelineCommandResponse, BackendScaffoldError> {
    let job = jobs::new_queued_job(&request.project_id, PipelineJobType::Export);
    tool_generation::export_audit_bundle(request, job)
}

#[tauri::command]
pub async fn run_critic_stage(
    project_id: String,
) -> Result<PipelineCommandResponse, BackendScaffoldError> {
    let job = jobs::new_queued_job(&project_id, PipelineJobType::Critic);
    agent_pipeline::run_critic(&project_id, job).await
}

#[tauri::command]
pub fn get_latest_artifact_json(
    project_id: String,
    artifact_type: String,
) -> Result<Option<String>, BackendScaffoldError> {
    let kind = parse_artifact_kind(&artifact_type)?;
    storage::connect()?;
    match storage::read_artifact_optional(&project_id, kind)? {
        Some(v) => serde_json::to_string(&v)
            .map(Some)
            .map_err(|e| BackendScaffoldError::Internal(e.to_string())),
        None => Ok(None),
    }
}
