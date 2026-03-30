use crate::contracts::PipelineJobStatus;

pub fn can_transition(from: PipelineJobStatus, to: PipelineJobStatus) -> bool {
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
