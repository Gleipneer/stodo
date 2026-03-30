import JSZip from "jszip";
import type {
  IpPlanDocument,
  PlanDocument,
  Project,
  ReviewReport,
  SourceManifest,
  TaskState,
} from "@/types/contracts";
import {
  assertProjectConsistency,
  createDefaultTaskState,
  deriveProjectFromPlan,
  findMissingManifestPaths,
  generateReviewReport,
  parseArtifact,
  stringifyArtifact,
} from "@/lib/contracts";

interface StoredArtifact<T> {
  raw: string;
  data: T;
}

interface StoredFile {
  path: string;
  blob: Blob;
}

export interface StoredProjectBundle {
  project: Project;
  plan: StoredArtifact<PlanDocument>;
  taskState: StoredArtifact<TaskState>;
  sourceManifest: StoredArtifact<SourceManifest>;
  reviewReport: StoredArtifact<ReviewReport>;
  ipPlan?: StoredArtifact<IpPlanDocument>;
  sourceFiles: StoredFile[];
  extractedFiles: StoredFile[];
}

interface StorageState {
  version: 1;
  activeProjectId?: string;
  projects: StoredProjectBundle[];
}

export interface WorkspaceSnapshot {
  projects: Project[];
  activeProjectId?: string;
  activeBundle?: StoredProjectBundle;
}

const DB_NAME = "stodo-exec";
const DB_VERSION = 1;
const STORE_NAME = "kv";
const STATE_KEY = "state";
const PROJECT_ROOT = "stodo-project/";
const DEMO_ROOT = "/demo-project/stodo-project/";

let initializationPromise: Promise<void> | null = null;
let taskStateWriteQueue = Promise.resolve();

function defaultState(): StorageState {
  return { version: 1, projects: [] };
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: "key" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Failed to open IndexedDB"));
  });
}

async function readState() {
  const database = await openDatabase();

  return await new Promise<StorageState>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readonly");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(STATE_KEY);

    request.onsuccess = () => {
      const stored = request.result?.value as StorageState | undefined;
      resolve(stored ?? defaultState());
    };
    request.onerror = () => reject(request.error ?? new Error("Failed to read app state"));
    transaction.oncomplete = () => database.close();
  });
}

async function writeState(state: StorageState) {
  const database = await openDatabase();

  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    store.put({ key: STATE_KEY, value: state });
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.onerror = () => reject(transaction.error ?? new Error("Failed to write app state"));
  });
}

function getAvailablePaths(bundle: Pick<StoredProjectBundle, "sourceFiles" | "extractedFiles">) {
  return new Set([
    ...bundle.sourceFiles.map((file) => file.path),
    ...bundle.extractedFiles.map((file) => file.path),
  ]);
}

function touchProject(project: Project, updatedAt: string): Project {
  return {
    ...project,
    updatedAt,
  };
}

async function fetchRequiredText(path: string) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Failed to load demo artifact ${path}`);
  }
  return await response.text();
}

async function fetchOptionalText(path: string) {
  const response = await fetch(path);
  if (!response.ok) return null;
  return await response.text();
}

async function fetchBlob(path: string) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Failed to load demo file ${path}`);
  }
  return await response.blob();
}

function buildBundle(args: {
  planRaw: string;
  taskStateRaw?: string | null;
  sourceManifestRaw: string;
  reviewReportRaw?: string | null;
  ipPlanRaw?: string | null;
  sourceFiles: StoredFile[];
  extractedFiles: StoredFile[];
  timestamp?: string;
}): StoredProjectBundle {
  const timestamp = args.timestamp ?? new Date().toISOString();
  const plan = parseArtifact<PlanDocument>("plan", args.planRaw, "plan.json");
  const sourceManifest = parseArtifact<SourceManifest>("source_manifest", args.sourceManifestRaw, "source_manifest.json");
  const taskState = args.taskStateRaw
    ? parseArtifact<TaskState>("task_state", args.taskStateRaw, "task_state.json")
    : createDefaultTaskState(plan, timestamp);
  const ipPlan = args.ipPlanRaw
    ? parseArtifact<IpPlanDocument>("ip_plan", args.ipPlanRaw, "ip_plan.json")
    : null;
  const files = { sourceFiles: args.sourceFiles, extractedFiles: args.extractedFiles };
  const availablePaths = getAvailablePaths(files);
  const missingPaths = findMissingManifestPaths(sourceManifest, availablePaths);

  if (missingPaths.length > 0) {
    throw new Error(`Bundle is missing referenced source files: ${missingPaths.join(", ")}`);
  }

  const reviewReport =
    args.reviewReportRaw
      ? parseArtifact<ReviewReport>("review_report", args.reviewReportRaw, "review_report.json")
      : generateReviewReport({ plan, sourceManifest, availablePaths, generatedAt: timestamp });

  assertProjectConsistency({ plan, taskState, reviewReport, ipPlan });

  return {
    project: deriveProjectFromPlan(plan, timestamp),
    plan: { raw: args.planRaw, data: plan },
    taskState: {
      raw: args.taskStateRaw ?? stringifyArtifact("task_state", taskState),
      data: taskState,
    },
    sourceManifest: { raw: args.sourceManifestRaw, data: sourceManifest },
    reviewReport: {
      raw: args.reviewReportRaw ?? stringifyArtifact("review_report", reviewReport),
      data: reviewReport,
    },
    ipPlan: ipPlan
      ? {
          raw: args.ipPlanRaw ?? stringifyArtifact("ip_plan", ipPlan),
          data: ipPlan,
        }
      : undefined,
    sourceFiles: args.sourceFiles,
    extractedFiles: args.extractedFiles,
  };
}

async function loadDemoProjectBundle() {
  const [planRaw, sourceManifestRaw, taskStateRaw, reviewReportRaw, ipPlanRaw] = await Promise.all([
    fetchRequiredText(`${DEMO_ROOT}artifacts/plan.json`),
    fetchRequiredText(`${DEMO_ROOT}artifacts/source_manifest.json`),
    fetchOptionalText(`${DEMO_ROOT}artifacts/task_state.json`),
    fetchOptionalText(`${DEMO_ROOT}artifacts/review_report.json`),
    fetchOptionalText(`${DEMO_ROOT}artifacts/ip_plan.json`),
  ]);

  const sourceManifest = parseArtifact<SourceManifest>("source_manifest", sourceManifestRaw, "source_manifest.json");
  const sourcePaths = sourceManifest.items.flatMap((item) => [item.path, item.extractedTextPath].filter(Boolean) as string[]);

  const files = await Promise.all(
    sourcePaths.map(async (relativePath) => ({
      path: relativePath,
      blob: await fetchBlob(`${DEMO_ROOT}${relativePath}`),
    })),
  );

  return buildBundle({
    planRaw,
    taskStateRaw,
    sourceManifestRaw,
    reviewReportRaw,
    ipPlanRaw,
    sourceFiles: files.filter((file) => file.path.startsWith("sources/original/")),
    extractedFiles: files.filter((file) => file.path.startsWith("sources/extracted/")),
  });
}

async function ensureInitialized() {
  if (!initializationPromise) {
    initializationPromise = (async () => {
      const state = await readState();
      if (state.projects.length > 0) return;

      const demoProject = await loadDemoProjectBundle();
      await writeState({
        version: 1,
        activeProjectId: demoProject.project.id,
        projects: [demoProject],
      });
    })().catch((error) => {
      initializationPromise = null;
      throw error;
    });
  }

  await initializationPromise;
}

async function readProjectState() {
  await ensureInitialized();
  return await readState();
}

async function upsertProjectBundle(bundle: StoredProjectBundle, makeActive = true) {
  const state = await readProjectState();
  const nextProjects = state.projects.filter((item) => item.project.id !== bundle.project.id);
  nextProjects.push(bundle);
  const nextState: StorageState = {
    ...state,
    projects: nextProjects.sort((left, right) => left.project.title.localeCompare(right.project.title)),
    activeProjectId: makeActive ? bundle.project.id : state.activeProjectId,
  };
  await writeState(nextState);
}

function requireBundle(state: StorageState, projectId: string) {
  const bundle = state.projects.find((item) => item.project.id === projectId);
  if (!bundle) {
    throw new Error(`Project ${projectId} was not found`);
  }
  return bundle;
}

async function readZipBlob(zip: JSZip, path: string) {
  const file = zip.file(path);
  if (!file) return null;
  return await file.async("blob");
}

async function readZipText(zip: JSZip, path: string, required = true) {
  const file = zip.file(path);
  if (!file) {
    if (!required) return null;
    throw new Error(`Missing required file ${path}`);
  }
  return await file.async("string");
}

export async function loadWorkspace(projectId?: string): Promise<WorkspaceSnapshot> {
  const state = await readProjectState();
  const activeProjectId = projectId ?? state.activeProjectId ?? state.projects[0]?.project.id;
  const activeBundle = activeProjectId
    ? state.projects.find((item) => item.project.id === activeProjectId)
    : undefined;

  if (activeProjectId && activeProjectId !== state.activeProjectId) {
    await writeState({
      ...state,
      activeProjectId,
    });
  }

  return {
    projects: state.projects.map((item) => item.project),
    activeProjectId,
    activeBundle,
  };
}

export async function setActiveProject(projectId: string) {
  const state = await readProjectState();
  requireBundle(state, projectId);
  await writeState({
    ...state,
    activeProjectId: projectId,
  });
}

export async function saveProjectTaskState(taskState: TaskState) {
  const queuedWrite = taskStateWriteQueue.then(async () => {
    const nextRaw = stringifyArtifact("task_state", taskState);
    const nextData = parseArtifact<TaskState>("task_state", nextRaw, "task_state.json");
    const state = await readProjectState();
    const bundle = requireBundle(state, taskState.planId);
    const updatedAt = nextData.updatedAt;
    const nextBundle: StoredProjectBundle = {
      ...bundle,
      project: touchProject(bundle.project, updatedAt),
      taskState: {
        raw: nextRaw,
        data: nextData,
      },
    };

    await upsertProjectBundle(nextBundle, false);
  });

  taskStateWriteQueue = queuedWrite.catch(() => undefined);
  await queuedWrite;
}

export async function regenerateReviewReport(projectId: string) {
  const state = await readProjectState();
  const bundle = requireBundle(state, projectId);
  const reviewReport = generateReviewReport({
    plan: bundle.plan.data,
    sourceManifest: bundle.sourceManifest.data,
    availablePaths: getAvailablePaths(bundle),
  });
  const nextRaw = stringifyArtifact("review_report", reviewReport);
  const nextBundle: StoredProjectBundle = {
    ...bundle,
    project: touchProject(bundle.project, reviewReport.generatedAt),
    reviewReport: {
      raw: nextRaw,
      data: reviewReport,
    },
  };

  await upsertProjectBundle(nextBundle, false);
  return reviewReport;
}

export async function importProjectArchive(file: File) {
  const zip = await JSZip.loadAsync(file);
  const fileNames = Object.keys(zip.files);

  if (!fileNames.some((name) => name.startsWith(PROJECT_ROOT))) {
    throw new Error("Archive must contain a stodo-project/ root directory");
  }

  const planRaw = await readZipText(zip, `${PROJECT_ROOT}artifacts/plan.json`);
  const sourceManifestRaw = await readZipText(zip, `${PROJECT_ROOT}artifacts/source_manifest.json`);
  const taskStateRaw = await readZipText(zip, `${PROJECT_ROOT}artifacts/task_state.json`, false);
  const ipPlanRaw = await readZipText(zip, `${PROJECT_ROOT}artifacts/ip_plan.json`, false);
  const sourceEntries = fileNames.filter((name) => name.startsWith(`${PROJECT_ROOT}sources/original/`) && !zip.files[name].dir);
  const extractedEntries = fileNames.filter((name) => name.startsWith(`${PROJECT_ROOT}sources/extracted/`) && !zip.files[name].dir);

  const sourceFiles = await Promise.all(
    sourceEntries.map(async (name) => ({
      path: name.replace(PROJECT_ROOT, ""),
      blob: (await readZipBlob(zip, name)) as Blob,
    })),
  );
  const extractedFiles = await Promise.all(
    extractedEntries.map(async (name) => ({
      path: name.replace(PROJECT_ROOT, ""),
      blob: (await readZipBlob(zip, name)) as Blob,
    })),
  );

  const state = await readProjectState();
  const planData = JSON.parse(planRaw as string);
  const planId = planData.planId;
  
  if (state.projects.some((p) => p.project.id === planId)) {
    throw new Error(`Ett projekt med ID ${planId} existerar redan. Ta bort det lokala projektet om du vill importera en ny version, för att undvika att skriva över lokal status.`);
  }

  const bundle = buildBundle({
    planRaw: planRaw as string,
    taskStateRaw,
    sourceManifestRaw: sourceManifestRaw as string,
    reviewReportRaw: null,
    ipPlanRaw,
    sourceFiles,
    extractedFiles,
  });

  await upsertProjectBundle(bundle, true);
  return bundle.project;
}

/** Build snake_case payloads for `ingest_project_input` (Tauri / OpenAI pipeline). */
export interface IngestSourcePayload {
  source_id: string;
  label: string;
  file_type: string;
  path?: string;
  inline_text?: string;
}

export async function buildIngestSourcesForPipeline(projectId: string): Promise<IngestSourcePayload[]> {
  const state = await readProjectState();
  const bundle = requireBundle(state, projectId);
  const out: IngestSourcePayload[] = [];
  for (const item of bundle.sourceManifest.data.items) {
    let inline = item.inlineText ?? "";
    if (!inline) {
      const extracted = bundle.extractedFiles.find((f) => f.path === item.extractedTextPath);
      if (extracted) {
        inline = await extracted.blob.text();
      } else {
        const original = bundle.sourceFiles.find((f) => f.path === item.path);
        if (original && (item.fileType === "text" || item.fileType === "markdown")) {
          inline = await original.blob.text();
        }
      }
    }
    if (!inline.trim()) {
      inline =
        item.fileType === "pdf" || item.fileType === "image" || item.fileType === "docx"
          ? `[No extracted text in bundle for ${item.fileName}; add extracted text or use text/markdown sources.]`
          : " ";
    }
    out.push({
      source_id: item.sourceId,
      label: item.fileName,
      file_type: item.fileType,
      path: item.path,
      inline_text: inline,
    });
  }
  return out;
}

export async function exportProjectArchive(projectId: string) {
  const state = await readProjectState();
  const bundle = requireBundle(state, projectId);
  const zip = new JSZip();

  zip.file(`${PROJECT_ROOT}artifacts/plan.json`, bundle.plan.raw);
  zip.file(`${PROJECT_ROOT}artifacts/task_state.json`, bundle.taskState.raw);
  zip.file(`${PROJECT_ROOT}artifacts/source_manifest.json`, bundle.sourceManifest.raw);
  zip.file(`${PROJECT_ROOT}artifacts/review_report.json`, bundle.reviewReport.raw);

  if (bundle.ipPlan) {
    zip.file(`${PROJECT_ROOT}artifacts/ip_plan.json`, bundle.ipPlan.raw);
  }

  for (const file of bundle.sourceFiles) {
    zip.file(`${PROJECT_ROOT}${file.path}`, file.blob);
  }

  for (const file of bundle.extractedFiles) {
    zip.file(`${PROJECT_ROOT}${file.path}`, file.blob);
  }

  const blob = await zip.generateAsync({ type: "blob" });
  return {
    blob,
    fileName: `task_audit_bundle-${projectId}.zip`,
  };
}
