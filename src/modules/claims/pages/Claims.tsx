import { useState } from "react";
import { computeBillClaimAmounts, useClinic } from "@/store/clinicStore";
import { ClaimStatusBadge } from "@/components/ClaimStatusBadge";
import { WorkflowSteps } from "@/components/WorkflowSteps";
import { ContextualGuidance } from "@/components/ContextualGuidance";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Claim } from "@/lib/types";
import { Eye, Loader2, RefreshCw, Send, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

type Filter = "All" | "Pending" | "Approved" | "Rejected";

export default function Claims() {
  const { t } = useTranslation();
  const { claims, bills, submitClaim, processClaim } = useClinic();
  const [filter, setFilter] = useState<Filter>("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [processing, setProcessing] = useState<Record<string, boolean>>({});

  const visible = claims.filter((claim) => {
    if (filter === "All") return true;
    if (filter === "Pending") return claim.status === "submitted" || claim.status === "pending";
    return claim.status === filter.toLowerCase();
  });

  const selected = selectedId ? claims.find((claim) => claim.id === selectedId) : undefined;
  const selectedBill = selected ? bills.find((b) => b.id === selected.billId) : undefined;
  const selectedAmounts = selectedBill ? computeBillClaimAmounts(selectedBill, selected) : undefined;

  const approvedClaims = claims.filter((c) => c.status === "approved");
  const rejectedClaims = claims.filter((c) => c.status === "rejected");
  const pendingClaims = claims.filter((c) => c.status === "submitted" || c.status === "pending");

  const runClaim = async (claim: Claim, resubmit = false) => {
    if (processing[claim.id] || claim.status === "submitted" || claim.status === "pending") return;

    setProcessing((s) => ({ ...s, [claim.id]: true }));
    if (resubmit) {
      submitClaim(claim.id);
      toast.success(t("toast_claim_resubmitted"));
    }
    const processingToast = toast.loading(t("toast_cns_processing"));

    try {
      await processClaim(claim.id);
      const latest = useClinic.getState().claims.find((c) => c.id === claim.id);
      toast.dismiss(processingToast);

      if (latest?.status === "approved") {
        toast.success(t("toast_cns_approved"), {
          description: t("toast_cns_approved_description", { amount: latest.approvedAmount?.toFixed(2) || "0.00" }),
        });
      }
      if (latest?.status === "rejected") {
        toast.error(t("toast_cns_rejected"), { description: latest.rejectionReason || t("toast_no_reason_provided") });
      }
    } finally {
      setProcessing((s) => ({ ...s, [claim.id]: false }));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t("claims_title")}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t("claims_description")}</p>
        </div>
      </div>

      {claims.length > 0 && (
        <WorkflowSteps
          steps={[
            { label: t("claims_workflow_consultation"), key: "consult", completed: true, active: false },
            { label: t("claims_workflow_billing"), key: "bill", completed: true, active: false },
            { label: t("claims_workflow_claims"), key: "claim", completed: true, active: true },
            { label: t("claims_workflow_payment"), key: "payment", completed: false, active: false },
          ]}
        />
      )}

      {pendingClaims.length > 0 && (
        <ContextualGuidance
          type="warning"
          title={t("claims_processing_title")}
          message={t("claims_processing_message", { count: pendingClaims.length })}
        />
      )}

      {approvedClaims.length > 0 && (
        <ContextualGuidance
          type="success"
          title={t("claims_approved_title")}
          message={t("claims_approved_message", { count: approvedClaims.length })}
          action={{ label: t("claim_go_to_payments"), onClick: () => {} }}
        />
      )}

      {rejectedClaims.length > 0 && (
        <ContextualGuidance
          type="warning"
          title={t("claims_rejected_title")}
          message={t("claims_rejected_message", { count: rejectedClaims.length })}
        />
      )}

      <div className="flex gap-1.5 flex-wrap">
        {(["All", "Pending", "Approved", "Rejected"] as Filter[]).map((item) => (
          <Button key={item} size="sm" variant={filter === item ? "default" : "outline"} onClick={() => setFilter(item)}>
            {t(`filter_${item.toLowerCase()}`)}
          </Button>
        ))}
      </div>

      <div className="soft-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/30 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="text-left px-4 py-3">{t("claim_table_claim")}</th>
              <th className="text-left px-4 py-3">{t("claim_table_bill")}</th>
              <th className="px-4 py-3">{t("claim_table_status")}</th>
              <th className="px-4 py-3">{t("claim_table_approved")}</th>
              <th className="px-4 py-3">{t("claim_table_submitted")}</th>
              <th className="px-4 py-3">{t("claim_table_response")}</th>
              <th className="px-4 py-3">{t("claim_table_actions")}</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((claim) => {
              const bill = bills.find((b) => b.id === claim.billId);
              const amounts = bill ? computeBillClaimAmounts(bill, claim) : undefined;
              const busy = !!processing[claim.id] || claim.status === "submitted" || claim.status === "pending";

              return (
                <tr key={claim.id} className="border-b last:border-0 hover:bg-muted/20">
                  <td className="px-4 py-3 font-mono text-xs">{claim.id.slice(0, 8)}</td>
                  <td className="px-4 py-3 font-mono text-xs">{claim.billId.slice(0, 8)}</td>
                  <td className="px-4 py-3">
                    <ClaimStatusBadge claim={claim} approvedAmount={amounts?.finalApprovedAmount || 0} showMessage />
                  </td>
                  <td className="px-4 py-3 text-center font-medium">EUR {(claim.approvedAmount || 0).toFixed(2)}</td>
                  <td className="px-4 py-3 text-center text-muted-foreground text-xs">{dateOrDash(claim.submittedAt)}</td>
                  <td className="px-4 py-3 text-center text-muted-foreground text-xs">{dateOrDash(claim.responseAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-center gap-1.5 flex-wrap">
                      <Button size="sm" variant="outline" onClick={() => setSelectedId(claim.id)} title={t("button_view_bill_details")}>
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                      {claim.status === "draft" && (
                        <Button
                          size="sm"
                          className="bg-primary hover:bg-primary/90"
                          onClick={() => runClaim(claim, true)}
                          disabled={busy}
                          title={t("button_submit_to_cns")}
                        >
                          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                        </Button>
                      )}
                      {claim.status === "rejected" && (
                        <Button
                          size="sm"
                          className="bg-warning hover:bg-warning/90 text-warning-foreground"
                          onClick={() => runClaim(claim, true)}
                          disabled={busy}
                          title={t("button_resubmit_after_corrections")}
                        >
                          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                        </Button>
                      )}
                      {(claim.status === "submitted" || claim.status === "pending") && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => runClaim(claim)}
                          disabled={busy}
                          title={t("button_check_cns_status")}
                        >
                          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {visible.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-muted-foreground">
                  {claims.length === 0 ? t("claim_no_created") : t("claim_no_match_filter")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {claims.length > 0 && approvedClaims.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          <Link to="/payments" className="flex-1 min-w-[200px]">
            <Button variant="default" className="w-full">
              <CheckCircle2 className="h-4 w-4 mr-2" />
              {t("claim_proceed_collect_payments")}
            </Button>
          </Link>
        </div>
      )}

      <Dialog open={!!selectedId} onOpenChange={(open) => !open && setSelectedId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("bill_details_title")}</DialogTitle>
            <DialogDescription>{selected?.billId || t("no_bill_selected")}</DialogDescription>
          </DialogHeader>
          {!selectedBill || !selectedAmounts ? (
            <div className="text-sm text-muted-foreground">{t("bill_not_found")}</div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <Info label={t("label_bill_id")} value={selectedBill.id} mono />
                <Info label={t("label_claim_id")} value={selected?.id || ""} mono />
                <Info label={t("label_total")} value={`EUR ${selectedBill.total.toFixed(2)}`} />
                <Info label={t("label_expected_cns")} value={`EUR ${selectedAmounts.expectedCoverage.toFixed(2)}`} />
                <Info label={t("label_approved")} value={`EUR ${selectedAmounts.finalApprovedAmount.toFixed(2)}`} />
                <Info label={t("label_patient_due")} value={`EUR ${selectedAmounts.patientDue.toFixed(2)}`} />
              </div>
              <div className="border rounded-lg divide-y text-sm">
                {selectedBill.items.map((item, index) => (
                  <div key={index} className="flex justify-between px-3 py-2">
                    <span className="text-muted-foreground">{item.label}</span>
                    <span>EUR {item.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function dateOrDash(value?: string) {
  return value ? format(new Date(value), "dd MMM yyyy HH:mm") : "-";
}

function Info({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="rounded-lg bg-muted/30 p-3">
      <div className="text-[11px] text-muted-foreground uppercase tracking-wider">{label}</div>
      <div className={`mt-1 font-medium ${mono ? "font-mono text-xs" : ""}`}>{value}</div>
    </div>
  );
}
