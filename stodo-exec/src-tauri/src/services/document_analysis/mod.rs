pub mod extract_documents;

use crate::contracts::{IngestProjectInputRequest, PipelineCommandResponse, PipelineJob};
use crate::error::BackendScaffoldError;

pub fn prepare_ingest(
    request: IngestProjectInputRequest,
    job: PipelineJob,
) -> Result<PipelineCommandResponse, BackendScaffoldError> {
    extract_documents::run(request, job)
}
