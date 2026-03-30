use crate::contracts::{
    PipelineJobType, PipelineStepSpec, ANALYZE_SPEC, CRITIC_SPEC, EXTRACT_SPEC, INGEST_SPEC,
    SYNTHESIZE_SPEC,
};

pub fn spec_for(job_type: PipelineJobType) -> PipelineStepSpec {
    match job_type {
        PipelineJobType::Ingest => INGEST_SPEC,
        PipelineJobType::Extract => EXTRACT_SPEC,
        PipelineJobType::Analyze => ANALYZE_SPEC,
        PipelineJobType::Critic => CRITIC_SPEC,
        PipelineJobType::Synthesize => SYNTHESIZE_SPEC,
        PipelineJobType::Clarify | PipelineJobType::Validate | PipelineJobType::Export => {
            unreachable!("spec_for is only used for agent pipeline steps")
        }
    }
}
