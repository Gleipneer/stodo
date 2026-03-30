import {
  useCallback,
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  exportAuditBundle,
  importProject,
  loadWorkspaceSnapshot,
  saveTaskState,
  selectProject,
  validateProject,
} from "@/data/adapters";
import { toast } from "@/components/ui/sonner";
import type {
  IpPlanDocument,
  PlanDocument,
  Project,
  ReviewReport,
  SourceManifest,
  StepStatus,
  TaskState,
} from "@/types/contracts";

interface AppState {
  projects: Project[];
  activeProject: Project;
  plan: PlanDocument;
  taskState: TaskState;
  sourceManifest: SourceManifest;
  reviewReport: ReviewReport;
  ipPlan: IpPlanDocument | null;
  activeStepId: string;
  loading: boolean;
  actionPending: "import" | "validate" | "export" | null;
  searchQuery: string;
  setActiveStepId: (id: string) => void;
  setSearchQuery: (value: string) => void;
  selectProject: (projectId: string) => Promise<void>;
  importProject: (file: File) => Promise<void>;
  validateActiveProject: () => Promise<void>;
  exportActiveProject: () => Promise<void>;
  setStepStatus: (stepId: string, status: StepStatus) => void;
  toggleVerification: (stepId: string, index: number) => void;
  addUserNote: (stepId: string, note: string) => void;
  reload: () => Promise<void>;
}

const AppContext = createContext<AppState | null>(null);

function downloadBlob(fileName: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function useAppState() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppState must be inside AppProvider");
  return ctx;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [plan, setPlan] = useState<PlanDocument | null>(null);
  const [taskState, setTaskState] = useState<TaskState | null>(null);
  const [sourceManifest, setSourceManifest] = useState<SourceManifest | null>(null);
  const [reviewReport, setReviewReport] = useState<ReviewReport | null>(null);
  const [ipPlan, setIpPlan] = useState<IpPlanDocument | null>(null);
  const [activeStepId, setActiveStepId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [initialized, setInitialized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionPending, setActionPending] = useState<"import" | "validate" | "export" | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const taskStateRef = useRef<TaskState | null>(null);

  useEffect(() => {
    taskStateRef.current = taskState;
  }, [taskState]);

  const applySnapshot = useCallback(async (projectId?: string) => {
    const snapshot = await loadWorkspaceSnapshot(projectId);
    if (!snapshot.activeBundle) {
      throw new Error("No active project is available");
    }

    setProjects(snapshot.projects);
    setActiveProject(snapshot.activeBundle.project);
    setPlan(snapshot.activeBundle.plan.data);
    setTaskState(structuredClone(snapshot.activeBundle.taskState.data));
    setSourceManifest(snapshot.activeBundle.sourceManifest.data);
    setReviewReport(snapshot.activeBundle.reviewReport.data);
    setIpPlan(snapshot.activeBundle.ipPlan?.data ?? null);
    setSearchQuery("");
    setActiveStepId((current) => {
      if (snapshot.activeBundle && snapshot.activeBundle.plan.data.steps.some((step) => step.id === current)) {
        return current;
      }
      return snapshot.activeBundle.plan.data.steps[0]?.id ?? "";
    });
  }, []);

  const load = useCallback(async (projectId?: string) => {
    setLoading(true);
    try {
      await applySnapshot(projectId);
      setLoadError(null);
      setInitialized(true);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Failed to load app data");
    } finally {
      setLoading(false);
    }
  }, [applySnapshot]);

  useEffect(() => {
    void load();
  }, [load]);

  const commitTaskState = async (nextState: TaskState, previousState: TaskState) => {
    try {
      await saveTaskState(nextState);
      setLoadError(null);
    } catch (error) {
      if (taskStateRef.current === nextState) {
        setTaskState(previousState);
        taskStateRef.current = previousState;
      }
      toast.error(error instanceof Error ? error.message : "Failed to save task state");
    }
  };

  const updateTaskState = (updater: (state: TaskState) => TaskState) => {
    const previousState = taskStateRef.current;
    if (!previousState) return;

    const nextState = updater(structuredClone(previousState));
    setTaskState(nextState);
    taskStateRef.current = nextState;
    void commitTaskState(nextState, previousState);
  };

  if (!initialized || !activeProject || !plan || !taskState || !sourceManifest || !reviewReport) {
    if (loading) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-sm text-muted-foreground">
          Loading STODO workspace...
        </div>
      );
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-6">
        <div className="max-w-md text-center space-y-3">
          <h1 className="text-base font-semibold text-foreground">STODO could not load</h1>
          <p className="text-sm text-muted-foreground">{loadError ?? "Unknown load error"}</p>
          <button
            onClick={() => void load()}
            className="inline-flex h-9 items-center rounded border border-border px-3 text-sm text-foreground hover:bg-muted/40"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <AppContext.Provider
      value={{
        projects,
        activeProject,
        plan,
        taskState,
        sourceManifest,
        reviewReport,
        ipPlan,
        activeStepId,
        loading,
        actionPending,
        searchQuery,
        setActiveStepId,
        setSearchQuery,
        selectProject: async (projectId: string) => {
          setLoading(true);
          try {
            await selectProject(projectId);
            await applySnapshot(projectId);
            setLoadError(null);
          } catch (error) {
            const message = error instanceof Error ? error.message : "Failed to select project";
            setLoadError(message);
            toast.error(message);
          } finally {
            setLoading(false);
          }
        },
        importProject: async (file: File) => {
          setActionPending("import");
          try {
            const project = await importProject(file);
            await applySnapshot(project.id);
            toast.success(`Imported ${project.title}`);
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Import failed");
            throw error;
          } finally {
            setActionPending(null);
          }
        },
        validateActiveProject: async () => {
          setActionPending("validate");
          try {
            const nextReview = await validateProject(activeProject.id);
            setReviewReport(nextReview);
            toast.success("Review report regenerated");
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Validate failed");
            throw error;
          } finally {
            setActionPending(null);
          }
        },
        exportActiveProject: async () => {
          setActionPending("export");
          try {
            const { blob, fileName } = await exportAuditBundle(activeProject.id);
            downloadBlob(fileName, blob);
            toast.success(`Exported ${fileName}`);
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Export failed");
            throw error;
          } finally {
            setActionPending(null);
          }
        },
        setStepStatus: (stepId: string, status: StepStatus) => {
          updateTaskState((current) => {
            if (!current.stepStates[stepId]) {
              current.stepStates[stepId] = { status, checkedVerification: [], userNotes: [] };
            }
            current.stepStates[stepId].status = status;
            if (status === "in_progress" && !current.stepStates[stepId].startedAt) {
              current.stepStates[stepId].startedAt = new Date().toISOString();
            }
            if (status === "done") {
              current.stepStates[stepId].completedAt = new Date().toISOString();
            }
            current.updatedAt = new Date().toISOString();
            return current;
          });
        },
        toggleVerification: (stepId: string, index: number) => {
          updateTaskState((current) => {
            if (!current.stepStates[stepId]) {
              current.stepStates[stepId] = { status: "todo", checkedVerification: [], userNotes: [] };
            }
            const checked = current.stepStates[stepId].checkedVerification;
            const existingIndex = checked.indexOf(index);
            if (existingIndex >= 0) {
              checked.splice(existingIndex, 1);
            } else {
              checked.push(index);
            }
            current.updatedAt = new Date().toISOString();
            return current;
          });
        },
        addUserNote: (stepId: string, note: string) => {
          updateTaskState((current) => {
            if (!current.stepStates[stepId]) {
              current.stepStates[stepId] = { status: "todo", checkedVerification: [], userNotes: [] };
            }
            current.stepStates[stepId].userNotes.push(note);
            current.updatedAt = new Date().toISOString();
            return current;
          });
        },
        reload: async () => {
          await load(activeProject.id);
        },
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
