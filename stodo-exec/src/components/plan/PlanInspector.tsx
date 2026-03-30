import { useAppState } from "@/context/AppContext";
import { ConfidenceBadge, StatusBadge } from "@/components/shared/StatusBadge";
import type { StepStatus } from "@/types/contracts";

export function PlanInspector() {
  const { plan, taskState, activeStepId } = useAppState();
  const step = plan.steps.find((s) => s.id === activeStepId);

  if (!step) {
    return (
      <div className="p-4 text-sm text-muted-foreground">
        Select a step to inspect
      </div>
    );
  }

  const state = taskState.stepStates[step.id] ?? {
    status: "todo" as StepStatus,
    checkedVerification: [],
    userNotes: [],
  };

  return (
    <div className="p-4 space-y-5">
      {/* Sources */}
      <InspectorSection title="Sources">
        {step.sourceRefs.length === 0 ? (
          <p className="text-xs text-muted-foreground italic">No sources linked</p>
        ) : (
          <div className="space-y-2">
            {step.sourceRefs.map((ref, i) => (
              <div key={i} className="p-2 rounded border border-border bg-surface text-xs">
                <div className="font-medium text-foreground">
                  {ref.label ?? ref.sourceId}
                  {ref.page && <span className="text-muted-foreground ml-1">p.{ref.page}</span>}
                </div>
                {ref.quote && (
                  <p className="mt-1 text-muted-foreground italic">– {ref.quote}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </InspectorSection>

      {/* Confidence */}
      <InspectorSection title="Confidence">
        {step.confidence !== undefined ? (
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  step.confidence >= 0.85
                    ? "bg-confidence-high"
                    : step.confidence >= 0.7
                    ? "bg-confidence-medium"
                    : "bg-confidence-low"
                }`}
                style={{ width: `${step.confidence * 100}%` }}
              />
            </div>
            <ConfidenceBadge confidence={step.confidence} />
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">No confidence data</p>
        )}
      </InspectorSection>

      {/* Dependencies */}
      <InspectorSection title="Requires">
        {step.dependsOn.length === 0 ? (
          <p className="text-xs text-muted-foreground italic">No dependencies</p>
        ) : (
          <div className="space-y-1">
            {step.dependsOn.map((depId) => {
              const depStep = plan.steps.find((s) => s.id === depId);
              const depStatus = taskState.stepStates[depId]?.status ?? "todo";
              return (
                <div key={depId} className="flex items-center gap-2 text-xs p-1.5 rounded border border-border bg-surface">
                  <StatusBadge status={depStatus} />
                  <span className="text-foreground">
                    {depStep?.title ?? depId}
                    <span className="text-muted-foreground ml-1">(Step {depStep?.order})</span>
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </InspectorSection>

      {/* Metadata */}
      <InspectorSection title="Metadata">
        <div className="space-y-1 text-xs">
          <MetaRow label="Step ID" value={step.id} />
          <MetaRow label="Status" value={state.status.replace("_", " ")} />
          {step.estimatedMinutes && <MetaRow label="Est. time" value={`${step.estimatedMinutes} min`} />}
          {step.tags && step.tags.length > 0 && (
            <MetaRow label="Tags" value={step.tags.join(", ")} />
          )}
          {state.startedAt && <MetaRow label="Started" value={new Date(state.startedAt).toLocaleString()} />}
          {state.completedAt && <MetaRow label="Completed" value={new Date(state.completedAt).toLocaleString()} />}
        </div>
      </InspectorSection>

      {/* User Notes */}
      <InspectorSection title="User notes">
        {state.userNotes.length === 0 ? (
          <p className="text-xs text-muted-foreground italic">+ Add note...</p>
        ) : (
          <div className="space-y-1 text-xs text-foreground">
            {state.userNotes.map((n, i) => (
              <p key={i}>📝 {n}</p>
            ))}
          </div>
        )}
      </InspectorSection>
    </div>
  );
}

function InspectorSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
        {title}
      </h3>
      {children}
    </div>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-foreground font-mono">{value}</span>
    </div>
  );
}
