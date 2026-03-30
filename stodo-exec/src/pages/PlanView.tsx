import { AppLayout } from "@/components/layout/AppLayout";
import { StepRail } from "@/components/plan/StepRail";
import { ActiveStepView } from "@/components/plan/ActiveStepView";
import { PlanInspector } from "@/components/plan/PlanInspector";
import { useAppState } from "@/context/AppContext";

export default function PlanView() {
  const { plan } = useAppState();

  return (
    <AppLayout inspector={<PlanInspector />}>
      <div className="flex h-full">
        <StepRail />
        <div className="flex-1 flex flex-col min-w-0">
          {/* Plan header */}
          <div className="px-6 py-4 border-b border-border bg-surface">
            <h1 className="text-base font-semibold text-foreground">{plan.title}</h1>
            <p className="text-xs text-muted-foreground mt-0.5">{plan.summary}</p>
            {plan.assumptions.length > 0 && (
              <div className="mt-2">
                <span className="text-[11px] font-semibold text-muted-foreground">Assumptions: </span>
                <span className="text-xs text-muted-foreground">{plan.assumptions.join(" · ")}</span>
              </div>
            )}
          </div>
          <ActiveStepView />
        </div>
      </div>
    </AppLayout>
  );
}
