import { AlertCircle, CheckCircle2, Info, Lightbulb } from "lucide-react";

type GuidanceType = "info" | "hint" | "success" | "warning";

interface GuidanceProps {
  type?: GuidanceType;
  title?: string;
  message: string;
  action?: { label: string; onClick: () => void };
}

const icons = {
  info: Info,
  hint: Lightbulb,
  success: CheckCircle2,
  warning: AlertCircle,
};

const colors = {
  info: "bg-primary/10 text-primary border-primary/20",
  hint: "bg-accent/10 text-accent border-accent/20",
  success: "bg-success/10 text-success border-success/20",
  warning: "bg-warning/10 text-warning border-warning/20",
};

export function ContextualGuidance({ type = "info", title, message, action }: GuidanceProps) {
  const Icon = icons[type];

  return (
    <div className={`flex items-start gap-3 p-3.5 rounded-lg border ${colors[type]}`}>
      <Icon className="h-4 w-4 mt-0.5 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        {title && <div className="text-sm font-medium">{title}</div>}
        <div className={`text-sm ${title ? "mt-1" : ""}`}>{message}</div>
        {action && (
          <button
            onClick={action.onClick}
            className="text-sm font-medium mt-2 hover:underline"
          >
            {action.label} →
          </button>
        )}
      </div>
    </div>
  );
}
