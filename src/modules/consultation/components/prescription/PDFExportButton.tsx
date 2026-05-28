import jsPDF from "jspdf";
import { Button } from "@/components/ui/button";
import { Download, Printer } from "lucide-react";
import { PrescriptionDraft, prescriptionTypeOptions } from "@/lib/prescription";

interface PDFExportButtonProps {
  draft: PrescriptionDraft;
}

const margin = 12;
const pageWidth = 210;
const contentWidth = pageWidth - margin * 2;

const drawSectionTitle = (doc: jsPDF, title: string, y: number) => {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(title, margin, y);
  doc.setDrawColor(0);
  doc.setLineWidth(0.3);
  doc.line(margin, y + 1.8, margin + contentWidth, y + 1.8);
  doc.setFont("helvetica", "normal");
};

const drawCheckboxLabel = (doc: jsPDF, x: number, y: number, label: string, checked = false) => {
  doc.setLineWidth(0.3);
  doc.rect(x, y - 3.5, 4, 4);
  if (checked) {
    doc.setFontSize(10);
    doc.text("✓", x + 1.3, y - 0.5);
  }
  doc.setFontSize(8.5);
  doc.text(label, x + 6, y);
};

export function PDFExportButton({ draft }: PDFExportButtonProps) {
  const selectedType = prescriptionTypeOptions.find((item) => item.value === draft.details.prescriptionType)?.label || draft.details.customType || "Medical Prescription";

  const exportPdf = () => {
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    let y = margin;

    doc.setDrawColor(0);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("Luxe Health", margin, y + 4);
    doc.setFontSize(8);
    doc.text("Professional medical prescription form", margin, y + 9);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(draft.clinic.name, margin, y + 15);
    doc.text(draft.clinic.specialty || "", margin, y + 20);
    doc.text(`${draft.clinic.address || ""}`, margin, y + 25);
    doc.text(`${draft.clinic.postalCode || ""} ${draft.clinic.city || ""}`.trim(), margin, y + 30);

    const contactLine = [draft.clinic.phone, draft.clinic.fax, draft.clinic.email, draft.clinic.website]
      .filter(Boolean)
      .join(" | ");
    doc.setFontSize(7.5);
    doc.text(contactLine, margin, y + 35, { maxWidth: contentWidth * 0.65 });

    const doctorBoxX = margin + contentWidth - 74;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text("Doctor professional code", doctorBoxX, y + 4);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(draft.doctor.professionalCode || "—", doctorBoxX, y + 9);
    doc.text(draft.doctor.fullName, doctorBoxX, y + 14, { maxWidth: 74 });
    doc.text(draft.doctor.specialty || "", doctorBoxX, y + 18, { maxWidth: 74 });
    doc.text(`License: ${draft.doctor.licenseNumber || "—"}`, doctorBoxX, y + 23, { maxWidth: 74 });
    doc.rect(doctorBoxX - 1, y - 1, 76, 28);

    y += 40;
    drawSectionTitle(doc, "Patient information", y);
    y += 6;

    const patientRows = [
      ["CNS / National ID", draft.patient.cnsNumber || "—"],
      ["Patient name", `${draft.patient.firstName} ${draft.patient.lastName}`.trim() || "—"],
      ["Date of birth", draft.patient.dateOfBirth || "—"],
      ["Gender", draft.patient.gender || "—"],
      ["Address", draft.patient.address || "—"],
      ["City", `${draft.patient.postalCode || ""} ${draft.patient.city || ""}`.trim() || "—"],
      ["Insurance number", draft.patient.insuranceNumber || "—"],
      ["Accident number", "—"],
      ["Accident date", "—"],
    ];

    patientRows.forEach(([label, value]) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.text(`${label}:`, margin, y);
      doc.setFont("helvetica", "normal");
      doc.text(value, margin + 58, y);
      y += 5.5;
    });

    y += 4;
    drawSectionTitle(doc, `MEDICAL PRESCRIPTION: ${selectedType}`, y);
    y += 9;

    const columnWidth = (contentWidth - 8) / 2;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("Prescription #", margin, y);
    doc.text("Issue date", margin + columnWidth + 8, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.text(draft.details.prescriptionNumber || "—", margin, y);
    doc.text(draft.details.issueDate || "—", margin + columnWidth + 8, y);
    y += 6;
    doc.setFont("helvetica", "bold");
    doc.text("Expires", margin, y);
    doc.text("Place", margin + columnWidth + 8, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.text(draft.details.expirationDate || "—", margin, y);
    doc.text(draft.details.placeOfIssue || "—", margin + columnWidth + 8, y);
    y += 12;

    // Chief Complaint & Diagnosis
    drawSectionTitle(doc, "Chief Complaint", y);
    y += 7;
    doc.setFontSize(9);
    doc.text(draft.medical.chiefComplaint || "—", margin, y, { maxWidth: contentWidth });
    y += 12;

    drawSectionTitle(doc, "Diagnosis", y);
    y += 7;
    doc.setFontSize(9);
    doc.text(`${draft.medical.diagnosis || "—"} ${draft.medical.icdCode ? `(${draft.medical.icdCode})` : ""}`.trim(), margin, y, { maxWidth: contentWidth });
    y += 12;

    // Prescribed Medicines table
    drawSectionTitle(doc, "Prescribed Medicines", y);
    y += 8;
    doc.setFontSize(9);
    const meds = draft.medical.prescribedMedicines || [];
    const colWidths = [70, 30, 30, 30, contentWidth - 170];
    let x = margin;
    ["Medicine", "Dosage", "Frequency", "Duration", "Instructions"].forEach((h, i) => {
      doc.setFont("helvetica", "bold");
      doc.text(h, x + 1, y);
      x += colWidths[i];
    });
    y += 6;
    doc.setFont("helvetica", "normal");
    meds.forEach((m) => {
      x = margin;
      doc.text(m.name || "—", x + 1, y, { maxWidth: colWidths[0] - 2 });
      x += colWidths[0];
      doc.text(m.dosage || "—", x + 1, y);
      x += colWidths[1];
      doc.text(m.frequency || "—", x + 1, y);
      x += colWidths[2];
      doc.text(m.duration || "—", x + 1, y);
      x += colWidths[3];
      doc.text(m.instructions || "—", x + 1, y, { maxWidth: colWidths[4] - 2 });
      y += 6;
      if (y > 250) {
        doc.addPage();
        y = margin + 10;
      }
    });
    if (!meds.length) {
      doc.text("No medicines prescribed.", margin, y);
      y += 8;
    }

    // Tests requested
    drawSectionTitle(doc, "Medical Tests Requested", y);
    y += 7;
    const tests = draft.medical.testsRequested || {} as any;
    const testsList = [
      ["Blood Test", !!tests.blood],
      ["Urine Test", !!tests.urine],
      ["X-Ray", !!tests.xray],
      ["MRI", !!tests.mri],
      ["CT Scan", !!tests.ct],
      ["ECG", !!tests.ecg],
      ["Ultrasound", !!tests.ultrasound],
      ["Other", !!tests.other],
    ];
    let tx = margin;
    let ty = y;
    testsList.forEach(([label, checked], index) => {
      drawCheckboxLabel(doc, tx, ty + 3, label as string, checked as boolean);
      ty += 6;
      if ((index + 1) % 2 === 0) {
        tx = margin;
        ty += 2;
      } else {
        tx += 98;
      }
    });
    y = ty + 8;

    // Treatment Advice & Follow-up
    drawSectionTitle(doc, "Treatment Advice", y);
    y += 7;
    doc.text(draft.medical.treatmentAdvice || "—", margin, y, { maxWidth: contentWidth });
    y += 14;

    drawSectionTitle(doc, "Follow-up Instructions", y);
    y += 7;
    doc.setFont("helvetica", "normal");
    doc.text(`Review After: ${draft.followUp?.reviewAfter || "—"}`, margin, y);
    y += 6;
    doc.text(`Next Appointment: ${draft.followUp?.nextAppointmentDate || "—"}`, margin, y);
    y += 6;
    doc.text(`Emergency: ${draft.followUp?.emergencyInstructions || "—"}`, margin, y, { maxWidth: contentWidth });
    y += 12;

    drawSectionTitle(doc, "Doctor Notes", y);
    y += 7;
    doc.text(draft.medical.doctorNotes || draft.medical.clinicalNotes || "—", margin, y, { maxWidth: contentWidth });
    y += 18;
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text("Doctor signature", margin, y);
    doc.text("Clinic stamp", margin + 80, y);
    doc.text("Provider signature", margin + 150, y);
    y += 4;
    doc.setLineWidth(0.3);
    doc.rect(margin, y, 60, 18);
    doc.rect(margin + 80, y, 60, 18);
    doc.rect(margin + 150, y, 50, 18);

    y += 24;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.text(
      "Personal data protection laws and GDPR regulations apply. For exercising your rights (information, correction, deletion), please contact your healthcare provider directly.",
      margin,
      y,
      { maxWidth: contentWidth }
    );

    doc.save(`prescription-${draft.details.prescriptionNumber || "draft"}.pdf`);
  };

  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="secondary" onClick={exportPdf}>
        <Download className="mr-2 h-4 w-4" /> Télécharger PDF
      </Button>
      <Button variant="outline" onClick={() => window.print()}>
        <Printer className="mr-2 h-4 w-4" /> Imprimer
      </Button>
    </div>
  );
}
