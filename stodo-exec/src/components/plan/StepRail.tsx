import { useAppState } from "@/context/AppContext";
import { StatusBadge, ProgressSummary } from "@/components/shared/StatusBadge";
import { AlertTriangle } from "lucide-react";
import type { StepStatus } from "@/types/contracts";

export function StepRail() {
  const { plan, searchQuery, taskState, activeStepId, setActiveStepId } = useAppState();

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleSteps = plan.steps.filter((step) => {
    if (!normalizedQuery) return true;
    return [
      step.title,
      step.description,
      ...step.details,
      ...step.commands,
      ...step.verification,
      ...step.notes,
      ...(step.tags ?? []),
      ...step.sourceRefs.map((ref) => `${ref.sourceId} ${ref.label ?? ""} ${ref.section ?? ""}`),
    ]
      .join(" ")
      .toLowerCase()
      .includes(normalizedQuery);
  });

  const counts = { done: 0, in_progress: 0, blocked: 0 };
  plan.steps.forEach((s) => {
    const st = taskState.stepStates[s.id]?.status ?? "todo";
    if (st in counts) counts[st as keyof typeof counts]++;
  });

  return (
    <div className="w-64 min-w-[256px] border-r border-border bg-surface-raised flex flex-col">
      {/* Progress */}
      <div className="px-3 py-3 border-b border-border">
        <ProgressSummary
          total={plan.steps.length}
          done={counts.done}
          inProgress={counts.in_progress}
          blocked={counts.blocked}
        />
      </div>

      {/* Step list */}
      <div className="flex-1 overflow-auto py-1">
        {visibleSteps.map((step) => {
          const state = taskState.stepStates[step.id];
          const status: StepStatus = state?.status ?? "todo";
          const isActive = step.id === activeStepId;
          const lowConf = step.confidence !== undefined && step.confidence < 0.75;

          return (
            <button
              key={step.id}
              onClick={() => setActiveStepId(step.id)}
              className={`w-full text-left px-3 py-2 border-l-2 transition-colors duration-75
                ${isActive ? "border-l-primary bg-primary/5" : "border-l-transparent hover:bg-muted/50"}
              `}
            >
              <div className="flex items-start gap-2">
                <span className="text-[11px] font-mono text-muted-foreground mt-0.5 min-w-[18px]">
                  {step.order}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-medium text-foreground truncate">
                    {step.title}
                  </div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <StatusBadge status={status} />
                    {lowConf && (
                      <AlertTriangle className="h-3 w-3 text-confidence-low" />
                    )}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
        {visibleSteps.length === 0 && (
          <div className="px-3 py-6 text-xs text-muted-foreground">
            No steps match the current query.
          </div>
        )}
      </div>
    </div>
  );
}
