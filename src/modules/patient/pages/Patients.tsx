import { useState } from "react";
import { useClinic } from "@/store/clinicStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, UserPlus, ShieldCheck, ArrowRight, Banknote, Receipt, CheckCircle2, Printer, CreditCard, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { DspBadge } from "@/components/DspBadge";
import { Link } from "react-router-dom";
import { CONSULT_FEE } from "@/store/clinicStore";
import { Patient, PaymentMethod } from "@/lib/types";
import jsPDF from "jspdf";

const DOCTORS = ["Dr. Marc Weber", "Dr. Anne Faber"];

type Step = "form" | "billing" | "receipt";

export default function Patients() {
  const { patients, addPatient, dspCreateAccount } = useClinic();
  const [patientQuery, setPatientQuery] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("form");
  const [form, setForm] = useState({
    name: "", dob: "", gender: "Female" as any, mobile: "", address: "",
    patientType: "new" as any, hasDsp: "no" as "yes" | "no", dspId: "",
    cnsNumber: "",
  });
  const [cnsStatus, setCnsStatus] = useState<"not_verified" | "verified" | "pending">("not_verified");
  const [insuranceStatus, setInsuranceStatus] = useState<"unknown" | "active" | "inactive">("unknown");
  const [isVerifying, setIsVerifying] = useState(false);
  const [billing, setBilling] = useState({
    fee: CONSULT_FEE, method: "Cash" as PaymentMethod, doctor: DOCTORS[0],
  });
  const [receipt, setReceipt] = useState<any>(null);

  const PATIENT_TYPE_LABEL: Record<string, string> = {
    new: "New Patient",
    existing: "Existing Patient",
    New: "New Patient",
    Returning: "Existing Patient",
    Insured: "Existing Patient",
    "Insured (CNS)": "Existing Patient",
  };

  const filtered = patients.filter((p) =>
    [p.name, p.mrNumber, p.mobile, p.dspId || ""].some((s) => s.toLowerCase().includes(patientQuery.toLowerCase()))
  );

  const filteredPatients = patients.filter((p) =>
    p.mrNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const resetAll = () => {
    setStep("form");
    setForm({ name: "", dob: "", gender: "Female", mobile: "", address: "", patientType: "new", hasDsp: "no", dspId: "", cnsNumber: "" });
    setSearchQuery("");
    setSelectedPatient(null);
    setBilling({ fee: CONSULT_FEE, method: "Cash", doctor: DOCTORS[0] });
    setReceipt(null);
    setCnsStatus("not_verified");
    setInsuranceStatus("unknown");
    setIsVerifying(false);
  };

  const proceedToBilling = () => {
    if (form.patientType === "new") {
      if (!form.name || !form.dob || !form.mobile) { toast.error("Name, DOB and mobile are required"); return; }
    } else {
      if (!selectedPatient) { toast.error("Select an existing patient before proceeding"); return; }
    }
    setStep("billing");
  };

  const canProceedToBilling = form.patientType === "new"
    ? !!form.name.trim() && !!form.dob && !!form.mobile.trim()
    : !!selectedPatient;

  const verifyCns = async () => {
    if (!form.cnsNumber.trim()) {
      toast.error("CNS number is required");
      return;
    }
    if (form.cnsNumber.length !== 13) {
      toast.error("CNS number must be exactly 13 digits");
      return;
    }

    setIsVerifying(true);
    setCnsStatus("pending");

    // Simulate API call
    await new Promise((r) => setTimeout(r, 1000));

    // Verify CNS format
    if (/^\d{13}$/.test(form.cnsNumber)) {
      setCnsStatus("verified");
      // Randomly determine insurance status (80% chance of active)
      setInsuranceStatus(Math.random() < 0.8 ? "active" : "inactive");
      toast.success("CNS verified successfully");
    } else {
      setCnsStatus("not_verified");
      setInsuranceStatus("unknown");
      toast.error("CNS verification failed");
    }

    setIsVerifying(false);
  };

  const completePayment = () => {
    if (billing.fee <= 0) { toast.error("Enter a valid fee"); return; }
    const { hasDsp, dspId, cnsNumber, ...rest } = form;
    const patient = selectedPatient
      ? selectedPatient
      : addPatient({
          ...rest,
          dspId: hasDsp === "yes" ? dspId || undefined : undefined,
          cnsNumber: cnsNumber || undefined,
        });

    const receiptAppointment = {
      id: `temp-${Math.random().toString(36).slice(2, 8)}`,
      opNumber: `OP-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${String(Math.floor(Math.random() * 900) + 100)}`,
      token: Math.floor(Math.random() * 900) + 100,
      doctor: billing.doctor,
      consultationFee: billing.fee,
      feeMethod: billing.method,
      feePaidAt: new Date().toISOString(),
      feeReceiptNo: `RC-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${String(Math.floor(Math.random() * 900) + 100)}`,
    };

    const receiptPatient = selectedPatient
      ? selectedPatient
      : { ...patient, ...rest };

    setReceipt({ patient: receiptPatient, appointment: receiptAppointment });
    setStep("receipt");
    toast.success("Payment recorded — patient registered");
  };

  const printReceipt = () => {
    if (!receipt) return;
    const { patient, appointment } = receipt;
    const doc = new jsPDF();
    let y = 16;
    doc.setFontSize(16); doc.text("Luxe Health — Consultation Fee Receipt", 14, y); y += 10;
    doc.setFontSize(10);
    [
      `Receipt No: ${appointment.feeReceiptNo}`,
      `Date: ${new Date(appointment.feePaidAt).toLocaleString()}`,
      ``,
      `Patient: ${patient.name}`,
      `MR Number: ${patient.mrNumber}`,
      `Mobile: ${patient.mobile}`,
      ``,
      `OP Number: ${appointment.opNumber}`,
      `Token: #${appointment.token}`,
      `Doctor: ${appointment.doctor}`,
      ``,
      `Consultation fee: € ${appointment.consultationFee.toFixed(2)}`,
      `Payment method: ${appointment.feeMethod}`,
      `Status: PAID`,
    ].forEach((l) => { doc.text(l, 14, y); y += 6; });
    doc.save(`Receipt_${patient.mrNumber}_${appointment.token}.pdf`);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Patients</h1>
          <p className="text-sm text-muted-foreground mt-1">{patients.length} registered patients</p>
        </div>
        <Button onClick={() => { resetAll(); setOpen(true); }}><UserPlus className="h-4 w-4 mr-2" />Register patient</Button>
      </div>

      <div className="soft-card p-4">
        <div className="relative">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input value={patientQuery} onChange={(e) => setPatientQuery(e.target.value)} placeholder="Search by name, MR number, mobile or DSP ID..." className="pl-9" />
        </div>
      </div>

      <div className="soft-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground border-b bg-muted/30">
              <th className="px-4 py-3">MR</th><th className="px-4 py-3">Name</th><th className="px-4 py-3">DOB</th>
              <th className="px-4 py-3">Mobile</th><th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">DSP</th><th className="px-4 py-3">CNS</th><th className="px-4 py-3">Insurance</th><th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-b last:border-0 hover:bg-muted/20">
                <td className="px-4 py-3 font-mono text-xs">{p.mrNumber}</td>
                <td className="px-4 py-3 font-medium">{p.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{p.dob}</td>
                <td className="px-4 py-3 text-muted-foreground">{p.mobile}</td>
                <td className="px-4 py-3"><span className="pill bg-accent text-accent-foreground">{PATIENT_TYPE_LABEL[p.patientType] || p.patientType}</span></td>
                <td className="px-4 py-3"><DspBadge status={p.dspStatus} /></td>
                <td className="px-4 py-3"><StatusBadge type="cns" status={p.cnsStatus} /></td>
                <td className="px-4 py-3"><StatusBadge type="insurance" status={p.insuranceStatus} /></td>
                <td className="px-4 py-3">
                  {p.dspStatus === "none" ? (
                    <Button size="sm" variant="outline"
                      onClick={() => { dspCreateAccount(p.id); toast.success(`DSP account created for ${p.name}`); }}>
                      <ShieldCheck className="h-3.5 w-3.5 mr-1.5" />Create DSP
                    </Button>
                  ) : (
                    <Button asChild size="sm" variant="ghost"><Link to="/dsp">Manage</Link></Button>
                  )}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={9} className="px-4 py-10 text-center text-sm text-muted-foreground">No patients found.</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="rounded-lg border border-muted/20 bg-muted/10 px-4 py-3 text-sm text-muted-foreground">
        Active insurance does not guarantee full coverage. Coverage is determined during claim processing.
      </div>

      {/* WIZARD DIALOG */}
      <Dialog open={open} onOpenChange={(v) => { if (!v) resetAll(); setOpen(v); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
          <DialogHeader className="flex-shrink-0 border-b">
            <DialogTitle>
              {step === "form" && "New patient"}
              {step === "billing" && "Consultation fee"}
              {step === "receipt" && "Payment receipt"}
            </DialogTitle>
            <DialogDescription>
              {step === "form" && "Step 1 of 2 — Patient details"}
              {step === "billing" && "Step 2 of 2 — Payment must be completed before the patient can join the queue."}
              {step === "receipt" && "Patient added to queue successfully."}
            </DialogDescription>
          </DialogHeader>

          {step === "form" && (
            <>
              <div className="flex-1 overflow-y-auto px-6 py-4">
                <div className="grid grid-cols-2 gap-3">
                <Field label="Patient type" className="col-span-2">
                  <Select value={form.patientType} onValueChange={(v) => {
                    setForm({ ...form, patientType: v as any });
                    if (v === "new") {
                      setSearchQuery("");
                      setSelectedPatient(null);
                    }
                  }}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">New Patient</SelectItem>
                      <SelectItem value="existing">Existing Patient</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>

                {form.patientType === "existing" && (
                  <div className="col-span-2 relative">
                    <Field label="Search by MR Number" className="col-span-2">
                      <Input
                        value={searchQuery}
                        onChange={(e) => {
                          const next = e.target.value;
                          setSearchQuery(next);
                          if (selectedPatient && next !== selectedPatient.mrNumber) {
                            setSelectedPatient(null);
                          }
                        }}
                        placeholder="Search by MR Number"
                      />
                    </Field>
                    <p className="text-xs text-muted-foreground mt-1">Search existing patient by MR number</p>
                    {searchQuery.trim() !== "" && (
                      <div className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-xl border bg-background shadow-lg">
                        {filteredPatients.length > 0 ? (
                          filteredPatients.map((patient) => (
                            <button
                              key={patient.id}
                              type="button"
                              className="w-full px-3 py-2 text-left text-sm hover:bg-muted/40"
                              onClick={() => {
                                setSelectedPatient(patient);
                                setSearchQuery(patient.mrNumber);
                                setForm({
                                  ...form,
                                  patientType: "existing",
                                  name: patient.name,
                                  dob: patient.dob,
                                  mobile: patient.mobile,
                                  address: patient.address,
                                  cnsNumber: patient.cnsNumber || "",
                                });
                              }}
                            >
                              <div className="font-medium">{patient.mrNumber} — {patient.name}</div>
                              <div className="text-xs text-muted-foreground">DOB {patient.dob} · {patient.mobile}</div>
                            </button>
                          ))
                        ) : (
                          <div className="px-3 py-2 text-sm text-muted-foreground">No patients match that MR number.</div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <Field label="Full name *" className="col-span-2"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
                <Field label="Date of birth *"><Input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} /></Field>
                <Field label="Gender">
                  <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v as any })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="Female">Female</SelectItem><SelectItem value="Male">Male</SelectItem><SelectItem value="Other">Other</SelectItem></SelectContent>
                  </Select>
                </Field>
                <Field label="Mobile *"><Input value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} placeholder="+352 ..." /></Field>
                <Field label="Address" className="col-span-2"><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Field>

                <div className="col-span-2 mt-1 rounded-lg border bg-amber-soft/40 p-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold tracking-wide text-amber-700 uppercase">CNS — Insurance Verification</Label>
                    <span className="text-[10px] text-muted-foreground">Cartão Nacional de Saúde</span>
                  </div>
                  <div className="mt-3 space-y-2">
                    <div className="grid grid-cols-3 gap-2">
                      <Field label="CNS Number (Matricule)" className="col-span-2">
                        <Input
                          type="text"
                          value={form.cnsNumber}
                          onChange={(e) => setForm({ ...form, cnsNumber: e.target.value.replace(/\D/g, "").slice(0, 13) })}
                          placeholder="13-digit national ID"
                          maxLength={13}
                        />
                      </Field>
                      <Field label="Action">
                        <Button
                          type="button"
                          onClick={verifyCns}
                          disabled={isVerifying || !form.cnsNumber}
                          variant="outline"
                          className="w-full h-10 mt-0.5"
                        >
                          {isVerifying ? "Verifying..." : "Verify"}
                        </Button>
                      </Field>
                    </div>
                    {(cnsStatus === "verified" || cnsStatus === "pending") && (
                      <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t">
                        <div>
                          <Label className="text-xs text-muted-foreground mb-1 block">CNS Status</Label>
                          <StatusBadge type="cns" status={cnsStatus} />
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground mb-1 block">Insurance Status</Label>
                          <StatusBadge type="insurance" status={insuranceStatus} />
                        </div>
                      </div>
                    )}
                    {cnsStatus === "pending" && (
                      <div className="flex items-center justify-center py-2 mt-2 pt-2 border-t">
                        <span className="text-xs text-muted-foreground">Verifying insurance eligibility...</span>
                      </div>
                    )}
                    <p className="text-[11px] text-muted-foreground mt-2 pt-2 border-t">
                      Insurance eligibility is verified here. Coverage is determined during claim processing.
                    </p>
                  </div>
                </div>

                <div className="col-span-2 mt-1 rounded-lg border bg-primary-soft/40 p-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold tracking-wide text-primary uppercase">DSP — eSanté</Label>
                    <span className="text-[10px] text-muted-foreground">Dossier de Soins Partagé</span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <Field label="Has DSP?">
                      <Select value={form.hasDsp} onValueChange={(v) => setForm({ ...form, hasDsp: v as any })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="yes">Yes — has DSP ID</SelectItem>
                          <SelectItem value="no">No — create later</SelectItem>
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field label="DSP ID (optional)">
                      <Input disabled={form.hasDsp === "no"} value={form.dspId}
                        onChange={(e) => setForm({ ...form, dspId: e.target.value.replace(/\D/g, "").slice(0, 13) })}
                        placeholder="13 digits" />
                    </Field>
                  </div>
                </div>
              </div>
              </div>
              <DialogFooter className="flex-shrink-0 border-t">
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button disabled={!canProceedToBilling} onClick={proceedToBilling}>Proceed to Billing<ArrowRight className="h-4 w-4 ml-2" /></Button>
              </DialogFooter>
            </>
          )}

          {step === "billing" && (
            <>
              <div className="flex-1 overflow-y-auto px-6 py-4">
              <div className="space-y-4">
                <div className="rounded-lg border bg-muted/30 p-3 text-sm">
                  <div className="font-medium">{form.name}</div>
                  <div className="text-xs text-muted-foreground">{form.gender} · DOB {form.dob} · {form.mobile}</div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Doctor">
                    <Select value={billing.doctor} onValueChange={(v) => setBilling({ ...billing, doctor: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{DOCTORS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                    </Select>
                  </Field>
                  <Field label="Consultation fee (€)">
                    <Input type="number" value={billing.fee} onChange={(e) => setBilling({ ...billing, fee: Number(e.target.value) })} />
                  </Field>
                  <Field label="Payment method" className="col-span-2">
                    <div className="grid grid-cols-3 gap-2 mt-1">
                      {([
                        { value: "Cash" as PaymentMethod, label: "Cash", icon: Banknote },
                        { value: "Card" as PaymentMethod, label: "Card", icon: CreditCard },
                        { value: "Bank Transfer (SEPA)" as PaymentMethod, label: "Bank Transfer (SEPA)", icon: Receipt },
                        { value: "Apple Pay" as PaymentMethod, label: "Apple Pay", icon: Smartphone },
                        { value: "Google Pay" as PaymentMethod, label: "Google Pay", icon: Smartphone },
                      ]).map((option) => (
                        <button key={option.value} type="button"
                          onClick={() => setBilling({ ...billing, method: option.value })}
                          className={`border rounded-lg p-3 text-sm flex flex-col items-center gap-1.5 transition-colors ${billing.method === option.value ? "bg-primary-soft border-primary text-primary" : "hover:bg-muted/40"}`}>
                          <option.icon className="h-4 w-4" />
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </Field>
                </div>
                <div className="rounded-lg border bg-success/5 border-success/30 p-3 text-sm flex items-center justify-between">
                  <span className="text-muted-foreground">Total to collect</span>
                  <span className="text-lg font-semibold text-success">€ {billing.fee.toFixed(2)}</span>
                </div>
              </div>
              </div>
              <DialogFooter className="flex-shrink-0 border-t">
                <Button variant="outline" onClick={() => setStep("form")}>Back</Button>
                <Button onClick={completePayment}><Receipt className="h-4 w-4 mr-2" />Collect & generate receipt</Button>
              </DialogFooter>
            </>
          )}

          {step === "receipt" && receipt && (
            <>
              <div className="flex-1 overflow-y-auto px-6 py-4">
              <div className="text-center py-3">
                <div className="h-14 w-14 rounded-full bg-success/10 text-success mx-auto flex items-center justify-center">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h3 className="font-semibold text-lg mt-3">Payment received</h3>
                <p className="text-xs text-muted-foreground">Patient has been added to today's queue.</p>
              </div>
              <div className="rounded-lg border divide-y text-sm">
                <Row k="Receipt No." v={receipt.appointment.feeReceiptNo} mono />
                <Row k="Patient" v={`${receipt.patient.name} · ${receipt.patient.mrNumber}`} />
                <Row k="OP Number" v={receipt.appointment.opNumber} mono />
                <Row k="Token" v={`#${receipt.appointment.token}`} />
                <Row k="Doctor" v={receipt.appointment.doctor} />
                <Row k="Method" v={receipt.appointment.feeMethod} />
                <Row k="Amount paid" v={`€ ${receipt.appointment.consultationFee.toFixed(2)}`} bold />
              </div>
              </div>
              <DialogFooter className="flex-shrink-0 border-t">
                <Button variant="outline" onClick={printReceipt}><Printer className="h-4 w-4 mr-2" />Print receipt</Button>
                <Button onClick={() => { setOpen(false); resetAll(); }}>Done</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, children, className = "" }: any) {
  return (
    <div className={className}>
      <Label className="text-xs">{label}</Label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

function Row({ k, v, mono, bold }: any) {
  return (
    <div className="flex justify-between px-3 py-2">
      <span className="text-muted-foreground">{k}</span>
      <span className={`${mono ? "font-mono text-xs" : ""} ${bold ? "font-semibold" : ""}`}>{v}</span>
    </div>
  );
}

function StatusBadge({ type, status }: { type: "cns" | "insurance"; status: string }) {
  const mapping: Record<string, { label: string; cls: string }> = {
    verified: { label: "CNS Verified", cls: "pill bg-success/10 text-success" },
    not_verified: { label: "CNS Not verified", cls: "pill bg-destructive/10 text-destructive" },
    pending: { label: "Verifying...", cls: "pill bg-amber-100 text-amber-800" },
    active: { label: "Insurance Active", cls: "pill bg-success/10 text-success" },
    inactive: { label: "Insurance Inactive", cls: "pill bg-destructive/10 text-destructive" },
    unknown: { label: "Insurance unknown", cls: "pill bg-muted text-muted-foreground" },
  };

  const key = type === "cns" ? status : status;
  const entry = mapping[key] || mapping.unknown;
  return <span className={entry.cls}>{entry.label}</span>;
}
