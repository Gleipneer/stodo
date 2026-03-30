use crate::contracts::{
    ArtifactKind, IngestProjectInputRequest, IngestSourceInput, PipelineCommandResponse, PipelineJob,
};
use crate::error::BackendScaffoldError;
use crate::services::storage::{self, create_artifact_version};
use serde_json::json;

fn normalize_file_type(ft: &str) -> &'static str {
    match ft.to_lowercase().as_str() {
        "pdf" => "pdf",
        "markdown" | "md" => "markdown",
        "text" | "txt" => "text",
        "image" | "png" | "jpg" | "jpeg" | "gif" | "webp" => "image",
        "docx" => "docx",
        _ => "other",
    }
}

fn source_item_json(s: &IngestSourceInput) -> serde_json::Value {
    let ft = normalize_file_type(&s.file_type);
    let inline = s.inline_text.clone().unwrap_or_default();
    let path = s
        .path
        .clone()
        .unwrap_or_else(|| format!("inline/{}", s.source_id));
    json!({
        "sourceId": s.source_id,
        "fileName": s.label,
        "fileType": ft,
        "usedInPlan": true,
        "path": path,
        "extractedTextPath": format!("inline/{}.txt", s.source_id),
        "inlineText": inline,
    })
}

pub fn run(
    request: IngestProjectInputRequest,
    job: PipelineJob,
) -> Result<PipelineCommandResponse, BackendScaffoldError> {
    storage::connect()?;
    storage::upsert_project(&request.project_id, &request.project_id)?;

    let bundle_id = format!("ingest-{}", request.project_id);
    let items: Vec<serde_json::Value> = request.sources.iter().map(source_item_json).collect();
    let manifest = json!({
        "bundleId": bundle_id,
        "items": items,
    });
    let raw = serde_json::to_string(&manifest)
        .map_err(|e| BackendScaffoldError::Internal(e.to_string()))?;

    create_artifact_version(
        &request.project_id,
        ArtifactKind::SourceManifest,
        "source_manifest",
        Some(&job.job_id),
        &raw,
    )?;

    Ok(PipelineCommandResponse {
        job,
        expected_outputs: vec![ArtifactKind::SourceManifest],
    })
}
