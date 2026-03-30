pub mod state_machine;

use std::sync::atomic::{AtomicU64, Ordering};

use crate::contracts::{is_valid_transition, PipelineJob, PipelineJobStatus, PipelineJobType};

static JOB_SEQ: AtomicU64 = AtomicU64::new(1);

pub fn new_queued_job(project_id: &str, job_type: PipelineJobType) -> PipelineJob {
    let seq = JOB_SEQ.fetch_add(1, Ordering::SeqCst);
    let jt = serde_json::to_string(&job_type)
        .unwrap_or_else(|_| "\"job\"".into())
        .trim_matches('"')
        .to_string();
    let job_id = format!("{}-{}-{}", project_id, jt, seq);
    let now = chrono::Utc::now()
        .to_rfc3339_opts(chrono::SecondsFormat::Millis, true);
    PipelineJob {
        job_id,
        project_id: project_id.to_string(),
        job_type,
        status: PipelineJobStatus::Queued,
        created_at: now.clone(),
        updated_at: now,
        started_at: None,
        finished_at: None,
        progress: None,
        input_refs: Vec::new(),
        output_refs: Vec::new(),
        error: None,
    }
}

pub fn can_transition(from: PipelineJobStatus, to: PipelineJobStatus) -> bool {
    is_valid_transition(from, to)
}
