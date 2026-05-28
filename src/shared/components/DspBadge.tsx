import { DspStatus } from "@/lib/types";
import { ShieldOff, ShieldAlert, ShieldQuestion, ShieldCheck } from "lucide-react";

const MAP: Record<DspStatus, { label: string; cls: string; dot: string; Icon: any; hint: string }> = {
  none: {
    label: "No DSP",
    cls: "bg-destructive/10 text-destructive",
    dot: "bg-destructive",
    Icon: ShieldOff,
    hint: "Patient has no eSanté DSP record",
  },
  not_verified: {
    label: "Not Verified",
    cls: "bg-warning/15 text-warning",
    dot: "bg-warning",
    Icon: ShieldQuestion,
    hint: "DSP ID provided — pending eSanté verification",
  },
  not_connected: {
    label: "Not Connected",
    cls: "bg-[hsl(28_90%_55%/0.12)] text-[hsl(28_90%_45%)]",
    dot: "bg-[hsl(28_90%_55%)]",
    Icon: ShieldAlert,
    hint: "Verified — awaiting patient consent via LuxTrust",
  },
  connected: {
    label: "Connected",
    cls: "bg-success/10 text-success",
    dot: "bg-success",
    Icon: ShieldCheck,
    hint: "Consent granted — DSP linked",
  },
};

export function DspBadge({ status, withIcon = true, size = "sm" }: { status: DspStatus; withIcon?: boolean; size?: "sm" | "md" }) {
  const m = MAP[status];
  const Icon = m.Icon;
  const pad = size === "md" ? "px-3 py-1.5 text-xs" : "px-2 py-0.5 text-[11px]";
  return (
    <span title={m.hint} className={`inline-flex items-center gap-1.5 rounded-full font-medium ${pad} ${m.cls}`}>
      {withIcon ? <Icon className="h-3 w-3" /> : <span className={`h-1.5 w-1.5 rounded-full ${m.dot}`} />}
      {m.label}
    </span>
  );
}
