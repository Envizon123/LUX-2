import { Claim, ClaimStatus } from "@/lib/types";
import { CheckCircle2, Clock, FileText, Loader2, Send, XCircle } from "lucide-react";

const STATUS_META: Record<ClaimStatus, { label: string; className: string; icon: any }> = {
  draft: { label: "Draft", className: "bg-muted text-muted-foreground", icon: FileText },
  submitted: { label: "Submitted", className: "bg-primary-soft text-primary", icon: Send },
  pending: { label: "Pending", className: "bg-warning/10 text-warning", icon: Loader2 },
  approved: { label: "Approved", className: "bg-success/10 text-success", icon: CheckCircle2 },
  rejected: { label: "Rejected", className: "bg-destructive/10 text-destructive", icon: XCircle },
};

export function getClaimStatusMessage(claim?: Claim, approvedAmount = 0) {
  const status = claim?.status || "draft";
  if (status === "approved") return `CNS approved \u20ac${approvedAmount.toFixed(2)}`;
  if (status === "rejected") return `Claim rejected: ${claim?.rejectionReason || "No reason provided"}`;
  if (status === "pending" || status === "submitted") return "Waiting for CNS approval";
  return "Claim draft";
}

export function ClaimStatusBadge({
  claim,
  approvedAmount = 0,
  showMessage = false,
  prefix = "CNS",
}: {
  claim?: Claim;
  approvedAmount?: number;
  showMessage?: boolean;
  prefix?: string;
}) {
  const status = claim?.status || "draft";
  const meta = STATUS_META[status];
  const Icon = meta.icon;

  return (
    <div className="space-y-1">
      <span className={`pill ${meta.className}`}>
        <Icon className={`h-3 w-3 ${status === "pending" ? "animate-spin" : ""}`} />
        {prefix} {meta.label}
      </span>
      {showMessage && (
        <div className="text-[11px] text-muted-foreground leading-snug">
          {getClaimStatusMessage(claim, approvedAmount)}
        </div>
      )}
    </div>
  );
}
