import { describe, expect, it } from "vitest";
import {
  canTransitionPipelineJob,
  createDefaultTaskState,
  generateReviewReport,
  parseArtifact,
  stringifyArtifact,
} from "@/lib/contracts";
import type {
  ClarificationQueue,
  PipelineJob,
  PlanDocument,
  SourceManifest,
} from "@/types/contracts";

const plan: PlanDocument = {
  version: "1.0",
  planId: "plan-1",
  title: "Contract test plan",
  summary: "Used to verify deterministic review generation.",
  assumptions: [],
  blockers: [],
  steps: [
    {
      id: "step-1",
      order: 1,
      title: "First step",
      description: "Valid step",
      details: [],
      commands: [],
      verification: ["done"],
      notes: [],
      dependsOn: [],
      sourceRefs: [{ sourceId: "src-1" }],
      confidence: 0.9,
    },
    {
      id: "step-2",
      order: 2,
      title: "Second step",
      description: "Missing refs and low confidence",
      details: [],
      commands: [],
      verification: [],
      notes: [],
      dependsOn: ["missing-step"],
      sourceRefs: [],
      confidence: 0.6,
    },
  ],
};

const sourceManifest: SourceManifest = {
  bundleId: "bundle-1",
  items: [
    {
      sourceId: "src-1",
      fileName: "notes.md",
      fileType: "markdown",
      path: "sources/original/notes.md",
      extractedTextPath: "sources/extracted/notes.txt",
      usedInPlan: true,
    },
  ],
};

const clarificationQueue: ClarificationQueue = {
  projectId: "plan-1",
  generatedAt: "2026-03-30T12:10:00Z",
  questions: [
    {
      id: "q-1",
      question: "Which subnet should be used?",
      reason: "The source material contains two alternatives.",
      blocks: ["plan", "ip_plan"],
      severity: "high",
    },
  ],
};

const pipelineJob: PipelineJob = {
  jobId: "job-1",
  projectId: "plan-1",
  type: "analyze",
  status: "queued",
  createdAt: "2026-03-30T12:10:00Z",
  updatedAt: "2026-03-30T12:10:00Z",
};

describe("contract helpers", () => {
  it("creates a task state for each step", () => {
    const taskState = createDefaultTaskState(plan, "2026-03-30T12:00:00Z");

    expect(taskState.planId).toBe(plan.planId);
    expect(Object.keys(taskState.stepStates)).toEqual(["step-1", "step-2"]);
    expect(taskState.stepStates["step-1"].status).toBe("todo");
  });

  it("generates deterministic review findings from plan content", () => {
    const review = generateReviewReport({
      plan,
      sourceManifest,
      availablePaths: new Set(["sources/original/notes.md", "sources/extracted/notes.txt"]),
      generatedAt: "2026-03-30T12:05:00Z",
    });

    expect(review.missingSourceRefs).toEqual(["step-2"]);
    expect(review.missingVerification).toEqual(["step-2"]);
    expect(review.lowConfidenceSteps).toEqual(["step-2"]);
    expect(review.warnings).toEqual(["Step step-2 depends on missing step missing-step"]);
    expect(review.generatedAt).toBe("2026-03-30T12:05:00Z");
  });

  it("round-trips task_state through schema validation", () => {
    const raw = stringifyArtifact("task_state", createDefaultTaskState(plan, "2026-03-30T12:00:00Z"));
    const parsed = parseArtifact("task_state", raw);

    expect(parsed.planId).toBe("plan-1");
  });

  it("validates new pipeline artifacts against shared schemas", () => {
    const queueRaw = stringifyArtifact("clarification_queue", clarificationQueue);
    const jobRaw = stringifyArtifact("pipeline_job", pipelineJob);

    expect(parseArtifact("clarification_queue", queueRaw).projectId).toBe("plan-1");
    expect(parseArtifact("pipeline_job", jobRaw).type).toBe("analyze");
  });

  it("locks pipeline job transitions to the canonical state machine", () => {
    expect(canTransitionPipelineJob("queued", "running")).toBe(true);
    expect(canTransitionPipelineJob("running", "completed")).toBe(true);
    expect(canTransitionPipelineJob("needs_clarification", "failed")).toBe(true);
    expect(canTransitionPipelineJob("queued", "completed")).toBe(false);
    expect(canTransitionPipelineJob("completed", "running")).toBe(false);
  });
});
