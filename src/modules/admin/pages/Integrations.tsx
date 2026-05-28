import { useClinic } from "@/store/clinicStore";
import { Button } from "@/components/ui/button";
import { Send, Cloud, CheckCircle2, ShieldAlert, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { DspBadge } from "@/components/DspBadge";
import { ClaimStatusBadge } from "@/components/ClaimStatusBadge";
import { Link } from "react-router-dom";
import { useState } from "react";
import { Consultation } from "@/lib/types";

export default function Integrations() {
  const {
    consultations, patients, bills, claims,
    markDsp, generateBill, createClaim, submitClaim, processClaim,
  } = useClinic();
  const [processing, setProcessing] = useState<Record<string, boolean>>({});
  const eligible = consultations.filter((c) => c.signed);

  const sendDsp = async (id: string, patientConnected: boolean) => {
    if (!patientConnected) { toast.error("Patient has not granted DSP consent"); return; }
    await new Promise((r) => setTimeout(r, 600));
    markDsp(id);
    toast.success("Uploaded to DSP (Dossier de Soins Partagé)");
  };
  const sendCns = async (consultation: Consultation) => {
    const bill = bills.find((b) => b.consultationId === consultation.id) || generateBill(consultation.id, consultation.tests.length);
    const claim = useClinic.getState().claims.find((c) => c.billId === bill.id) || createClaim(bill.id);
    if (processing[claim.id] || claim.status === "submitted" || claim.status === "pending" || claim.status === "approved") return;

    setProcessing((s) => ({ ...s, [claim.id]: true }));
    submitClaim(claim.id);
    toast.success("Claim submitted to CNS");
    const processingToast = toast.loading("CNS processing claim...");

    try {
      await processClaim(claim.id);
      const latest = useClinic.getState().claims.find((c) => c.id === claim.id);
      toast.dismiss(processingToast);

      if (latest?.status === "approved") {
        toast.success("CNS approved claim", { description: `Approved amount EUR ${latest.approvedAmount?.toFixed(2) || "0.00"}` });
      } else if (latest?.status === "rejected") {
        toast.error("CNS rejected claim", { description: latest.rejectionReason || "No reason provided" });
      }
    } finally {
      setProcessing((s) => ({ ...s, [claim.id]: false }));
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">National Push — DSP & CNS</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Upload signed consultations to <b>DSP</b> (national EHR) and submit to <b>CNS</b> (insurance).
          DSP requires patient consent — manage it in <Link to="/dsp" className="text-primary underline">DSP / eSanté</Link>.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-3">
        {eligible.map((c) => {
          const p = patients.find((x) => x.id === c.patientId);
          const connected = p?.dspStatus === "connected";
          const bill = bills.find((b) => b.consultationId === c.id);
          const claim = bill ? claims.find((x) => x.billId === bill.id) : undefined;
          const isProcessing = !!claim && processing[claim.id];
          const isCnsBusy = isProcessing || claim?.status === "submitted" || claim?.status === "pending";
          const cnsDisabled = isCnsBusy || claim?.status === "approved";
          return (
            <div key={c.id} className="soft-card p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-semibold truncate">{p?.name}</div>
                  <div className="text-xs text-muted-foreground truncate">{c.diagnosis}</div>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  {p && <DspBadge status={p.dspStatus} />}
                  <div className="flex gap-1.5">
                    {c.sentToDsp && <span className="pill bg-success/10 text-success"><CheckCircle2 className="h-3 w-3" />DSP</span>}
                    {claim && <ClaimStatusBadge claim={claim} approvedAmount={claim.approvedAmount || 0} showMessage />}
                  </div>
                </div>
              </div>

              {!connected && (
                <div className="mt-3 flex items-start gap-2 rounded-md bg-warning/10 text-warning px-3 py-2 text-xs">
                  <ShieldAlert className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                  <div>Patient consent required to upload to DSP. <Link to="/dsp" className="underline font-medium">Manage DSP →</Link></div>
                </div>
              )}

              <div className="mt-4 flex gap-2 flex-wrap">
                <Button size="sm" variant="outline" onClick={() => sendDsp(c.id, !!connected)} disabled={!!c.sentToDsp || !connected}>
                  <Cloud className="h-4 w-4 mr-2" />Upload to DSP
                </Button>
                <Button size="sm" onClick={() => sendCns(c)} disabled={cnsDisabled}>
                  {isCnsBusy ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
                  {isCnsBusy ? "Processing..." : claim?.status === "rejected" ? "Resubmit to CNS" : "Submit to CNS"}
                </Button>
              </div>
            </div>
          );
        })}
        {eligible.length === 0 && <div className="soft-card p-10 text-center text-sm text-muted-foreground lg:col-span-2">Sign a consultation to enable integrations.</div>}
      </div>
    </div>
  );
}
