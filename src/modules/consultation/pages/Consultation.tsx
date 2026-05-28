import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useClinic } from "@/store/clinicStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TerminologyAutocompleteMulti, TerminologyAutocompleteSingle } from "@/components/TerminologyPicker";
import { complaints, diagnoses, labTests, TerminologyEntry } from "@/lib/terminology";
import { DISEASES, DISEASE_LIST } from "@/lib/diseases";
import { Lock, Sparkles, ShieldCheck, Save, FileCheck, ArrowRight, Check } from "lucide-react";
import { toast } from "sonner";
import { Prescription } from "@/lib/types";
import { WorkflowSteps } from "@/components/WorkflowSteps";
import { ContextualGuidance } from "@/components/ContextualGuidance";
import { WorkflowNav } from "@/components/WorkflowNav";
import { EHRMultiSelect } from "@/components/EHRMultiSelect";
import { AutoExpandingTextarea } from "@/components/AutoExpandingTextarea";

export default function Consultation() {
  const navigate = useNavigate();
  const { appointments, patients, consultations, user, bills, createConsultation, updateConsultation, generateSons, signConsultation, generateBill } = useClinic();
  const eligible = appointments.filter((a) => a.status === "In Progress" || a.status === "Calling" || a.status === "Waiting" || a.status === "Completed");
  const [aid, setAid] = useState<string>("");
  const appt = appointments.find((x) => x.id === aid);
  const patient = patients.find((p) => p.id === appt?.patientId);
  const existing = consultations.find((c) => c.appointmentId === aid);
  const bill = existing ? bills.find((b) => b.consultationId === existing.id) : null;

  const [disease, setDisease] = useState("");
  const [chief, setChief] = useState("");
  const [chiefComplaints, setChiefComplaints] = useState<TerminologyEntry[]>([]);
  const [chiefComplaintTerm, setChiefComplaintTerm] = useState<TerminologyEntry | null>(null);
  const [diagnosis, setDiagnosis] = useState("");
  const [diagnoses_, setDiagnoses_] = useState<TerminologyEntry[]>([]);
  const [diagnosisTerm, setDiagnosisTerm] = useState<TerminologyEntry | null>(null);
  const [advice, setAdvice] = useState("");
  const [followUp, setFollowUp] = useState("");
  const [meds, setMeds] = useState<Prescription[]>([]);
  const [selectedTests, setSelectedTests] = useState<TerminologyEntry[]>([]);
  const tests = useMemo(() => selectedTests.map((item) => item.name), [selectedTests]);
  const [symptoms, setSymptoms] = useState<string[]>([]);

  useEffect(() => {
    if (existing) {
      setDisease(existing.disease);
      setChief(existing.chiefComplaint);
      setChiefComplaints(existing.chiefComplaints || (existing.chiefComplaintTerm ? [existing.chiefComplaintTerm] : []));
      setChiefComplaintTerm(existing.chiefComplaintTerm || null);
      setDiagnosis(existing.diagnosis);
      setDiagnoses_(existing.diagnoses || (existing.diagnosisTerm ? [existing.diagnosisTerm] : []));
      setDiagnosisTerm(existing.diagnosisTerm || null);
      setAdvice(existing.advice);
      setFollowUp(existing.followUp);
      setMeds(existing.medicines);
      setSelectedTests(existing.labTests || existing.tests.map((name) => ({ code: `CUSTOM-${name}`, codingSystem: "LOINC", name })));
      setSymptoms(existing.symptoms);
    } else {
      setDisease(""); setChief(""); setDiagnosis(""); setAdvice(""); setFollowUp("");
      setMeds([]); setSelectedTests([]); setSymptoms([]);
      setChiefComplaints([]); setChiefComplaintTerm(null);
      setDiagnoses_([]); setDiagnosisTerm(null);
    }
  }, [aid, existing?.id]);

  const locked = !!existing?.signed;

  const applyDisease = (d: string) => {
    setDisease(d);
    const t = DISEASES[d];
    if (t) {
      setSymptoms(t.symptoms);
      setSelectedTests(t.tests.map((name) => ({ code: `CUSTOM-${name}`, codingSystem: "LOINC", name })));
      setMeds(t.medicines);
      setDiagnosis(d);
      toast.success(`Auto-filled template: ${d}`);
    }
  };

  const save = () => {
    if (!appt || !patient) return;
    const payload = {
      appointmentId: appt.id, patientId: patient.id,
      doctor: user?.name || "Doctor",
      disease,
      chiefComplaint: chief,
      chiefComplaints,
      chiefComplaintTerm,
      symptoms,
      diagnosis,
      diagnoses: diagnoses_,
      diagnosisTerm,
      medicines: meds,
      tests,
      labTests: selectedTests,
      advice,
      followUp,
    };
    if (existing) updateConsultation(existing.id, payload);
    else createConsultation(payload);
    toast.success("Consultation saved");
  };

  const sons = () => {
    let cons = existing;
    if (!cons) { save(); cons = useClinic.getState().consultations.find((c) => c.appointmentId === aid); }
    if (cons) generateSons(cons.id);
    toast.success("SONS V2 form generated");
  };

  const sign = () => {
    if (!existing) { toast.error("Generate SONS first"); return; }
    if (!existing.sonsJson) generateSons(existing.id);
    signConsultation(existing.id);
    generateBill(existing.id, selectedTests.length);
    toast.success("✅ Signed, locked & bill generated. Next: View bill and submit claim");
  };

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Smart Consultation</h1>
          <p className="text-sm text-muted-foreground mt-1">Pick a patient · choose a disease template · the form fills itself.</p>
        </div>
        <div className="w-80">
          <Label className="text-xs">Active appointment</Label>
          <Select value={aid} onValueChange={setAid}>
            <SelectTrigger className="mt-1.5"><SelectValue placeholder="Choose appointment" /></SelectTrigger>
            <SelectContent>
              {eligible.map((a) => {
                const p = patients.find((x) => x.id === a.patientId);
                return <SelectItem key={a.id} value={a.id}>#{a.token} · {p?.name} · {a.status}</SelectItem>;
              })}
            </SelectContent>
          </Select>
        </div>
      </div>

      {aid && existing && (
        <WorkflowSteps
          steps={[
            { label: "Consultation", key: "consult", completed: !!existing, active: true },
            { label: "Billing", key: "bill", completed: !!bill, active: false },
            { label: "Claims", key: "claim", completed: false, active: false },
            { label: "Payment", key: "payment", completed: false, active: false },
          ]}
        />
      )}

      {!appt ? (
        <div className="soft-card p-12 text-center text-sm text-muted-foreground">
          Select an appointment to begin.
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4">
            <div className="soft-card p-5 space-y-4">
              {locked && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-success/10 text-success text-sm border border-success/20">
                  <ShieldCheck className="h-4 w-4 flex-shrink-0" /> 
                  <div>
                    <div className="font-medium">Consultation locked & signed</div>
                    <div className="text-xs mt-0.5">Bill generated. Ready to submit claim.</div>
                  </div>
                </div>
              )}

              {existing && !locked && (
                <ContextualGuidance
                  type="hint"
                  title="Next step"
                  message="Complete form and sign digitally to lock. This generates the bill automatically."
                />
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs flex items-center gap-1.5"><Sparkles className="h-3 w-3 text-primary" /> Disease template</Label>
                  <Select value={disease} onValueChange={applyDisease} disabled={locked}>
                    <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select disease" /></SelectTrigger>
                    <SelectContent>{DISEASE_LIST.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <EHRMultiSelect
                    label="Chief complaints (multi-select)"
                    description="Select or search from ICD-10 coded complaints"
                    options={complaints}
                    selected={chiefComplaints}
                    onChange={setChiefComplaints}
                    placeholder="Search ICD-10 chief complaints"
                    searchPlaceholder="Search by complaint name or ICD code..."
                    disabled={locked}
                    defaultCodingSystem="ICD-10"
                    allowCustom={true}
                    showCodingSystem={true}
                    compact={true}
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs">Symptoms</Label>
                <ChipInput values={symptoms} onChange={setSymptoms} disabled={locked} placeholder="Add symptom + Enter" />
              </div>

              <div>
                <EHRMultiSelect
                  label="Diagnosis (multi-select)"
                  description="Select or search from ICD-10 coded diagnoses"
                  options={diagnoses}
                  selected={diagnoses_}
                  onChange={setDiagnoses_}
                  placeholder="Search ICD-10 diagnoses"
                  searchPlaceholder="Search by diagnosis name or ICD code..."
                  disabled={locked}
                  defaultCodingSystem="ICD-10"
                  allowCustom={true}
                  showCodingSystem={true}
                  compact={false}
                />
              </div>

              <div>
                <EHRMultiSelect
                  label="Tests requested (multi-select)"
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
              </div>

              <div>
                <Label className="text-xs">Prescription</Label>
                <MedTable meds={meds} onChange={setMeds} disabled={locked} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Advice</Label>
                  <AutoExpandingTextarea 
                    value={advice} 
                    onChange={(e) => setAdvice(e.target.value)} 
                    disabled={locked} 
                    placeholder="Clinical advice, lifestyle recommendations, follow-up..." 
                    minRows={2}
                    maxRows={6}
                    className="w-full px-3 py-2 text-sm border rounded-lg mt-1.5"
                  />
                </div>
                <div>
                  <Label className="text-xs">Follow-up</Label>
                  <Input className="mt-1.5" value={followUp} onChange={(e) => setFollowUp(e.target.value)} disabled={locked} placeholder="e.g. Review in 7 days" />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t">
                <Button onClick={save} disabled={locked} variant="outline">
                  <Save className="h-4 w-4 mr-2" />Save Consultation
                </Button>
                <Button onClick={sons} disabled={locked} variant="outline">
                  <FileCheck className="h-4 w-4 mr-2" />Generate SONS Form
                </Button>
                <Button onClick={sign} disabled={locked || !existing} className="bg-success hover:bg-success/90">
                  <ShieldCheck className="h-4 w-4 mr-2" />Sign & Lock
                </Button>
              </div>

              {locked && bill && (
                <div className="border-t pt-4 mt-4 space-y-3">
                  <ContextualGuidance
                    type="success"
                    title="✓ Consultation complete"
                    message="Bill has been automatically generated. Next: Review the bill and submit claim to CNS."
                    action={{ label: "View Bill", onClick: () => navigate("/billing") }}
                  />
                  <WorkflowNav
                    links={[
                      { label: "View Bill", path: "/billing" },
                      { label: "Submit Claim", path: "/claims" },
                    ]}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="soft-card p-5">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">Patient info</div>
              <div className="mt-2 font-semibold">{patient?.name}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{patient?.mrNumber} · {patient?.gender} · DOB {patient?.dob}</div>
              <div className="mt-3 text-xs text-muted-foreground">{patient?.address}</div>
              <div className="mt-3 text-xs">{patient?.mobile}</div>
            </div>

            {existing && (
              <div className="soft-card p-5 space-y-3">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">Consultation status</div>
                <div className="space-y-2">
                  <StatusRow label="Form saved" checked={!!existing} />
                  <StatusRow label="SONS generated" checked={!!existing?.sonsJson} />
                  <StatusRow label="Digitally signed" checked={!!existing?.signed} />
                  <StatusRow label="Bill created" checked={!!bill} />
                </div>
              </div>
            )}

            <div className="soft-card p-5">
              <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">SONS V2 preview</div>
              <pre className="text-[11px] bg-muted/40 rounded-lg p-3 max-h-72 overflow-auto leading-snug">
{existing?.sonsJson ? JSON.stringify(existing.sonsJson, null, 2) : "// Generate to preview"}
              </pre>
              {existing?.signed && (
                <div className="mt-3 flex items-center gap-2 text-xs text-success">
                  <ShieldCheck className="h-3.5 w-3.5" /> Signed at {new Date(existing.signedAt!).toLocaleString()}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ChipInput({ values, onChange, disabled, placeholder }: any) {
  const [t, setT] = useState("");
  return (
    <div>
      <div className="flex flex-wrap gap-1.5 mb-2">
        {values.map((v: string, i: number) => (
          <span key={i} className="pill bg-accent text-accent-foreground">
            {v}
            {!disabled && <button onClick={() => onChange(values.filter((_: any, j: number) => j !== i))} className="ml-1 opacity-60 hover:opacity-100">×</button>}
          </span>
        ))}
      </div>
      <Input
        disabled={disabled}
        value={t}
        onChange={(e) => setT(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && t.trim()) { e.preventDefault(); onChange([...values, t.trim()]); setT(""); } }}
        placeholder={placeholder}
      />
    </div>
  );
}

function MedTable({ meds, onChange, disabled }: any) {
  const update = (i: number, patch: any) => onChange(meds.map((m: any, j: number) => (i === j ? { ...m, ...patch } : m)));
  return (
    <div className="mt-1.5 border rounded-lg overflow-hidden">
      <table className="w-full text-xs">
        <thead className="bg-muted/40 text-muted-foreground">
          <tr><th className="text-left px-2 py-2">Medicine</th><th className="px-2 py-2">Dose</th><th className="px-2 py-2">Freq.</th><th className="px-2 py-2">Duration</th><th></th></tr>
        </thead>
        <tbody>
          {meds.map((m: Prescription, i: number) => (
            <tr key={i} className="border-t">
              <td className="px-1 py-1"><Input value={m.medicine} onChange={(e) => update(i, { medicine: e.target.value })} disabled={disabled} className="h-7 text-xs" /></td>
              <td className="px-1 py-1"><Input value={m.dose} onChange={(e) => update(i, { dose: e.target.value })} disabled={disabled} className="h-7 text-xs" /></td>
              <td className="px-1 py-1"><Input value={m.frequency} onChange={(e) => update(i, { frequency: e.target.value })} disabled={disabled} className="h-7 text-xs" /></td>
              <td className="px-1 py-1"><Input value={m.duration} onChange={(e) => update(i, { duration: e.target.value })} disabled={disabled} className="h-7 text-xs" /></td>
              <td className="px-1 py-1 text-right">{!disabled && <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => onChange(meds.filter((_: any, j: number) => j !== i))}>×</Button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!disabled && <Button size="sm" variant="ghost" onClick={() => onChange([...meds, { medicine: "", dose: "", frequency: "", duration: "" }])} className="w-full rounded-none border-t text-xs h-8">+ Add medicine</Button>}
    </div>
  );
}

function StatusRow({ label, checked }: { label: string; checked: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`h-4 w-4 rounded border flex items-center justify-center ${checked ? "bg-success border-success" : "border-muted-foreground"}`}>
        {checked && <Check className="h-3 w-3 text-success-foreground" />}
      </div>
      <span className={`text-xs ${checked ? "text-foreground" : "text-muted-foreground"}`}>{label}</span>
    </div>
  );
}
