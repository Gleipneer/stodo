import { AppLayout } from "@/components/layout/AppLayout";
import { Label } from "@/components/ui/label";
import { DesktopPipelineSection } from "@/components/settings/DesktopPipelineSection";
import { isTauriShell } from "@/lib/is-tauri";

export default function SettingsView() {
  const tauri = isTauriShell();

  return (
    <AppLayout>
      <div className="max-w-lg mx-auto px-6 py-6 space-y-6">
        <h1 className="text-base font-semibold text-foreground">Settings</h1>

        <div className="border border-border rounded bg-surface p-4">
          <Label className="text-sm font-medium text-foreground">Workspace storage</Label>
          <p className="text-xs text-muted-foreground mt-1">
            {tauri
              ? "Project bundles and task state live in this window’s IndexedDB (same as browser). The Rust pipeline uses a separate SQLite file (stodo.sqlite) in the process working directory."
              : "Browser IndexedDB database name: stodo-exec"}
          </p>
        </div>

        {tauri ? (
          <DesktopPipelineSection />
        ) : (
          <div className="border border-dashed border-border rounded bg-muted/20 p-4 text-xs text-muted-foreground">
            OpenAI pipeline controls appear when you run STODO inside the Tauri desktop shell (
            <code className="text-[11px]">npm run tauri:dev</code>).
          </div>
        )}

        <p className="text-[11px] text-muted-foreground">
          UI preferences such as compact mode are not persisted in this build.
        </p>
      </div>
    </AppLayout>
  );
}
