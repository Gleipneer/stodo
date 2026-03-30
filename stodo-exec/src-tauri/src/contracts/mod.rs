use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum PipelineJobType {
    Ingest,
    Extract,
    Analyze,
    Clarify,
    Critic,
    Synthesize,
    Validate,
    Export,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum PipelineJobStatus {
    Queued,
    Running,
    NeedsClarification,
    Failed,
    Completed,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum ArtifactKind {
    SourceManifest,
    TaskState,
    ReviewReport,
    IpPlan,
    ClarificationQueue,
    ClarificationAnswers,
    AnalysisFacts,
    CritiqueReport,
    PreliminaryPlan,
    PreliminaryAmbiguities,
    Plan,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PipelineJob {
    pub job_id: String,
    pub project_id: String,
    pub job_type: PipelineJobType,
    pub status: PipelineJobStatus,
    pub created_at: String,
    pub updated_at: String,
    pub started_at: Option<String>,
    pub finished_at: Option<String>,
    pub progress: Option<u8>,
    pub input_refs: Vec<String>,
    pub output_refs: Vec<String>,
    pub error: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ArtifactVersionRef {
    pub artifact_kind: ArtifactKind,
    pub artifact_ref: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct IngestSourceInput {
    pub source_id: String,
    pub label: String,
    pub file_type: String,
    pub path: Option<String>,
    pub inline_text: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct IngestProjectInputRequest {
    pub project_id: String,
    pub sources: Vec<IngestSourceInput>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AnalyzeProjectRequest {
    pub project_id: String,
    pub force_reanalysis: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClarificationAnswerInput {
    pub question_id: String,
    pub answer: String,
    pub answered_by: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AnswerClarificationsRequest {
    pub project_id: String,
    pub answers: Vec<ClarificationAnswerInput>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RegeneratePlanRequest {
    pub project_id: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ValidateProjectRequest {
    pub project_id: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ExportAuditBundleRequest {
    pub project_id: String,
    pub target_path: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PipelineCommandResponse {
    pub job: PipelineJob,
    pub expected_outputs: Vec<ArtifactKind>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PipelineStepSpec {
    pub job_type: PipelineJobType,
    pub reads: &'static [ArtifactKind],
    pub writes: &'static [ArtifactKind],
    pub can_produce_final_plan: bool,
}

pub const INGEST_SPEC: PipelineStepSpec = PipelineStepSpec {
    job_type: PipelineJobType::Ingest,
    reads: &[],
    writes: &[ArtifactKind::SourceManifest],
    can_produce_final_plan: false,
};

pub const EXTRACT_SPEC: PipelineStepSpec = PipelineStepSpec {
    job_type: PipelineJobType::Extract,
    reads: &[ArtifactKind::SourceManifest],
    writes: &[],
    can_produce_final_plan: false,
};

pub const ANALYZE_SPEC: PipelineStepSpec = PipelineStepSpec {
    job_type: PipelineJobType::Analyze,
    reads: &[ArtifactKind::SourceManifest, ArtifactKind::ClarificationAnswers],
    writes: &[
        ArtifactKind::AnalysisFacts,
        ArtifactKind::PreliminaryPlan,
        ArtifactKind::PreliminaryAmbiguities,
        ArtifactKind::ClarificationQueue,
    ],
    can_produce_final_plan: false,
};

pub const CLARIFY_SPEC: PipelineStepSpec = PipelineStepSpec {
    job_type: PipelineJobType::Clarify,
    reads: &[ArtifactKind::ClarificationQueue, ArtifactKind::ClarificationAnswers],
    writes: &[ArtifactKind::ClarificationAnswers],
    can_produce_final_plan: false,
};

pub const CRITIC_SPEC: PipelineStepSpec = PipelineStepSpec {
    job_type: PipelineJobType::Critic,
    reads: &[ArtifactKind::AnalysisFacts, ArtifactKind::PreliminaryPlan],
    writes: &[ArtifactKind::CritiqueReport],
    can_produce_final_plan: false,
};

pub const SYNTHESIZE_SPEC: PipelineStepSpec = PipelineStepSpec {
    job_type: PipelineJobType::Synthesize,
    reads: &[
        ArtifactKind::AnalysisFacts,
        ArtifactKind::PreliminaryPlan,
        ArtifactKind::CritiqueReport,
        ArtifactKind::ClarificationAnswers,
    ],
    writes: &[ArtifactKind::Plan, ArtifactKind::IpPlan],
    can_produce_final_plan: true,
};

pub const VALIDATE_SPEC: PipelineStepSpec = PipelineStepSpec {
    job_type: PipelineJobType::Validate,
    reads: &[ArtifactKind::Plan, ArtifactKind::SourceManifest],
    writes: &[ArtifactKind::ReviewReport],
    can_produce_final_plan: false,
};

pub const EXPORT_SPEC: PipelineStepSpec = PipelineStepSpec {
    job_type: PipelineJobType::Export,
    reads: &[
        ArtifactKind::Plan,
        ArtifactKind::TaskState,
        ArtifactKind::SourceManifest,
        ArtifactKind::ReviewReport,
        ArtifactKind::IpPlan,
    ],
    writes: &[],
    can_produce_final_plan: false,
};

pub fn parse_artifact_kind(s: &str) -> Result<ArtifactKind, crate::error::BackendScaffoldError> {
    match s {
        "source_manifest" => Ok(ArtifactKind::SourceManifest),
        "task_state" => Ok(ArtifactKind::TaskState),
        "review_report" => Ok(ArtifactKind::ReviewReport),
        "ip_plan" => Ok(ArtifactKind::IpPlan),
        "clarification_queue" => Ok(ArtifactKind::ClarificationQueue),
        "clarification_answers" => Ok(ArtifactKind::ClarificationAnswers),
        "analysis_facts" => Ok(ArtifactKind::AnalysisFacts),
        "critique_report" => Ok(ArtifactKind::CritiqueReport),
        "preliminary_plan" => Ok(ArtifactKind::PreliminaryPlan),
        "preliminary_ambiguities" => Ok(ArtifactKind::PreliminaryAmbiguities),
        "plan" => Ok(ArtifactKind::Plan),
        _ => Err(crate::error::BackendScaffoldError::Internal(format!(
            "unknown artifact type: {s}"
        ))),
    }
}

pub fn is_valid_transition(from: PipelineJobStatus, to: PipelineJobStatus) -> bool {
    matches!(
        (from, to),
        (PipelineJobStatus::Queued, PipelineJobStatus::Running)
            | (PipelineJobStatus::Running, PipelineJobStatus::NeedsClarification)
            | (PipelineJobStatus::Running, PipelineJobStatus::Failed)
            | (PipelineJobStatus::Running, PipelineJobStatus::Completed)
            | (PipelineJobStatus::NeedsClarification, PipelineJobStatus::Queued)
            | (PipelineJobStatus::NeedsClarification, PipelineJobStatus::Failed)
    )
}
