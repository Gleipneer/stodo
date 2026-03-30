import Ajv2020, { type ErrorObject, type ValidateFunction } from "ajv/dist/2020";
import addFormats from "ajv-formats";
import planSchema from "@contract-schemas/plan.schema.json";
import taskStateSchema from "@contract-schemas/task_state.schema.json";
import reviewReportSchema from "@contract-schemas/review_report.schema.json";
import ipPlanSchema from "@contract-schemas/ip_plan.schema.json";
import sourceManifestSchema from "@contract-schemas/source_manifest.schema.json";
import clarificationQueueSchema from "@contract-schemas/clarification_queue.schema.json";
import clarificationAnswersSchema from "@contract-schemas/clarification_answers.schema.json";
import analysisFactsSchema from "@contract-schemas/analysis_facts.schema.json";
import critiqueReportSchema from "@contract-schemas/critique_report.schema.json";
import preliminaryPlanSchema from "@contract-schemas/preliminary_plan.schema.json";
import preliminaryAmbiguitiesSchema from "@contract-schemas/preliminary_ambiguities.schema.json";
import pipelineJobSchema from "@contract-schemas/pipeline_job.schema.json";
import type {
  AnalysisFactsDocument,
  ClarificationAnswers,
  ClarificationQueue,
  CritiqueReport,
  IpPlanDocument,
  PipelineJob,
  PlanDocument,
  PreliminaryAmbiguitiesDocument,
  PreliminaryPlanDocument,
  Project,
  ReviewReport,
  SourceManifest,
  TaskState,
} from "@/types/contracts";

type ArtifactKind =
  | "plan"
  | "task_state"
  | "review_report"
  | "ip_plan"
  | "source_manifest"
  | "clarification_queue"
  | "clarification_answers"
  | "analysis_facts"
  | "critique_report"
  | "preliminary_plan"
  | "preliminary_ambiguities"
  | "pipeline_job";

const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);

const validators: Record<ArtifactKind, ValidateFunction> = {
  plan: ajv.compile(planSchema),
  task_state: ajv.compile(taskStateSchema),
  review_report: ajv.compile(reviewReportSchema),
  ip_plan: ajv.compile(ipPlanSchema),
  source_manifest: ajv.compile(sourceManifestSchema),
  clarification_queue: ajv.compile(clarificationQueueSchema),
  clarification_answers: ajv.compile(clarificationAnswersSchema),
  analysis_facts: ajv.compile(analysisFactsSchema),
  critique_report: ajv.compile(critiqueReportSchema),
  preliminary_plan: ajv.compile(preliminaryPlanSchema),
  preliminary_ambiguities: ajv.compile(preliminaryAmbiguitiesSchema),
  pipeline_job: ajv.compile(pipelineJobSchema),
};

function formatErrors(errors: ErrorObject[] | null | undefined) {
  return (errors ?? [])
    .map((error) => {
      const path = error.instancePath || "/";
      return `${path} ${error.message ?? "is invalid"}`.trim();
    })
    .join("; ");
}

export function parseArtifact<T>(kind: ArtifactKind, raw: string, label?: string): T {
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new Error(`Invalid ${label ?? kind}: malformed JSON`);
  }

  const validator = validators[kind];
  if (!validator(parsed)) {
    throw new Error(`Invalid ${label ?? kind}: ${formatErrors(validator.errors)}`);
  }

  return parsed as T;
}

export function stringifyArtifact<T>(kind: ArtifactKind, value: T): string {
  const validator = validators[kind];
  if (!validator(value)) {
    throw new Error(`Invalid ${kind}: ${formatErrors(validator.errors)}`);
  }

  return `${JSON.stringify(value, null, 2)}\n`;
}

export function deriveProjectFromPlan(plan: PlanDocument, updatedAt: string): Project {
  return {
    id: plan.planId,
    title: plan.title,
    createdAt: plan.createdAt,
    updatedAt,
  };
}

export function createDefaultTaskState(plan: PlanDocument, now = new Date().toISOString()): TaskState {
  return {
    planId: plan.planId,
    updatedAt: now,
    stepStates: Object.fromEntries(
      plan.steps.map((step) => [
        step.id,
        {
          status: "todo",
          checkedVerification: [],
          userNotes: [],
        },
      ]),
    ),
    globalNotes: [],
  };
}

function rotateCycle(ids: string[]) {
  if (ids.length === 0) return ids;

  let best = ids;
  for (let index = 1; index < ids.length; index += 1) {
    const rotated = ids.slice(index).concat(ids.slice(0, index));
    if (rotated.join("\u0000") < best.join("\u0000")) {
      best = rotated;
    }
  }
  return best;
}

function normalizeCycle(cycle: string[]) {
  const body = cycle[0] === cycle[cycle.length - 1] ? cycle.slice(0, -1) : cycle.slice();
  const normalized = rotateCycle(body);
  return normalized.join(">");
}

function detectCircularDependencies(plan: PlanDocument) {
  const stepMap = new Map(plan.steps.map((step) => [step.id, step]));
  const visited = new Set<string>();
  const stack: string[] = [];
  const visiting = new Set<string>();
  const found = new Set<string>();
  const cycles: string[][] = [];

  const visit = (stepId: string) => {
    visiting.add(stepId);
    stack.push(stepId);

    const step = stepMap.get(stepId);
    if (step) {
      for (const dependency of step.dependsOn) {
        if (!stepMap.has(dependency)) continue;

        if (visiting.has(dependency)) {
          const index = stack.indexOf(dependency);
          const cycle = stack.slice(index).concat(dependency);
          const key = normalizeCycle(cycle);
          if (!found.has(key)) {
            found.add(key);
            cycles.push(cycle);
          }
          continue;
        }

        if (!visited.has(dependency)) {
          visit(dependency);
        }
      }
    }

    stack.pop();
    visiting.delete(stepId);
    visited.add(stepId);
  };

  for (const step of plan.steps) {
    if (!visited.has(step.id)) {
      visit(step.id);
    }
  }

  return cycles;
}

export function findMissingManifestPaths(sourceManifest: SourceManifest, availablePaths: Set<string>) {
  const missing: string[] = [];

  for (const item of sourceManifest.items) {
    if (item.path && !availablePaths.has(item.path)) {
      missing.push(item.path);
    }
    if (item.extractedTextPath && !availablePaths.has(item.extractedTextPath)) {
      missing.push(item.extractedTextPath);
    }
  }

  return Array.from(new Set(missing)).sort();
}

export function assertProjectConsistency(args: {
  plan: PlanDocument;
  taskState: TaskState;
  reviewReport?: ReviewReport;
  ipPlan?: IpPlanDocument | null;
  clarificationQueue?: ClarificationQueue | null;
  clarificationAnswers?: ClarificationAnswers | null;
  analysisFacts?: AnalysisFactsDocument | null;
  critiqueReport?: CritiqueReport | null;
  preliminaryPlan?: PreliminaryPlanDocument | null;
  preliminaryAmbiguities?: PreliminaryAmbiguitiesDocument | null;
  pipelineJob?: PipelineJob | null;
}) {
  const {
    plan,
    taskState,
    reviewReport,
    ipPlan,
    clarificationQueue,
    clarificationAnswers,
    analysisFacts,
    critiqueReport,
    preliminaryPlan,
    preliminaryAmbiguities,
    pipelineJob,
  } = args;

  if (taskState.planId !== plan.planId) {
    throw new Error(`task_state.planId (${taskState.planId}) does not match plan.planId (${plan.planId})`);
  }

  if (reviewReport && reviewReport.planId !== plan.planId) {
    throw new Error(`review_report.planId (${reviewReport.planId}) does not match plan.planId (${plan.planId})`);
  }

  if (ipPlan && ipPlan.planId !== plan.planId) {
    throw new Error(`ip_plan.planId (${ipPlan.planId}) does not match plan.planId (${plan.planId})`);
  }

  if (clarificationQueue && clarificationQueue.projectId !== plan.planId) {
    throw new Error(`clarification_queue.projectId (${clarificationQueue.projectId}) does not match plan.planId (${plan.planId})`);
  }

  if (clarificationAnswers && clarificationAnswers.projectId !== plan.planId) {
    throw new Error(`clarification_answers.projectId (${clarificationAnswers.projectId}) does not match plan.planId (${plan.planId})`);
  }

  if (analysisFacts && analysisFacts.projectId !== plan.planId) {
    throw new Error(`analysis_facts.projectId (${analysisFacts.projectId}) does not match plan.planId (${plan.planId})`);
  }

  if (critiqueReport && critiqueReport.projectId !== plan.planId) {
    throw new Error(`critique_report.projectId (${critiqueReport.projectId}) does not match plan.planId (${plan.planId})`);
  }

  if (preliminaryPlan && preliminaryPlan.planId !== plan.planId) {
    throw new Error(`preliminary_plan.planId (${preliminaryPlan.planId}) does not match plan.planId (${plan.planId})`);
  }

  if (preliminaryAmbiguities && preliminaryAmbiguities.projectId !== plan.planId) {
    throw new Error(`preliminary_ambiguities.projectId (${preliminaryAmbiguities.projectId}) does not match plan.planId (${plan.planId})`);
  }

  if (pipelineJob && pipelineJob.projectId !== plan.planId) {
    throw new Error(`pipeline_job.projectId (${pipelineJob.projectId}) does not match plan.planId (${plan.planId})`);
  }
}

const ALLOWED_PIPELINE_TRANSITIONS: Record<string, string[]> = {
  queued: ["running"],
  running: ["needs_clarification", "failed", "completed"],
  needs_clarification: ["queued", "failed"],
  failed: [],
  completed: [],
};

export function canTransitionPipelineJob(statusFrom: PipelineJob["status"], statusTo: PipelineJob["status"]) {
  return ALLOWED_PIPELINE_TRANSITIONS[statusFrom]?.includes(statusTo) ?? false;
}

export function generateReviewReport(args: {
  plan: PlanDocument;
  sourceManifest: SourceManifest;
  availablePaths: Set<string>;
  generatedAt?: string;
}): ReviewReport {
  const { plan, sourceManifest, availablePaths, generatedAt = new Date().toISOString() } = args;
  const stepMap = new Map(plan.steps.map((step) => [step.id, step]));

  const missingSourceRefs = plan.steps.filter((step) => step.sourceRefs.length === 0).map((step) => step.id);
  const missingVerification = plan.steps.filter((step) => step.verification.length === 0).map((step) => step.id);
  const lowConfidenceSteps = plan.steps
    .filter((step) => step.confidence !== undefined && step.confidence < 0.75)
    .map((step) => step.id);
  const circularDependencies = detectCircularDependencies(plan);
  const warnings: string[] = [];

  for (const step of plan.steps) {
    for (const dependency of step.dependsOn) {
      if (dependency === step.id) {
        warnings.push(`Step ${step.id} depends on itself`);
      } else if (!stepMap.has(dependency)) {
        warnings.push(`Step ${step.id} depends on missing step ${dependency}`);
      }
    }
  }

  for (const path of findMissingManifestPaths(sourceManifest, availablePaths)) {
    warnings.push(`Source manifest path is missing from bundle: ${path}`);
  }

  return {
    planId: plan.planId,
    schemaValid: true,
    missingSourceRefs,
    missingVerification,
    circularDependencies,
    lowConfidenceSteps,
    warnings,
    generatedAt,
  };
}
