import type {
  IpPlanDocument,
  PlanDocument,
  Project,
  ReviewReport,
  SourceManifest,
  TaskState,
} from "@/types/contracts";
import {
  exportProjectArchive,
  importProjectArchive,
  loadWorkspace,
  regenerateReviewReport,
  saveProjectTaskState,
  setActiveProject,
  type StoredProjectBundle,
  type WorkspaceSnapshot,
} from "@/lib/project-store";

export type ProjectBundle = Pick<
  StoredProjectBundle,
  "project" | "plan" | "taskState" | "sourceManifest" | "reviewReport" | "ipPlan"
>;

export async function loadWorkspaceSnapshot(projectId?: string): Promise<WorkspaceSnapshot> {
  return await loadWorkspace(projectId);
}

export async function selectProject(projectId: string) {
  await setActiveProject(projectId);
}

export async function loadProjects(): Promise<Project[]> {
  const snapshot = await loadWorkspace();
  return snapshot.projects;
}

export async function loadPlan(projectId: string): Promise<PlanDocument> {
  const snapshot = await loadWorkspace(projectId);
  if (!snapshot.activeBundle) {
    throw new Error(`Project ${projectId} has no plan`);
  }
  return snapshot.activeBundle.plan.data;
}

export async function loadTaskState(projectId: string): Promise<TaskState> {
  const snapshot = await loadWorkspace(projectId);
  if (!snapshot.activeBundle) {
    throw new Error(`Project ${projectId} has no task state`);
  }
  return snapshot.activeBundle.taskState.data;
}

export async function saveTaskState(state: TaskState): Promise<void> {
  await saveProjectTaskState(state);
}

export async function loadSourceManifest(projectId: string): Promise<SourceManifest> {
  const snapshot = await loadWorkspace(projectId);
  if (!snapshot.activeBundle) {
    throw new Error(`Project ${projectId} has no source manifest`);
  }
  return snapshot.activeBundle.sourceManifest.data;
}

export async function loadReviewReport(projectId: string): Promise<ReviewReport> {
  const snapshot = await loadWorkspace(projectId);
  if (!snapshot.activeBundle) {
    throw new Error(`Project ${projectId} has no review report`);
  }
  return snapshot.activeBundle.reviewReport.data;
}

export async function loadIpPlan(projectId: string): Promise<IpPlanDocument | null> {
  const snapshot = await loadWorkspace(projectId);
  return snapshot.activeBundle?.ipPlan?.data ?? null;
}

export async function importProject(file: File) {
  return await importProjectArchive(file);
}

export async function validateProject(projectId: string) {
  return await regenerateReviewReport(projectId);
}

export async function exportAuditBundle(projectId: string) {
  return await exportProjectArchive(projectId);
}
