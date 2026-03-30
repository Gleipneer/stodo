import type { StepStatus } from "@/types/contracts";

const statusConfig: Record<StepStatus, { label: string; className: string; dotClass: string }> = {
  todo: {
    label: "Todo",
    className: "bg-muted text-muted-foreground",
    dotClass: "bg-status-todo",
  },
  in_progress: {
    label: "In Progress",
    className: "bg-status-in-progress/10 text-status-in-progress",
    dotClass: "bg-status-in-progress",
  },
  done: {
    label: "Done",
    className: "bg-status-done/10 text-status-done",
    dotClass: "bg-status-done",
  },
  blocked: {
    label: "Blocked",
    className: "bg-status-blocked/10 text-status-blocked",
    dotClass: "bg-status-blocked",
  },
};

export function StatusBadge({ status }: { status: StepStatus }) {
  const cfg = statusConfig[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium ${cfg.className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dotClass}`} />
      {cfg.label}
    </span>
  );
}

export function ConfidenceBadge({ confidence }: { confidence: number }) {
  const pct = Math.round(confidence * 100);
  const color =
    confidence >= 0.85
      ? "text-confidence-high"
      : confidence >= 0.7
      ? "text-confidence-medium"
      : "text-confidence-low";

  return (
    <span className={`text-[11px] font-mono font-medium ${color}`}>
      {(confidence).toFixed(2)}
    </span>
  );
}

export function ProgressSummary({
  total,
  done,
  inProgress,
  blocked,
}: {
  total: number;
  done: number;
  inProgress: number;
  blocked: number;
}) {
  const todo = total - done - inProgress - blocked;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
        <span>Steps: {done + inProgress} of {total}</span>
      </div>
      <div className="h-1.5 rounded-full bg-muted flex overflow-hidden">
        {done > 0 && (
          <div
            className="bg-status-done transition-all duration-200"
            style={{ width: `${(done / total) * 100}%` }}
          />
        )}
        {inProgress > 0 && (
          <div
            className="bg-status-in-progress transition-all duration-200"
            style={{ width: `${(inProgress / total) * 100}%` }}
          />
        )}
        {blocked > 0 && (
          <div
            className="bg-status-blocked transition-all duration-200"
            style={{ width: `${(blocked / total) * 100}%` }}
          />
        )}
      </div>
      <div className="flex gap-3 text-[11px] text-muted-foreground">
        <span>Done: {done}</span>
        <span>In progress: {inProgress}</span>
        <span>Blocked: {blocked}</span>
        <span>Todo: {todo}</span>
      </div>
    </div>
  );
}
