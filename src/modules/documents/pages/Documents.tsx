import { computeBillClaimAmounts, useClinic } from "@/store/clinicStore";
import { Button } from "@/components/ui/button";
import { ClaimStatusBadge } from "@/components/ClaimStatusBadge";
import { FileText, Receipt, Download } from "lucide-react";
import jsPDF from "jspdf";
import { toast } from "sonner";

export default function Documents() {
  const { consultations, patients, bills, claims } = useClinic();

  const prescriptionPdf = (cid: string) => {
    const c = consultations.find((x) => x.id === cid)!;
    const p = patients.find((x) => x.id === c.patientId)!;
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold"); doc.setFontSize(18);
    doc.text("Luxe Health - Prescription", 14, 18);
    doc.setFont("helvetica", "normal"); doc.setFontSize(10);
    doc.text(`Patient: ${p.name}   MR: ${p.mrNumber}`, 14, 28);
    doc.text(`Doctor: ${c.doctor}   Date: ${new Date(c.createdAt).toLocaleString()}`, 14, 34);
    doc.line(14, 38, 196, 38);
    doc.setFont("helvetica", "bold"); doc.text("Diagnosis", 14, 46);
    doc.setFont("helvetica", "normal"); doc.text(c.diagnosis || "-", 40, 46);
    doc.setFont("helvetica", "bold"); doc.text("Medicines", 14, 56);
    let y = 64;
    c.medicines.forEach((m, i) => {
      doc.setFont("helvetica", "normal");
      doc.text(`${i + 1}. ${m.medicine} - ${m.dose} / ${m.frequency} / ${m.duration}`, 18, y);
      y += 6;
    });
    y += 4; doc.setFont("helvetica", "bold"); doc.text("Advice", 14, y); y += 6;
    doc.setFont("helvetica", "normal"); doc.text(c.advice || "-", 18, y); y += 8;
    doc.setFont("helvetica", "bold"); doc.text("Follow-up", 14, y); y += 6;
    doc.setFont("helvetica", "normal"); doc.text(c.followUp || "-", 18, y);
    if (c.signed) { doc.setTextColor(46, 125, 80); doc.text(`Digitally signed - ${c.sonsJson?.signature}`, 14, 280); }
    doc.save(`prescription-${p.mrNumber}.pdf`);
    toast.success("Prescription downloaded");
  };

  const billPdf = (bid: string) => {
    const b = bills.find((x) => x.id === bid)!;
    const p = patients.find((x) => x.id === b.patientId)!;
    const claim = claims.find((x) => x.billId === b.id);
    const amounts = computeBillClaimAmounts(b, claim);
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold"); doc.setFontSize(18);
    doc.text("Luxe Health - Invoice", 14, 18);
    doc.setFont("helvetica", "normal"); doc.setFontSize(10);
    doc.text(`Patient: ${p.name}   MR: ${p.mrNumber}`, 14, 28);
    doc.text(`Date: ${new Date(b.createdAt).toLocaleString()}`, 14, 34);
    doc.line(14, 38, 196, 38);
    let y = 48;
    b.items.forEach((i) => {
      doc.text(i.label, 18, y);
      doc.text(`EUR ${i.amount.toFixed(2)}`, 180, y, { align: "right" });
      y += 7;
    });
    doc.line(14, y, 196, y); y += 8;
    doc.setFont("helvetica", "bold");
    doc.text("Total", 18, y); doc.text(`EUR ${b.total.toFixed(2)}`, 180, y, { align: "right" }); y += 7;
    doc.setFont("helvetica", "normal");
    doc.text("Expected CNS coverage", 18, y); doc.text(`EUR ${amounts.expectedCoverage.toFixed(2)}`, 180, y, { align: "right" }); y += 7;
    doc.text("Final CNS approval", 18, y); doc.text(`EUR ${amounts.finalApprovedAmount.toFixed(2)}`, 180, y, { align: "right" }); y += 7;
    doc.setFont("helvetica", "bold");
    doc.text("Patient pays", 18, y); doc.text(`EUR ${amounts.patientDue.toFixed(2)}`, 180, y, { align: "right" });
    doc.save(`invoice-${p.mrNumber}.pdf`);
    toast.success("Invoice downloaded");
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Documents</h1>
        <p className="text-sm text-muted-foreground mt-1">Prescriptions and invoices / download or share</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="soft-card p-5">
          <h3 className="font-semibold mb-3 flex items-center gap-2"><FileText className="h-4 w-4 text-primary" />Prescriptions</h3>
          <div className="space-y-2">
            {consultations.map((c) => {
              const p = patients.find((x) => x.id === c.patientId);
              return (
                <div key={c.id} className="flex items-center justify-between p-2.5 rounded-lg border">
                  <div className="text-sm"><div className="font-medium">{p?.name}</div><div className="text-xs text-muted-foreground">{c.diagnosis}</div></div>
                  <Button size="sm" variant="outline" onClick={() => prescriptionPdf(c.id)}><Download className="h-3.5 w-3.5 mr-1.5" />PDF</Button>
                </div>
              );
            })}
            {consultations.length === 0 && <div className="text-sm text-muted-foreground">No consultations yet.</div>}
          </div>
        </div>

        <div className="soft-card p-5">
          <h3 className="font-semibold mb-3 flex items-center gap-2"><Receipt className="h-4 w-4 text-primary" />Invoices</h3>
          <div className="space-y-2">
            {bills.map((b) => {
              const p = patients.find((x) => x.id === b.patientId);
              const claim = claims.find((x) => x.billId === b.id);
              const amounts = computeBillClaimAmounts(b, claim);
              return (
                <div key={b.id} className="flex items-center justify-between p-2.5 rounded-lg border">
                  <div className="text-sm">
                    <div className="font-medium">{p?.name}</div>
                    <div className="text-xs text-muted-foreground">EUR {amounts.patientDue.toFixed(2)} / {b.status}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <ClaimStatusBadge claim={claim} approvedAmount={amounts.finalApprovedAmount} />
                    <Button size="sm" variant="outline" onClick={() => billPdf(b.id)}><Download className="h-3.5 w-3.5 mr-1.5" />PDF</Button>
                  </div>
                </div>
              );
            })}
            {bills.length === 0 && <div className="text-sm text-muted-foreground">No invoices yet.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
