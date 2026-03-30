import { useState } from "react";
import { useAppState } from "@/context/AppContext";
import { StatusBadge, ConfidenceBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  ChevronDown,
  Terminal,
  CheckSquare,
  Clock,
  MessageSquare,
  Plus,
} from "lucide-react";
import type { PlanStep, StepStatus } from "@/types/contracts";

export function ActiveStepView() {
  const { plan, taskState, activeStepId, setStepStatus, toggleVerification, addUserNote } = useAppState();
  const step = plan.steps.find((s) => s.id === activeStepId);
  if (!step) return <EmptyState />;

  const state = taskState.stepStates[step.id] ?? {
    status: "todo" as StepStatus,
    checkedVerification: [],
    userNotes: [],
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-2xl mx-auto px-6 py-6 space-y-6">
        {/* Header */}
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-sm font-mono text-muted-foreground">{step.order}</span>
            <h1 className="text-lg font-semibold text-foreground">{step.title}</h1>
            <StatusBadge status={state.status} />
            {step.confidence !== undefined && (
              <ConfidenceBadge confidence={step.confidence} />
            )}
          </div>
          <p className="text-sm text-muted-foreground">{step.description}</p>
        </div>

        {/* Details */}
        {step.details.length > 0 && (
          <Section title="Details">
            <ol className="list-decimal list-inside space-y-1 text-sm text-foreground">
              {step.details.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ol>
          </Section>
        )}

        {/* Commands */}
        {step.commands.length > 0 && (
          <Section title="Commands" icon={<Terminal className="h-3.5 w-3.5" />}>
            <div className="space-y-1">
              {step.commands.map((cmd, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <CheckSquare className="h-3.5 w-3.5 text-status-done shrink-0" />
                  <code className="font-mono text-[13px] text-foreground">{cmd}</code>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Verification */}
        {step.verification.length > 0 && (
          <Section title="Verification" icon={<CheckSquare className="h-3.5 w-3.5" />}>
            <div className="space-y-2">
              {step.verification.map((v, i) => (
                <label key={i} className="flex items-start gap-2.5 text-sm cursor-pointer">
                  <Checkbox
                    checked={state.checkedVerification.includes(i)}
                    onCheckedChange={() => toggleVerification(step.id, i)}
                    className="mt-0.5"
                  />
                  <span className={state.checkedVerification.includes(i) ? "text-muted-foreground line-through" : "text-foreground"}>
                    {v}
                  </span>
                </label>
              ))}
            </div>
          </Section>
        )}

        {/* Notes */}
        {(step.notes.length > 0 || state.userNotes.length > 0) && (
          <Section title="Notes" icon={<MessageSquare className="h-3.5 w-3.5" />}>
            <div className="space-y-1 text-sm text-muted-foreground">
              {step.notes.map((n, i) => (
                <p key={`plan-${i}`}>💡 {n}</p>
              ))}
              {state.userNotes.map((n, i) => (
                <p key={`user-${i}`}>📝 {n}</p>
              ))}
            </div>
          </Section>
        )}

        {/* Add note */}
        <AddNoteInput stepId={step.id} addUserNote={addUserNote} />

        {/* Estimated time */}
        {step.estimatedMinutes && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            ~{step.estimatedMinutes} min
          </div>
        )}

        {/* Source refs summary */}
        {step.sourceRefs.length > 0 && (
          <Section title="Source References">
            <div className="space-y-1">
              {step.sourceRefs.map((ref, i) => (
                <div key={i} className="text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">{ref.label ?? ref.sourceId}</span>
                  {ref.page && <span className="ml-1">p.{ref.page}</span>}
                  {ref.section && <span className="ml-1">§ {ref.section}</span>}
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Dependencies */}
        {step.dependsOn.length > 0 && (
          <Section title="Dependencies">
            <div className="flex gap-2 flex-wrap">
              {step.dependsOn.map((depId) => {
                const depStep = plan.steps.find((s) => s.id === depId);
                const depStatus = taskState.stepStates[depId]?.status ?? "todo";
                return (
                  <span key={depId} className="text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground">
                    Step {depStep?.order ?? "?"}: {depStep?.title ?? depId}
                    <span className="ml-1 opacity-60">({depStatus.replace("_", " ")})</span>
                  </span>
                );
              })}
            </div>
          </Section>
        )}

        {/* Status actions */}
        <div className="flex items-center gap-2 pt-4 border-t border-border">
          <StatusButton label="Mark as todo" status="todo" current={state.status} onClick={() => setStepStatus(step.id, "todo")} />
          <StatusButton label="Mark as in progress" status="in_progress" current={state.status} onClick={() => setStepStatus(step.id, "in_progress")} />
          <StatusButton label="Mark as done" status="done" current={state.status} onClick={() => setStepStatus(step.id, "done")} />
          <StatusButton label="Blocker" status="blocked" current={state.status} onClick={() => setStepStatus(step.id, "blocked")} variant="destructive" />
        </div>
      </div>
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon?: React.ReactNode; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 hover:text-foreground transition-colors"
      >
        <ChevronDown className={`h-3 w-3 transition-transform duration-100 ${open ? "" : "-rotate-90"}`} />
        {icon}
        {title}
      </button>
      {open && children}
    </div>
  );
}

function StatusButton({
  label,
  status,
  current,
  onClick,
  variant,
}: {
  label: string;
  status: StepStatus;
  current: StepStatus;
  onClick: () => void;
  variant?: "destructive";
}) {
  const isActive = status === current;
  return (
    <Button
      variant={variant ?? (isActive ? "default" : "outline")}
      size="sm"
      className="text-xs h-8"
      onClick={onClick}
      disabled={isActive}
    >
      {label}
    </Button>
  );
}

function AddNoteInput({ stepId, addUserNote }: { stepId: string; addUserNote: (id: string, note: string) => void }) {
  const [value, setValue] = useState("");
  const submit = () => {
    if (value.trim()) {
      addUserNote(stepId, value.trim());
      setValue("");
    }
  };
  return (
    <div className="flex gap-2">
      <Input
        placeholder="Add a note..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
        className="h-8 text-xs"
      />
      <Button variant="outline" size="sm" className="h-8 px-2" onClick={submit}>
        <Plus className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">
      Select a step to view details
    </div>
  );
}
