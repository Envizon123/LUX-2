import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useClinic } from "@/store/clinicStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TerminologyAutocompleteMulti } from "@/components/TerminologyPicker";
import { EHRMultiSelect } from "@/components/EHRMultiSelect";
import { AutoExpandingTextarea } from "@/components/AutoExpandingTextarea";
import { complaints, diagnoses, labTests, TerminologyEntry } from "@/lib/terminology";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DISEASES, DISEASE_LIST } from "@/lib/diseases";
import {
  ArrowLeft, CloudDownload, CloudUpload, Save, Printer, FlaskConical, Pill,
  Send, ShieldCheck, CheckCircle2, Sparkles, MessageSquare, Mail, Loader2, Plus, X,
} from "lucide-react";
import { toast } from "sonner";
import { Prescription as Rx } from "@/lib/types";
import { differenceInYears } from "date-fns";
import jsPDF from "jspdf";
import { DspBadge } from "@/components/DspBadge";
import { treatmentTypeOptions } from "@/lib/prescription";

type FieldKey = "chief" | "diagnosis" | "treatment" | "medicines" | "tests" | "advice";

export default function PrescriptionPage() {
  const { id: appointmentId } = useParams();
  const navigate = useNavigate();
  const {
    appointments, patients, consultations, user,
    createConsultation, updateConsultation, generateSons, signConsultation,
    markDsp, markWhatsapp, generateBill,
  } = useClinic();

  const appt = appointments.find((a) => a.id === appointmentId);
  const patient = patients.find((p) => p.id === appt?.patientId);
  const existing = consultations.find((c) => c.appointmentId === appointmentId);

  const [chief, setChief] = useState("");
  const [chiefComplaints, setChiefComplaints] = useState<TerminologyEntry[]>([]);
  const [diagnosis, setDiagnosis] = useState("");
  const [diagnoses_, setDiagnoses_] = useState<TerminologyEntry[]>([]);
  const [treatment, setTreatment] = useState("");
  const [advice, setAdvice] = useState("");
  const [followUp, setFollowUp] = useState("");
  const [medicines, setMedicines] = useState<Rx[]>([]);
  const [selectedTests, setSelectedTests] = useState<TerminologyEntry[]>([]);
  const tests = useMemo(() => selectedTests.map((item) => item.name), [selectedTests]);
  const [disease, setDisease] = useState("");

  const [uploaded, setUploaded] = useState<Record<FieldKey, boolean>>({
    chief: false, diagnosis: false, treatment: false, medicines: false, tests: false, advice: false,
  });
  const [savedOnce, setSavedOnce] = useState(!!existing);
  const [pullOpen, setPullOpen] = useState(false);
  const [pushOpen, setPushOpen] = useState(false);
  const [pulling, setPulling] = useState(false);
  const [pulledData, setPulledData] = useState<any>(null);
  const [pushing, setPushing] = useState(false);

  useEffect(() => {
    if (existing) {
      setChief(existing.chiefComplaint || "");
      setChiefComplaints(existing.chiefComplaints || (existing.chiefComplaintTerm ? [existing.chiefComplaintTerm] : []));
      setDiagnosis(existing.diagnosis || "");
      setDiagnoses_(existing.diagnoses || (existing.diagnosisTerm ? [existing.diagnosisTerm] : []));
      setTreatment(existing.advice?.split("|TREATMENT|")[0] || "");
      setAdvice(existing.advice?.split("|TREATMENT|")[1] ?? existing.advice ?? "");
      setFollowUp(existing.followUp || "");
      setMedicines(existing.medicines || []);
      setSelectedTests(existing.labTests || (existing.tests || []).map((name) => ({ code: `CUSTOM-${name}`, codingSystem: "LOINC", name })));
      setDisease(existing.disease || "");
      setSavedOnce(true);
    }
  }, [existing?.id]);

  const age = patient?.dob ? differenceInYears(new Date(), new Date(patient.dob)) : "—";
  const locked = !!existing?.signed;
  const dspConnected = patient?.dspStatus === "connected";

  if (!appt || !patient) {
    return (
      <div className="space-y-4">
        <Button asChild variant="ghost"><Link to="/"><ArrowLeft className="h-4 w-4 mr-1" />Back</Link></Button>
        <div className="soft-card p-10 text-center text-sm text-muted-foreground">Appointment not found.</div>
      </div>
    );
  }

  const applyTemplate = (d: string) => {
    setDisease(d);
    const t = DISEASES[d];
    if (t) {
      setMedicines(t.medicines);
      setSelectedTests(t.tests.map((name) => ({ code: `CUSTOM-${name}`, codingSystem: "LOINC", name })));
      setDiagnosis(d);
      toast.success(`Template applied: ${d}`);
    }
  };

  const buildPayload = () => ({
    appointmentId: appt.id,
    patientId: patient.id,
    doctor: user?.name || "Doctor",
    disease,
    chiefComplaint: chief,
    chiefComplaints,
    symptoms: [],
    diagnosis,
    diagnoses: diagnoses_,
    medicines,
    tests,
    labTests: selectedTests,
    advice: `${treatment}|TREATMENT|${advice}`,
    followUp,
  });

  const save = () => {
    const payload = buildPayload();
    if (existing) updateConsultation(existing.id, payload);
    else createConsultation(payload);
    setSavedOnce(true);
    toast.success("Prescription saved");
  };

  const uploadField = (key: FieldKey, label: string) => {
    if (!dspConnected) {
      toast.error("DSP not connected for this patient");
      return;
    }
    setTimeout(() => {
      setUploaded((u) => ({ ...u, [key]: true }));
      toast.success(`${label} uploaded to DSP`);
    }, 350);
  };

  const handlePull = async () => {
    setPullOpen(true);
    setPulling(true);
    setPulledData(null);
    await new Promise((r) => setTimeout(r, 900));
    setPulledData({
      patient: patient.name,
      dspId: patient.dspId || "—",
      visits: [
        { date: "2025-11-12", doctor: "Dr. A. Faber", diagnosis: "Hypertension review", meds: ["Amlodipine 5mg"] },
        { date: "2025-08-04", doctor: "Dr. M. Weber", diagnosis: "Acute pharyngitis", meds: ["Paracetamol 500mg", "Ibuprofen 400mg"] },
        { date: "2025-03-21", doctor: "Dr. M. Weber", diagnosis: "Annual check-up", meds: [] },
      ],
      allergies: ["Penicillin"],
      chronic: ["Hypertension"],
    });
    setPulling(false);
  };

  const confirmPush = async () => {
    setPushing(true);
    save();
    let cons = useClinic.getState().consultations.find((c) => c.appointmentId === appt.id);
    if (cons) {
      if (!cons.sonsJson) generateSons(cons.id);
      if (!cons.signed) signConsultation(cons.id);
      markDsp(cons.id);
      generateBill(cons.id, selectedTests.length);
    }
    await new Promise((r) => setTimeout(r, 700));
    setPushing(false);
    setPushOpen(false);
    toast.success("Uploaded Successfully", { description: "Prescription pushed to DSP and signed." });
  };

  const sendVia = (target: "Lab" | "Pharmacy" | "Patient", channel: "WhatsApp" | "Email") => {
    if (!savedOnce) { toast.error("Save the prescription first"); return; }
    if (target === "Patient" && channel === "WhatsApp") {
      const cons = useClinic.getState().consultations.find((c) => c.appointmentId === appt.id);
      if (cons) markWhatsapp(cons.id);
    }
    toast.success(`Sent to ${target} via ${channel}`);
  };

  const printPdf = () => {
    if (!savedOnce) { toast.error("Save the prescription first"); return; }

    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const margin = 12;
    const width = 210 - margin * 2;
    let y = margin;

    const drawCheckbox = (x: number, yPos: number, label: string, checked: boolean) => {
      doc.setLineWidth(0.4);
      doc.rect(x, yPos - 4, 4, 4);
      if (checked) {
        doc.setFontSize(10);
        doc.text("✓", x + 1, yPos - 0.5);
      }
      doc.setFontSize(9);
      doc.text(label, x + 7, yPos);
    };

    const drawSectionTitle = (title: string, yPos: number) => {
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.text(title, margin + 1, yPos);
      doc.setLineWidth(0.3);
      doc.line(margin, yPos + 1.5, margin + width, yPos + 1.5);
      doc.setFont("helvetica", "normal");
    };

    doc.setDrawColor(0);
    doc.setFillColor(255, 255, 255);
    doc.rect(margin - 1, margin - 1, width + 2, 277, "S");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("Luxe Health", margin, y + 6);
    doc.setFontSize(8);
    doc.text("Cabinet Médical Luxembourg", margin, y + 11);
    doc.setFontSize(9);
    doc.text(`Dr. ${user?.name || "—"}`, margin, y + 16);
    doc.text(`Patient: ${patient.name}`, margin, y + 21);
    doc.text(`Token: ${appt.token}`, margin, y + 26);
    doc.setLineWidth(0.35);
    doc.line(margin, y + 29, margin + width, y + 29);

    const doctorBoxX = margin + width - 70;
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text("Doctor professional code", doctorBoxX, y + 8);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(user?.name || "—", doctorBoxX, y + 14);
    doc.setFont("helvetica", "normal");
    doc.text(`Date: ${new Date().toLocaleDateString()}`, doctorBoxX, y + 19);
    doc.text(`Patient age/gender: ${age} / ${patient.gender || "—"}`, doctorBoxX, y + 24);
    doc.text(`Phone: ${patient.mobile || "—"}`, doctorBoxX, y + 29);
    doc.text(`Location: ${patient.city || "Luxembourg"}`, doctorBoxX, y + 34);

    y += 36;
    drawSectionTitle("Patient information", y);
    y += 6;

    const patientFields = [
      ["CNS / National ID", patient.mrNumber || "—"],
      ["Birth date", patient.dob ? new Date(patient.dob).toLocaleDateString() : "—"],
      ["Gender", patient.gender || "—"],
      ["Insurance no.", patient.dspId || "—"],
      ["Phone", patient.mobile || "—"],
      ["Address", patient.address || "—"],
      ["City", patient.city || "—"],
    ];

    patientFields.forEach(([label, value]) => {
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.text(`${label}:`, margin + 1, y + 4);
      doc.setFont("helvetica", "normal");
      doc.text(`${value}`, margin + 60, y + 4);
      y += 5.5;
    });

    y += 3;
    drawSectionTitle("MEDICAL PRESCRIPTION", y);
    y += 8;

    const leftColumnX = margin;
    const rightColumnX = margin + 100;
    const columnWidth = 90;

    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text("Chief complaint", leftColumnX, y);
    doc.setFont("helvetica", "normal");
    doc.text(chief || "—", leftColumnX, y + 5, { maxWidth: columnWidth });

    doc.setFont("helvetica", "bold");
    doc.text("Diagnosis", rightColumnX, y);
    doc.setFont("helvetica", "normal");
    const diagnosisText = diagnoses_.length > 0
      ? diagnoses_.map((d) => `${d.name} (${d.code})`).join(", ")
      : diagnosis || "—";
    doc.text(diagnosisText, rightColumnX, y + 5, { maxWidth: columnWidth });
    y += 16;

    drawSectionTitle("Treatment and clinical details", y);
    y += 7;

    doc.setFont("helvetica", "bold");
    doc.text("Treatment plan", leftColumnX, y);
    doc.text("Advice", rightColumnX, y);
    doc.setFont("helvetica", "normal");
    doc.text(treatment || "—", leftColumnX, y + 5, { maxWidth: columnWidth });
    doc.text(advice || "—", rightColumnX, y + 5, { maxWidth: columnWidth });
    y += 20;

    doc.setFont("helvetica", "bold");
    doc.text("Medicines", leftColumnX, y);
    doc.setFont("helvetica", "normal");
    if (medicines.length === 0) {
      doc.text("—", leftColumnX, y + 6);
    } else {
      medicines.forEach((m, i) => {
        const medicineText = `${i + 1}. ${m.medicine || ""} ${m.dose || ""} ${m.frequency || ""} ${m.duration || ""}`;
        doc.text(medicineText.trim(), leftColumnX, y + 6 + i * 5, { maxWidth: columnWidth });
      });
    }

    const testsText = selectedTests.length > 0
      ? selectedTests.map((item) => item.code && item.code.startsWith("CUSTOM") ? item.name : `${item.name} (${item.code})`).join(", ")
      : "—";
    doc.setFont("helvetica", "bold");
    doc.text("Tests / Investigations", rightColumnX, y);
    doc.setFont("helvetica", "normal");
    doc.text(testsText, rightColumnX, y + 6, { maxWidth: columnWidth });

    y += 35;
    // Treatment advice & follow-up (General Medicine)
    drawSectionTitle("Treatment Advice", y);
    y += 7;
    doc.setFont("helvetica", "normal");
    doc.text(advice || "—", leftColumnX, y, { maxWidth: columnWidth });
    y += 12;

    drawSectionTitle("Follow-up Instructions", y);
    y += 7;
    doc.setFont("helvetica", "normal");
    doc.text(`Review After: ${followUp || "—"}`, leftColumnX, y);
    y += 6;
    doc.text(`Next Appointment: ${"—"}`, leftColumnX, y);
    y += 6;
    doc.text("Emergency: Seek urgent care for worsening symptoms.", leftColumnX, y, { maxWidth: columnWidth });
    y += 12;
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text("Doctor signature", leftColumnX, y);
    doc.text("Clinic stamp", leftColumnX + 90, y);
    doc.text("Provider signature", leftColumnX + 140, y);
    y += 18;
    doc.setFont("helvetica", "normal");
    doc.rect(leftColumnX, y - 2, 60, 18, "S");
    doc.rect(leftColumnX + 90, y - 2, 60, 18, "S");
    doc.rect(leftColumnX + 140, y - 2, 60, 18, "S");

    y += 26;
    doc.setFontSize(7);
    doc.text("Personal data protection laws and GDPR regulations apply. For exercising your rights (information, correction, deletion), please contact your healthcare provider directly.", margin, y, { maxWidth: width });

    doc.save(`Prescription_${patient.mrNumber || "draft"}_${new Date().toISOString().slice(0, 10)}.pdf`);
    toast.success("Professional prescription PDF generated");
  };

  return (
    <div className="space-y-5 pb-24">
      {/* HEADER */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="sm"><Link to="/"><ArrowLeft className="h-4 w-4 mr-1" />Back</Link></Button>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Prescription</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Token #{appt.token} · {appt.opNumber}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handlePull} disabled={!dspConnected}>
            <CloudDownload className="h-4 w-4 mr-2" />PULL DSP
          </Button>
          <Button onClick={() => setPushOpen(true)} disabled={!dspConnected}>
            <CloudUpload className="h-4 w-4 mr-2" />PUSH DSP
          </Button>
        </div>
      </div>

      {!dspConnected && (
        <div className="soft-card p-3 px-4 flex items-center gap-3 bg-warning/5 border-warning/30">
          <span className="text-xs">DSP is not connected for this patient — PULL/PUSH disabled.</span>
          <Button asChild size="sm" variant="outline" className="ml-auto"><Link to="/dsp">Manage DSP</Link></Button>
        </div>
      )}

      {/* PATIENT CARD */}
      <div className="soft-card p-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-xl bg-primary-soft text-primary flex items-center justify-center font-semibold text-lg">
              {patient.name.split(" ").map((s) => s[0]).join("").slice(0, 2)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <div className="text-lg font-semibold">{patient.name}</div>
                <DspBadge status={patient.dspStatus} />
                {locked && <span className="pill bg-success/10 text-success"><ShieldCheck className="h-3 w-3" />Signed & locked</span>}
              </div>
              <div className="text-xs text-muted-foreground mt-1 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-1">
                <Info k="Age" v={`${age} y`} />
                <Info k="Gender" v={patient.gender} />
                <Info k="Phone" v={patient.mobile} />
                <Info k="MR No." v={patient.mrNumber} />
              </div>
            </div>
          </div>
          <div className="w-64">
            <Label className="text-xs flex items-center gap-1.5"><Sparkles className="h-3 w-3 text-primary" />Disease template</Label>
            <Select value={disease} onValueChange={applyTemplate} disabled={locked}>
              <SelectTrigger className="mt-1.5"><SelectValue placeholder="Auto-fill from template" /></SelectTrigger>
              <SelectContent>{DISEASE_LIST.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* FORM */}
      <div className="grid gap-4">
        <FieldBlock title="Chief complaints" uploaded={uploaded.chief} onUpload={() => uploadField("chief", "Chief complaints")} disabled={locked || !dspConnected}>
          <EHRMultiSelect
            label="Chief complaint (multi-select)"
            description="Select or search from ICD-10 or add custom complaints"
            options={complaints}
            selected={chiefComplaints}
            onChange={setChiefComplaints}
            placeholder="e.g. fever for 3 days, headache"
            searchPlaceholder="Search ICD-10 complaints by name or code..."
            disabled={locked}
            defaultCodingSystem="ICD-10"
            allowCustom={true}
            showCodingSystem={true}
            compact={false}
          />
        </FieldBlock>

        <FieldBlock title="Diagnosis" uploaded={uploaded.diagnosis} onUpload={() => uploadField("diagnosis", "Diagnosis")} disabled={locked || !dspConnected}>
          <EHRMultiSelect
            label="Diagnosis (multi-select)"
            description="Select or search from ICD-10 diagnoses"
            options={diagnoses}
            selected={diagnoses_}
            onChange={setDiagnoses_}
            placeholder="ICD-10 / clinical diagnosis"
            searchPlaceholder="Search ICD-10 diagnoses by name or code..."
            disabled={locked}
            defaultCodingSystem="ICD-10"
            allowCustom={true}
            showCodingSystem={true}
            compact={false}
          />
        </FieldBlock>

        <FieldBlock title="Treatment plan" uploaded={uploaded.treatment} onUpload={() => uploadField("treatment", "Treatment plan")} disabled={locked || !dspConnected}>
          <AutoExpandingTextarea 
            value={treatment} 
            onChange={(e) => setTreatment(e.target.value)} 
            disabled={locked} 
            placeholder="Describe the treatment plan and rationale..." 
            minRows={2}
            maxRows={6}
            className="w-full px-3 py-2 text-sm border rounded-lg"
          />
        </FieldBlock>

        <FieldBlock title="Medicines" uploaded={uploaded.medicines} onUpload={() => uploadField("medicines", "Medicines")} disabled={locked || !dspConnected}>
          <MedTable meds={medicines} onChange={setMedicines} disabled={locked} />
        </FieldBlock>

        <FieldBlock title="Lab tests / Investigations" uploaded={uploaded.tests} onUpload={() => uploadField("tests", "Lab tests")} disabled={locked || !dspConnected}>
          <EHRMultiSelect
            label="Requested lab tests (multi-select)"
            description="Select or search from LOINC coded tests"
            options={labTests}
            selected={selectedTests}
            onChange={setSelectedTests}
            placeholder="Search LOINC lab tests or add custom"
            searchPlaceholder="Search by test name or LOINC code..."
            disabled={locked}
            defaultCodingSystem="LOINC"
            allowCustom={true}
            showCodingSystem={true}
            compact={false}
          />
        </FieldBlock>

        <FieldBlock title="Advice / Notes" uploaded={uploaded.advice} onUpload={() => uploadField("advice", "Advice")} disabled={locked || !dspConnected}>
          <AutoExpandingTextarea 
            value={advice} 
            onChange={(e) => setAdvice(e.target.value)} 
            disabled={locked} 
            placeholder="Lifestyle advice, diet, follow-up..." 
            minRows={2}
            maxRows={6}
            className="w-full px-3 py-2 text-sm border rounded-lg"
          />
          <div className="mt-3">
            <Label className="text-xs">Follow-up</Label>
            <Input className="mt-1.5" value={followUp} onChange={(e) => setFollowUp(e.target.value)} disabled={locked} placeholder="e.g. Review in 7 days" />
          </div>
        </FieldBlock>
      </div>

      {/* BOTTOM ACTION BAR */}
      <div className="fixed bottom-0 left-0 right-0 lg:left-64 border-t bg-card/95 backdrop-blur z-20">
        <div className="px-6 py-3 max-w-[1400px] mx-auto flex items-center gap-2 flex-wrap">
          <SendDropdown label="Send to Lab" icon={FlaskConical} onSend={(c) => sendVia("Lab", c)} disabled={!savedOnce} />
          <SendDropdown label="Send to Pharmacy" icon={Pill} onSend={(c) => sendVia("Pharmacy", c)} disabled={!savedOnce} />
          <SendDropdown label="Send to Patient" icon={Send} onSend={(c) => sendVia("Patient", c)} disabled={!savedOnce} />
          <div className="flex-1" />
          <Button variant="outline" onClick={save} disabled={locked}><Save className="h-4 w-4 mr-2" />Save Prescription</Button>
          <Button onClick={printPdf} disabled={!savedOnce}><Printer className="h-4 w-4 mr-2" />Print Prescription</Button>
        </div>
      </div>

      {/* PULL DSP DIALOG */}
      <Dialog open={pullOpen} onOpenChange={setPullOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>DSP — Patient history</DialogTitle>
            <DialogDescription>Records pulled from eSanté for {patient.name} (DSP {patient.dspId || "—"})</DialogDescription>
          </DialogHeader>
          {pulling ? (
            <div className="py-12 text-center text-sm text-muted-foreground"><Loader2 className="h-6 w-6 animate-spin mx-auto mb-3" />Connecting to eSanté...</div>
          ) : pulledData ? (
            <div className="space-y-4 text-sm max-h-[60vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <SummaryBox label="Allergies" items={pulledData.allergies} tone="destructive" />
                <SummaryBox label="Chronic conditions" items={pulledData.chronic} tone="warning" />
              </div>
              <div>
                <h4 className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Visits</h4>
                <div className="space-y-2">
                  {pulledData.visits.map((v: any, i: number) => (
                    <div key={i} className="border rounded-lg p-3">
                      <div className="flex justify-between text-xs text-muted-foreground"><span>{v.date}</span><span>{v.doctor}</span></div>
                      <div className="font-medium text-sm mt-1">{v.diagnosis}</div>
                      {v.meds.length > 0 && <div className="text-xs text-muted-foreground mt-1">Rx: {v.meds.join(", ")}</div>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPullOpen(false)}>Close</Button>
            <Button onClick={() => { toast.success("DSP records downloaded"); setPullOpen(false); }} disabled={!pulledData}>
              <CloudDownload className="h-4 w-4 mr-2" />Fetch Data
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* PUSH DSP DIALOG */}
      <Dialog open={pushOpen} onOpenChange={setPushOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm DSP upload</DialogTitle>
            <DialogDescription>Are you sure you want to upload patient data to the national DSP (eSanté)?</DialogDescription>
          </DialogHeader>
          <div className="text-sm bg-muted/40 rounded-lg p-3 space-y-1">
            <div><span className="text-muted-foreground">Patient:</span> {patient.name} · {patient.mrNumber}</div>
            <div><span className="text-muted-foreground">DSP ID:</span> {patient.dspId || "—"}</div>
            <div><span className="text-muted-foreground">Diagnosis:</span> {diagnoses_.length > 0 ? diagnoses_.map((d) => `${d.name} (${d.code})`).join(", ") : diagnosis || "—"}</div>
            <div><span className="text-muted-foreground">Medicines:</span> {medicines.length}</div>
            <div><span className="text-muted-foreground">Tests:</span> {selectedTests.length}</div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPushOpen(false)} disabled={pushing}>Cancel</Button>
            <Button onClick={confirmPush} disabled={pushing}>
              {pushing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <CloudUpload className="h-4 w-4 mr-2" />}
              Save Data and Upload
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Info({ k, v }: any) { return <div><span className="opacity-70">{k}:</span> <span className="text-foreground">{v}</span></div>; }

function FieldBlock({ title, uploaded, onUpload, disabled, children }: any) {
  return (
    <div className="soft-card p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold">{title}</h3>
        <Button size="sm" variant={uploaded ? "ghost" : "outline"} onClick={onUpload} disabled={disabled || uploaded} className="h-8 text-xs">
          {uploaded ? <><CheckCircle2 className="h-3.5 w-3.5 mr-1.5 text-success" />Uploaded</> : <><CloudUpload className="h-3.5 w-3.5 mr-1.5" />Upload to DSP</>}
        </Button>
      </div>
      {children}
    </div>
  );
}

function MedTable({ meds, onChange, disabled }: any) {
  const update = (i: number, patch: any) => onChange(meds.map((m: any, j: number) => (i === j ? { ...m, ...patch } : m)));
  return (
    <div className="border rounded-lg overflow-hidden">
      <table className="w-full text-xs">
        <thead className="bg-muted/40 text-muted-foreground">
          <tr><th className="text-left px-2 py-2">Medicine</th><th className="px-2 py-2">Dose</th><th className="px-2 py-2">Frequency</th><th className="px-2 py-2">Duration</th><th></th></tr>
        </thead>
        <tbody>
          {meds.map((m: Rx, i: number) => (
            <tr key={i} className="border-t">
              <td className="px-1 py-1"><Input value={m.medicine} onChange={(e) => update(i, { medicine: e.target.value })} disabled={disabled} className="h-8 text-xs" /></td>
              <td className="px-1 py-1"><Input value={m.dose} onChange={(e) => update(i, { dose: e.target.value })} disabled={disabled} className="h-8 text-xs" /></td>
              <td className="px-1 py-1"><Input value={m.frequency} onChange={(e) => update(i, { frequency: e.target.value })} disabled={disabled} className="h-8 text-xs" /></td>
              <td className="px-1 py-1"><Input value={m.duration} onChange={(e) => update(i, { duration: e.target.value })} disabled={disabled} className="h-8 text-xs" /></td>
              <td className="px-1 py-1 text-right">{!disabled && <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => onChange(meds.filter((_: any, j: number) => j !== i))}><X className="h-3 w-3" /></Button>}</td>
            </tr>
          ))}
          {meds.length === 0 && <tr><td colSpan={5} className="text-center text-muted-foreground py-3 text-xs">No medicines added</td></tr>}
        </tbody>
      </table>
      {!disabled && <Button size="sm" variant="ghost" onClick={() => onChange([...meds, { medicine: "", dose: "", frequency: "", duration: "" }])} className="w-full rounded-none border-t text-xs h-8"><Plus className="h-3 w-3 mr-1" />Add medicine</Button>}
    </div>
  );
}



function SendDropdown({ label, icon: Icon, onSend, disabled }: any) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={disabled}><Icon className="h-4 w-4 mr-2" />{label}</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={() => onSend("WhatsApp")}><MessageSquare className="h-4 w-4 mr-2" />WhatsApp</DropdownMenuItem>
        <DropdownMenuItem onClick={() => onSend("Email")}><Mail className="h-4 w-4 mr-2" />Email</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SummaryBox({ label, items, tone }: any) {
  const cls = tone === "destructive" ? "border-destructive/30 bg-destructive/5" : "border-warning/30 bg-warning/5";
  return (
    <div className={`border rounded-lg p-3 ${cls}`}>
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5">{label}</div>
      <div className="text-sm">{items?.length ? items.join(", ") : "None recorded"}</div>
    </div>
  );
}
