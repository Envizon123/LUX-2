import { computeBillClaimAmounts, useClinic } from "@/store/clinicStore";
import { ClaimStatusBadge } from "@/components/ClaimStatusBadge";
import { WorkflowSteps } from "@/components/WorkflowSteps";
import { ContextualGuidance } from "@/components/ContextualGuidance";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Send, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function Billing() {
  const { t } = useTranslation();
  const { bills, claims, patients, consultations, createClaim } = useClinic();

  const hasPendingBills = bills.some((b) => !claims.find((c) => c.billId === b.id));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t("billing_title")}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t("billing_description")}</p>
      </div>

      {bills.length > 0 && (
        <WorkflowSteps
          steps={[
            { label: t("billing_workflow_consultation"), key: "consult", completed: true, active: false },
            { label: t("billing_workflow_billing"), key: "bill", completed: true, active: true },
            { label: t("billing_workflow_claims"), key: "claim", completed: false, active: false },
            { label: t("billing_workflow_payment"), key: "payment", completed: false, active: false },
          ]}
        />
      )}

      {hasPendingBills && (
        <ContextualGuidance
          type="hint"
          title={t("billing_action_needed_title")}
          message={t("billing_action_needed_message")}
          action={{ label: t("billing_go_to_claims"), onClick: () => {} }}
        />
      )}

      <div className="grid lg:grid-cols-2 gap-3">
        {bills.map((b) => {
          const p = patients.find((x) => x.id === b.patientId);
          const c = consultations.find((x) => x.id === b.consultationId);
          const claim = claims.find((x) => x.billId === b.id);
          const amounts = computeBillClaimAmounts(b, claim);

          return (
            <div key={b.id} className="soft-card p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold">{p?.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {p?.mrNumber} / {c?.diagnosis}
                    {c?.diagnosisTerm?.code ? ` · ${c.diagnosisTerm.code}` : ""}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <span className={`pill ${b.status === "Paid" ? "bg-success/10 text-success" : b.status === "Partial" ? "bg-warning/10 text-warning" : "bg-muted text-muted-foreground"}`}>{b.status}</span>
                  <ClaimStatusBadge claim={claim} approvedAmount={amounts.finalApprovedAmount} />
                </div>
              </div>

              <div className="divide-y border rounded-lg text-sm">
                {b.items.map((i, k) => (
                  <div key={k} className="flex justify-between px-3 py-2"><span className="text-muted-foreground">{i.label}</span><span>EUR {i.amount.toFixed(2)}</span></div>
                ))}
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                <Cell label={t("billing_total")} value={`EUR ${b.total.toFixed(2)}`} />
                <Cell label={t("billing_expected_cns")} value={`EUR ${amounts.expectedCoverage.toFixed(2)}`} tone="success" />
                <Cell label={t("billing_approved")} value={`EUR ${amounts.finalApprovedAmount.toFixed(2)}`} tone="success" />
                <Cell label={t("billing_patient_due")} value={`EUR ${amounts.patientDue.toFixed(2)}`} tone="primary" />
              </div>

              <div className="text-xs text-muted-foreground space-y-1">
                <div>{t("billing_issued", { date: format(new Date(b.createdAt), "dd MMM yyyy / HH:mm"), paid: b.paid.toFixed(2) })}</div>
                <div className="text-[11px]">{amounts.claimMessage}</div>
              </div>

              <div className="border-t pt-3 space-y-2">
                {!claim ? (
                  <Button
                    onClick={() => createClaim(b.id)}
                    className="w-full bg-primary hover:bg-primary/90 text-xs"
                    size="sm"
                  >
                    <Send className="h-3.5 w-3.5 mr-1.5" />
                    {t("button_create_submit_claim")}
                  </Button>
                ) : (
                  <Link to="/claims" className="block">
                    <Button variant="outline" className="w-full text-xs" size="sm">
                      <FileText className="h-3.5 w-3.5 mr-1.5" />
                      {t("button_view_claim_status")}
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          );
        })}
        {bills.length === 0 && (
          <div className="soft-card p-10 text-center text-sm text-muted-foreground lg:col-span-2 space-y-3">
            <div>{t("billing_no_bills")}</div>
            <Link to="/consultation">
              <Button variant="outline" size="sm">{t("button_go_to_consultation")}</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function Cell({ label, value, tone = "" }: { label: string; value: string; tone?: string }) {
  const tones: Record<string, string> = { success: "text-success", primary: "text-primary", "": "" };
  return (
    <div className="rounded-lg bg-muted/30 p-3">
      <div className="text-[11px] text-muted-foreground uppercase tracking-wider">{label}</div>
      <div className={`text-base font-semibold ${tones[tone]}`}>{value}</div>
    </div>
  );
}
