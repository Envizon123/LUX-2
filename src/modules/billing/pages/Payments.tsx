import { useEffect, useState } from "react";
import { computeBillClaimAmounts, useClinic } from "@/store/clinicStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Bill, Claim, PaymentMethod } from "@/lib/types";
import { ClaimStatusBadge } from "@/components/ClaimStatusBadge";
import { WorkflowSteps } from "@/components/WorkflowSteps";
import { ContextualGuidance } from "@/components/ContextualGuidance";
import { Banknote, CreditCard, Smartphone, Receipt, CheckCircle2 } from "lucide-react";
import { useTranslation } from "react-i18next";

const paymentMethodLabelKey: Record<PaymentMethod, string> = {
  Cash: "payment_method_cash",
  Card: "payment_method_card",
  "Bank Transfer (SEPA)": "payment_method_bank_transfer",
  "Apple Pay": "payment_method_apple_pay",
  "Google Pay": "payment_method_google_pay",
};

export default function Payments() {
  const { t } = useTranslation();
  const { bills, claims, patients, recordPayment } = useClinic();

  const paidBills = bills.filter((b) => b.status === "Paid");
  const partialBills = bills.filter((b) => b.status === "Partial");
  const pendingBills = bills.filter((b) => b.status === "Pending");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t("payments_title")}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t("payments_description")}</p>
      </div>

      {bills.length > 0 && (
        <WorkflowSteps
          steps={[
            { label: t("payments_workflow_consultation"), key: "consult", completed: true, active: false },
            { label: t("payments_workflow_billing"), key: "bill", completed: true, active: false },
            { label: t("payments_workflow_claims"), key: "claim", completed: true, active: false },
            { label: t("payments_workflow_payment"), key: "payment", completed: paidBills.length > 0, active: true },
          ]}
        />
      )}

      {pendingBills.length > 0 && (
        <ContextualGuidance
          type="warning"
          title={t("payments_pending_title")}
          message={t("payments_pending_message", { count: pendingBills.length })}
        />
      )}

      {partialBills.length > 0 && (
        <ContextualGuidance
          type="hint"
          title={t("payments_outstanding_title")}
          message={t("payments_outstanding_message", { count: partialBills.length })}
        />
      )}

      {paidBills.length > 0 && (
        <ContextualGuidance
          type="success"
          title={t("payments_collected_title")}
          message={t("payments_collected_message", { count: paidBills.length })}
        />
      )}

      <div className="soft-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/30 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="text-left px-4 py-3">{t("payments_table_patient")}</th>
              <th className="px-4 py-3">{t("payments_table_total")}</th>
              <th className="px-4 py-3">{t("payments_table_approved")}</th>
              <th className="px-4 py-3">{t("payments_table_patient_owes")}</th>
              <th className="px-4 py-3">{t("payments_table_claim")}</th>
              <th className="px-4 py-3">{t("payments_table_paid")}</th>
              <th className="px-4 py-3">{t("payments_table_status")}</th>
              <th className="px-4 py-3">{t("payments_table_record_payment")}</th>
            </tr>
          </thead>
          <tbody>
            {bills.map((b) => {
              const p = patients.find((x) => x.id === b.patientId);
              const claim = claims.find((c) => c.billId === b.id);

              return (
                <PayRow
                  key={b.id}
                  bill={b}
                  claim={claim}
                  patientName={p?.name || ""}
                  onPay={(amt, method) => {
                    recordPayment(b.id, amt, method);
                    toast.success(
                      t("toast_payment_recorded", { amount: amt.toFixed(2), method: t(paymentMethodLabelKey[method]) }),
                      { description: t("toast_patient_receipt_generated") },
                    );
                  }}
                />
              );
            })}
            {bills.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-sm text-muted-foreground">{t("payments_no_bills")}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PayRow({
  bill,
  claim,
  patientName,
  onPay,
}: {
  bill: Bill;
  claim?: Claim;
  patientName: string;
  onPay: (amount: number, method: PaymentMethod) => void;
}) {
  const { t } = useTranslation();
  const amounts = computeBillClaimAmounts(bill, claim);
  const remaining = Math.max(amounts.patientDue - bill.paid, 0);
  const [amt, setAmt] = useState(remaining.toFixed(2));
  const [method, setMethod] = useState<PaymentMethod>("Card");
  const isFullyPaid = bill.status === "Paid";

  useEffect(() => {
    setAmt(remaining.toFixed(2));
  }, [remaining]);

  const getPaymentStatus = () => {
    if (isFullyPaid) return t("payment_status_paid");
    if (remaining <= 0) return t("payment_status_balance_due");
    return `EUR ${remaining.toFixed(2)} ${t("payment_status_pending")}`;
  };

  return (
    <tr className="border-b last:border-0">
      <td className="px-4 py-3 font-medium">{patientName}</td>
      <td className="px-4 py-3">EUR {bill.total.toFixed(2)}</td>
      <td className="px-4 py-3">EUR {amounts.finalApprovedAmount.toFixed(2)}</td>
      <td className="px-4 py-3">
        <div className="font-medium text-primary">EUR {amounts.patientDue.toFixed(2)}</div>
      </td>
      <td className="px-4 py-3"><ClaimStatusBadge claim={claim} approvedAmount={amounts.finalApprovedAmount} showMessage /></td>
      <td className="px-4 py-3 font-medium">EUR {bill.paid.toFixed(2)}</td>
      <td className="px-4 py-3">
        <span
          className={`pill ${
            bill.status === "Paid"
              ? "bg-success/10 text-success"
              : bill.status === "Partial"
              ? "bg-warning/10 text-warning"
              : "bg-muted text-muted-foreground"
          }`}
        >
          {bill.status}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex gap-1.5 items-center text-xs">
          <Input
            className="h-8 w-20"
            value={amt}
            onChange={(e) => setAmt(e.target.value)}
            placeholder={t("payment_placeholder")}
            disabled={isFullyPaid}
          />
          <Select value={method} onValueChange={(v) => setMethod(v as PaymentMethod)} disabled={isFullyPaid}>
            <SelectTrigger className="h-8 w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Cash">
                <div className="flex items-center gap-1">
                  <Banknote className="h-3 w-3" /> {t("payment_method_cash")}
                </div>
              </SelectItem>
              <SelectItem value="Card">
                <div className="flex items-center gap-1">
                  <CreditCard className="h-3 w-3" /> {t("payment_method_card")}
                </div>
              </SelectItem>
              <SelectItem value="Bank Transfer (SEPA)">
                <div className="flex items-center gap-1">
                  <Receipt className="h-3 w-3" /> {t("payment_method_bank_transfer")}
                </div>
              </SelectItem>
              <SelectItem value="Apple Pay">
                <div className="flex items-center gap-1">
                  <Smartphone className="h-3 w-3" /> {t("payment_method_apple_pay")}
                </div>
              </SelectItem>
              <SelectItem value="Google Pay">
                <div className="flex items-center gap-1">
                  <Smartphone className="h-3 w-3" /> {t("payment_method_google_pay")}
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
          <Button
            size="sm"
            onClick={() => onPay(parseFloat(amt) || 0, method)}
            disabled={isFullyPaid || remaining <= 0}
            title={isFullyPaid ? t("button_payment_complete") : remaining <= 0 ? t("button_waiting_for_claim_approval") : t("button_collect_payment")}
            className={remaining > 0 && !isFullyPaid ? "bg-primary hover:bg-primary/90" : ""}
          >
            {isFullyPaid ? t("payment_status_paid") : t("button_collect_payment")}
          </Button>
        </div>
      </td>
    </tr>
  );
}
