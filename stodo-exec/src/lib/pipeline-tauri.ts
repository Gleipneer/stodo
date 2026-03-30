import { invoke } from "@tauri-apps/api/core";

export interface PipelineJobWire {
  job_id: string;
  project_id: string;
  job_type: string;
  status: string;
  error?: string | null;
}

export interface PipelineCommandResponseWire {
  job: PipelineJobWire;
  expected_outputs: string[];
}

export interface IngestProjectInputRequestWire {
  project_id: string;
  sources: {
    source_id: string;
    label: string;
    file_type: string;
    path?: string | null;
    inline_text?: string | null;
  }[];
}

export async function tauriIngestProjectInput(
  request: IngestProjectInputRequestWire,
): Promise<PipelineCommandResponseWire> {
  return invoke<PipelineCommandResponseWire>("ingest_project_input", { request });
}

export async function tauriAnalyzeProject(
  projectId: string,
  forceReanalysis = false,
): Promise<PipelineCommandResponseWire> {
  return invoke<PipelineCommandResponseWire>("analyze_project", {
    request: { project_id: projectId, force_reanalysis: forceReanalysis },
  });
}

export async function tauriAnswerClarifications(
  projectId: string,
  answers: { question_id: string; answer: string; answered_by?: string | null }[],
): Promise<PipelineCommandResponseWire> {
  return invoke<PipelineCommandResponseWire>("answer_clarifications", {
    request: { project_id: projectId, answers },
  });
}

export async function tauriRunCriticStage(projectId: string): Promise<PipelineCommandResponseWire> {
  return invoke<PipelineCommandResponseWire>("run_critic_stage", { project_id: projectId });
}

export async function tauriRegeneratePlan(projectId: string): Promise<PipelineCommandResponseWire> {
  return invoke<PipelineCommandResponseWire>("regenerate_plan", {
    request: { project_id: projectId },
  });
}

export async function tauriGetLatestArtifactJson(
  projectId: string,
  artifactType: string,
): Promise<string | null> {
  return invoke<string | null>("get_latest_artifact_json", {
    project_id: projectId,
    artifact_type: artifactType,
  });
}
