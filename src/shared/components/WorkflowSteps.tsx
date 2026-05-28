import { Check, ChevronRight } from "lucide-react";

interface Step {
  label: string;
  key: string;
  completed: boolean;
  active: boolean;
}

export function WorkflowSteps({ steps }: { steps: Step[] }) {
  return (
    <div className="flex items-center justify-between px-4 py-3 rounded-lg bg-primary-soft/30 border border-primary/20">
      {steps.map((step, idx) => (
        <div key={step.key} className="flex items-center gap-3 flex-1 last:flex-0">
          <div
            className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold transition-colors ${
              step.completed
                ? "bg-success text-success-foreground"
                : step.active
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
            }`}
          >
            {step.completed ? <Check className="h-4 w-4" /> : idx + 1}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium">{step.label}</div>
          </div>
          {idx < steps.length - 1 && (
            <ChevronRight className={`h-4 w-4 ml-2 ${step.completed ? "text-success" : "text-muted-foreground"}`} />
          )}
        </div>
      ))}
    </div>
  );
}
