import { AppLayout } from "@/components/layout/AppLayout";
import { useAppState } from "@/context/AppContext";
import { FolderOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function ProjectsView() {
  const navigate = useNavigate();
  const { activeProject, projects, selectProject } = useAppState();

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto px-6 py-6">
        <h1 className="text-base font-semibold text-foreground mb-4">Projects</h1>
        <div className="space-y-2">
          {projects.map((project) => {
            const isActive = project.id === activeProject.id;

            return (
              <button
                key={project.id}
                type="button"
                onClick={() => {
                  void selectProject(project.id);
                  navigate("/");
                }}
                className={`w-full flex items-center gap-3 p-3 rounded border text-left transition-colors ${
                  isActive
                    ? "border-primary/40 bg-primary/5"
                    : "border-border bg-surface hover:bg-muted/30"
                }`}
              >
                <FolderOpen className="h-4 w-4 text-muted-foreground" />
                <div className="min-w-0">
                  <div className="text-sm font-medium text-foreground">{project.title}</div>
                  <div className="text-xs text-muted-foreground">
                    Updated {project.updatedAt ? new Date(project.updatedAt).toLocaleString() : "—"}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
