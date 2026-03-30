import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAppState } from "@/context/AppContext";
import { buildIngestSourcesForPipeline } from "@/lib/project-store";
import {
  tauriAnalyzeProject,
  tauriAnswerClarifications,
  tauriGetLatestArtifactJson,
  tauriIngestProjectInput,
  tauriRegeneratePlan,
  tauriRunCriticStage,
} from "@/lib/pipeline-tauri";
import { toast } from "@/components/ui/sonner";

export function DesktopPipelineSection() {
  const { activeProject } = useAppState();
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<string>("");
  const [answersJson, setAnswersJson] = useState<string>(
    '[{"question_id":"q1","answer":"Your answer here"}]',
  );

  const appendLog = (line: string) => {
    setLog((prev) => (prev ? `${prev}\n${line}` : line));
  };

  const run = async (label: string, fn: () => Promise<unknown>) => {
    setBusy(true);
    try {
      const out = await fn();
      appendLog(`${label}: ${JSON.stringify(out, null, 2)}`);
      toast.success(label);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      appendLog(`${label} ERROR: ${msg}`);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="border border-border rounded bg-surface p-4 space-y-4">
      <div>
        <Label className="text-sm font-medium text-foreground">OpenAI pipeline (desktop)</Label>
        <p className="text-xs text-muted-foreground mt-1">
          Uses the Tauri backend and local <code className="text-[11px]">stodo.sqlite</code>. Requires{" "}
          <code className="text-[11px]">OPENAI_API_KEY</code> in the environment when you start the app.
          This does not replace the in-browser plan in IndexedDB until you implement import of generated{" "}
          <code className="text-[11px]">plan</code> artifacts.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={busy}
          onClick={() =>
            void run("Ingest sources", async () => {
              const sources = await buildIngestSourcesForPipeline(activeProject.id);
              return tauriIngestProjectInput({ project_id: activeProject.id, sources });
            })
          }
        >
          1. Sync sources
        </Button>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={busy}
          onClick={() =>
            void run("Primary analysis", async () => tauriAnalyzeProject(activeProject.id, false))
          }
        >
          2. Analyze
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={busy}
          onClick={() =>
            void run("Fetch clarification_queue", async () => {
              const raw = await tauriGetLatestArtifactJson(activeProject.id, "clarification_queue");
              return raw ?? "(none)";
            })
          }
        >
          Show clarification queue
        </Button>
      </div>

      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground">Clarification answers (JSON array)</Label>
        <Textarea
          value={answersJson}
          onChange={(e) => setAnswersJson(e.target.value)}
          className="font-mono text-xs min-h-[72px]"
        />
        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={busy}
          onClick={() =>
            void run("Submit answers", async () => {
              const parsed = JSON.parse(answersJson) as {
                question_id: string;
                answer: string;
                answered_by?: string;
              }[];
              return tauriAnswerClarifications(activeProject.id, parsed);
            })
          }
        >
          3. Submit answers
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={busy}
          onClick={() => void run("Critic", async () => tauriRunCriticStage(activeProject.id))}
        >
          4. Run critic
        </Button>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={busy}
          onClick={() =>
            void run("Final synthesis", async () => tauriRegeneratePlan(activeProject.id))
          }
        >
          5. Final synthesis
        </Button>
      </div>

      <div>
        <Label className="text-xs text-muted-foreground">Last responses / errors</Label>
        <pre className="mt-1 text-[11px] font-mono bg-muted/40 rounded p-2 max-h-48 overflow-auto whitespace-pre-wrap">
          {log || "—"}
        </pre>
      </div>
    </div>
  );
}
