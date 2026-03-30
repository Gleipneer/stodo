// ============================================================
// STODO Shared Data Contract
// These types mirror the shared JSON Schema files in stodo-contract/schemas.
// Frontend MUST NOT invent domain fields outside this contract.
// ============================================================

export type StepStatus = "todo" | "in_progress" | "done" | "blocked";
export type ClarificationSeverity = "low" | "medium" | "high";

export interface SourceRef {
  sourceId: string;
  label?: string;
  page?: number;
  section?: string;
  quote?: string;
}

export interface PlanStep {
  id: string;
  order: number;
  title: string;
  description: string;
  details: string[];
  commands: string[];
  verification: string[];
  notes: string[];
  dependsOn: string[];
  sourceRefs: SourceRef[];
  confidence?: number;
  estimatedMinutes?: number;
  tags?: string[];
}

export interface PlanDocument {
  version: string;
  planId: string;
  title: string;
  summary: string;
  createdAt?: string;
  sourceBundleId?: string;
  assumptions: string[];
  blockers: string[];
  steps: PlanStep[];
}

export interface PreliminaryPlanDocument extends PlanDocument {
  status: "preliminary";
  analysisRunId?: string;
}

export interface StepRuntimeState {
  status: StepStatus;
  checkedVerification: number[];
  userNotes: string[];
  startedAt?: string;
  completedAt?: string;
}

export interface TaskState {
  planId: string;
  updatedAt: string;
  stepStates: Record<string, StepRuntimeState>;
  globalNotes?: string[];
}

export interface SourceItem {
  sourceId: string;
  fileName: string;
  fileType: "pdf" | "image" | "text" | "markdown" | "docx" | "other";
  sha256?: string;
  path?: string;
  usedInPlan?: boolean;
  extractedTextPath?: string;
  /** Free-text or extracted body when not loaded from a path (canonical optional field). */
  inlineText?: string;
}

export interface SourceManifest {
  bundleId: string;
  items: SourceItem[];
}

export interface ReviewReport {
  planId: string;
  schemaValid: boolean;
  missingSourceRefs: string[];
  missingVerification: string[];
  circularDependencies: string[][];
  lowConfidenceSteps: string[];
  warnings: string[];
  generatedAt: string;
}

export interface ClarificationQuestion {
  id: string;
  question: string;
  reason: string;
  blocks: string[];
  severity: ClarificationSeverity;
  suggestedAnswers?: string[];
  sourceRefs?: SourceRef[];
}

export interface ClarificationQueue {
  projectId: string;
  generatedAt: string;
  questions: ClarificationQuestion[];
}

export interface ClarificationAnswer {
  questionId: string;
  answer: string;
  answeredBy?: string;
}

export interface ClarificationAnswers {
  projectId: string;
  answeredAt: string;
  answers: ClarificationAnswer[];
}

export interface AnalysisFact {
  id: string;
  kind: string;
  text: string;
  sourceRefs: SourceRef[];
  confidence?: number;
  evidence?: string;
}

export interface AnalysisFactsDocument {
  projectId: string;
  generatedAt: string;
  facts: AnalysisFact[];
}

export interface CritiqueIssue {
  id: string;
  severity: ClarificationSeverity;
  category: string;
  message: string;
  targets: string[];
  suggestion?: string;
}

export interface CritiqueReport {
  projectId: string;
  generatedAt: string;
  issues: CritiqueIssue[];
}

export interface PreliminaryAmbiguity {
  id: string;
  text: string;
  reason: string;
  blocks: string[];
  severity: ClarificationSeverity;
  sourceRefs?: SourceRef[];
}

export interface PreliminaryAmbiguitiesDocument {
  projectId: string;
  generatedAt: string;
  items: PreliminaryAmbiguity[];
}

export type PipelineJobType =
  | "ingest"
  | "extract"
  | "analyze"
  | "clarify"
  | "critic"
  | "synthesize"
  | "validate"
  | "export";

export type PipelineJobStatus =
  | "queued"
  | "running"
  | "needs_clarification"
  | "failed"
  | "completed";

export interface PipelineJob {
  jobId: string;
  projectId: string;
  type: PipelineJobType;
  status: PipelineJobStatus;
  createdAt: string;
  updatedAt: string;
  startedAt?: string;
  finishedAt?: string;
  progress?: number;
  inputRefs?: string[];
  outputRefs?: string[];
  error?: string;
}

export interface IpReservation {
  name: string;
  ip: string;
  mac?: string;
  purpose?: string;
}

export interface IpAssignment {
  name: string;
  ip: string;
  role?: string;
  fqdn?: string;
  notes?: string[];
}

export interface IpPlanDocument {
  version: string;
  planId: string;
  title: string;
  subnet: string;
  gateway: string;
  dnsServers: string[];
  dhcpRange?: {
    start: string;
    end: string;
  };
  reservations: IpReservation[];
  staticAssignments: IpAssignment[];
  notes: string[];
  conflicts: string[];
}

export interface Project {
  id: string;
  title: string;
  createdAt?: string;
  updatedAt?: string;
}

// ============================================================
// File layout reference (stodo-project/)
// ============================================================
// artifacts/
//   plan.json -> PlanDocument
//   preliminary_plan.json -> PreliminaryPlanDocument
//   preliminary_ambiguities.json -> PreliminaryAmbiguitiesDocument
//   task_state.json -> TaskState
//   source_manifest.json -> SourceManifest
//   review_report.json -> ReviewReport
//   clarification_queue.json -> ClarificationQueue
//   clarification_answers.json -> ClarificationAnswers
//   analysis_facts.json -> AnalysisFactsDocument
//   critique_report.json -> CritiqueReport
//   ip_plan.json -> IpPlanDocument
// sources/
//   original/
//   extracted/
