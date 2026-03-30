import { AppLayout } from "@/components/layout/AppLayout";
import { useAppState } from "@/context/AppContext";
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  XCircle,
  CheckCircle,
} from "lucide-react";

export default function ReviewView() {
  const { plan, reviewReport } = useAppState();

  const issueCount =
    reviewReport.missingSourceRefs.length +
    reviewReport.missingVerification.length +
    reviewReport.circularDependencies.length +
    reviewReport.lowConfidenceSteps.length +
    reviewReport.warnings.length;

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto px-6 py-6 space-y-6">
        <div className="flex items-center gap-3">
          <h1 className="text-base font-semibold text-foreground">Review</h1>
          {reviewReport.schemaValid ? (
            <span className="flex items-center gap-1 text-xs font-medium text-status-done">
              <CheckCircle className="h-3.5 w-3.5" /> Schema valid
            </span>
          ) : (
            <span className="flex items-center gap-1 text-xs font-medium text-status-blocked">
              <XCircle className="h-3.5 w-3.5" /> Schema invalid
            </span>
          )}
        </div>

        {issueCount > 0 && (
          <div className="flex items-center gap-3 p-3 rounded border border-status-blocked/30 bg-status-blocked/5">
            <ShieldAlert className="h-5 w-5 text-status-blocked shrink-0" />
            <div>
              <p className="text-sm font-medium text-foreground">
                {issueCount} issue{issueCount > 1 ? "s" : ""} found
              </p>
              <p className="text-xs text-muted-foreground">
                This plan has quality issues that should be addressed before execution.
              </p>
            </div>
          </div>
        )}

        {issueCount === 0 && (
          <div className="flex items-center gap-3 p-3 rounded border border-status-done/30 bg-status-done/5">
            <ShieldCheck className="h-5 w-5 text-status-done shrink-0" />
            <p className="text-sm text-foreground">Plan passes all quality checks.</p>
          </div>
        )}

        {reviewReport.missingSourceRefs.length > 0 && (
          <ReviewSection
            icon={<AlertTriangle className="h-4 w-4 text-confidence-medium" />}
            title="Steps missing source references"
          >
            {reviewReport.missingSourceRefs.map((id) => {
              const step = plan.steps.find((item) => item.id === id);
              return (
                <div key={id} className="text-sm text-foreground py-1">
                  <span className="font-mono text-xs text-muted-foreground mr-2">
                    Step {step?.order}
                  </span>
                  {step?.title ?? id}
                </div>
              );
            })}
          </ReviewSection>
        )}

        {reviewReport.missingVerification.length > 0 && (
          <ReviewSection
            icon={<AlertTriangle className="h-4 w-4 text-confidence-medium" />}
            title="Steps missing verification"
          >
            {reviewReport.missingVerification.map((id) => {
              const step = plan.steps.find((item) => item.id === id);
              return (
                <div key={id} className="text-sm text-foreground py-1">
                  <span className="font-mono text-xs text-muted-foreground mr-2">
                    Step {step?.order}
                  </span>
                  {step?.title ?? id}
                </div>
              );
            })}
          </ReviewSection>
        )}

        {reviewReport.lowConfidenceSteps.length > 0 && (
          <ReviewSection
            icon={<AlertTriangle className="h-4 w-4 text-confidence-low" />}
            title="Low confidence steps"
          >
            {reviewReport.lowConfidenceSteps.map((id) => {
              const step = plan.steps.find((item) => item.id === id);
              return (
                <div key={id} className="text-sm text-foreground py-1">
                  <span className="font-mono text-xs text-muted-foreground mr-2">
                    Step {step?.order}
                  </span>
                  {step?.title ?? id}
                  {step?.confidence !== undefined && (
                    <span className="ml-2 text-xs text-confidence-low font-mono">
                      ({step.confidence.toFixed(2)})
                    </span>
                  )}
                </div>
              );
            })}
          </ReviewSection>
        )}

        {reviewReport.circularDependencies.length > 0 && (
          <ReviewSection
            icon={<XCircle className="h-4 w-4 text-status-blocked" />}
            title="Circular dependencies"
          >
            {reviewReport.circularDependencies.map((cycle, index) => (
              <div key={index} className="text-sm text-foreground py-1 font-mono">
                {cycle.join(" → ")}
              </div>
            ))}
          </ReviewSection>
        )}

        {reviewReport.warnings.length > 0 && (
          <ReviewSection
            icon={<AlertTriangle className="h-4 w-4 text-confidence-medium" />}
            title="Warnings"
          >
            {reviewReport.warnings.map((warning, index) => (
              <div key={index} className="text-sm text-foreground py-1">
                {warning}
              </div>
            ))}
          </ReviewSection>
        )}

        <div className="text-[11px] text-muted-foreground pt-4 border-t border-border">
          Report generated: {new Date(reviewReport.generatedAt).toLocaleString()}
        </div>
      </div>
    </AppLayout>
  );
}

function ReviewSection({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border border-border rounded bg-surface p-4">
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      </div>
      <div className="pl-6">{children}</div>
    </div>
  );
}
