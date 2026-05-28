import { computeBillClaimAmounts, useClinic } from "@/store/clinicStore";
import { Button } from "@/components/ui/button";
import { MessageSquare, Send } from "lucide-react";
import { toast } from "sonner";

export default function Notifications() {
  const { consultations, patients, bills, claims, markWhatsapp } = useClinic();
  const eligible = consultations.filter((c) => c.signed);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">WhatsApp Notifications</h1>
        <p className="text-sm text-muted-foreground mt-1">Mocked Twilio dispatch triggered after billing</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-3">
        {eligible.map((c) => {
          const p = patients.find((x) => x.id === c.patientId);
          const b = bills.find((x) => x.consultationId === c.id);
          const claim = b ? claims.find((x) => x.billId === b.id) : undefined;
          const patientDue = b ? computeBillClaimAmounts(b, claim).patientDue : 0;
          const meds = c.medicines.map((m) => m.medicine).join(", ") || "-";
          const msg = `Hello ${p?.name},\nYour consultation is completed.\nPrescription: ${meds}\nBill: EUR ${patientDue.toFixed(2)}`;

          return (
            <div key={c.id} className="soft-card p-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold flex items-center gap-2"><MessageSquare className="h-4 w-4 text-success" />{p?.name}</div>
                  <div className="text-xs text-muted-foreground">{p?.mobile}</div>
                </div>
                {c.whatsappSent && <span className="pill bg-success/10 text-success">Sent</span>}
              </div>
              <pre className="mt-3 text-xs bg-muted/40 rounded-lg p-3 whitespace-pre-wrap">{msg}</pre>
              <Button
                size="sm"
                className="mt-3"
                disabled={!!c.whatsappSent || !b}
                onClick={() => { markWhatsapp(c.id); toast.success(`WhatsApp sent to ${p?.mobile}`); }}
              >
                <Send className="h-4 w-4 mr-2" />Send WhatsApp
              </Button>
            </div>
          );
        })}
        {eligible.length === 0 && <div className="soft-card p-10 text-center text-sm text-muted-foreground lg:col-span-2">Nothing to notify yet.</div>}
      </div>
    </div>
  );
}
