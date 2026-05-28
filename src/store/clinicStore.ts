import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  Appointment, Bill, Claim, ClaimStatus, ComplianceLog, Consultation, Patient, PaymentMethod,
  PaymentStatus, Prescription, QueueStatus, User, Vitals,
} from "@/lib/types";
import { DISEASES } from "@/lib/diseases";

const CONSULT_FEE = 45; // EUR — Luxembourg GP baseline
const TEST_COST = 25;
const CNS_COVERAGE = 0.8;

const today = () => new Date().toISOString().slice(0, 10).replace(/-/g, "");
const id = (p: string) => `${p}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

const normalizePatientType = (type: string): "new" | "existing" => {
  return type === "new" || type === "New" ? "new" : "existing";
};

const verifyCnsEligibility = (dspId?: string) => {
  const cnsValid = typeof dspId === "string" && /^\d{11,15}$/.test(dspId);
  if (!cnsValid) {
    return { cnsStatus: "not_verified" as const, insuranceStatus: "unknown" as const };
  }

  return {
    cnsStatus: "verified" as const,
    insuranceStatus: Math.random() < 0.8 ? "active" as const : "inactive" as const,
  };
};

interface State {
  user: User | null;
  patients: Patient[];
  appointments: Appointment[];
  consultations: Consultation[];
  bills: Bill[];
  claims: Claim[];
  logs: ComplianceLog[];
  tokenCounter: number;
  opCounter: number;
  mrCounter: number;

  // Auth
  login: (u: string, p: string) => User | null;
  logout: () => void;

  // Language
  language?: "en" | "fr" | "de";
  setLanguage: (language: "en" | "fr" | "de") => void;

  // Patients
  addPatient: (p: Omit<Patient, "id" | "mrNumber" | "createdAt" | "dspStatus" | "cnsStatus" | "insuranceStatus"> & { dspStatus?: any; dspId?: string }) => Patient;
  findPatientByName: (name: string, dob: string) => Patient | undefined;

  // DSP (eSanté) lifecycle
  dspCreateAccount: (patientId: string) => void;
  dspSetId: (patientId: string, dspId: string) => void;
  dspVerifyId: (patientId: string) => Promise<{ ok: boolean; name?: string; error?: string }>;
  dspRequestAccess: (patientId: string) => void;
  dspApproveConsent: (patientId: string) => void;
  dspRevokeConsent: (patientId: string) => void;

  // Appointments
  createAppointment: (patientId: string, doctor: string, scheduledAt: string, source?: "Manual" | "Doctena") => Appointment;
  createPaidAppointment: (patientId: string, doctor: string, scheduledAt: string, fee: number, method: PaymentMethod) => Appointment;
  setAppointmentStatus: (id: string, status: QueueStatus) => void;
  setVitals: (id: string, v: Vitals) => void;
  addBuffer: (id: string, mins: number) => void;

  // Consultation
  createConsultation: (c: Omit<Consultation, "id" | "createdAt" | "signed">) => Consultation;
  updateConsultation: (id: string, patch: Partial<Consultation>) => void;
  generateSons: (id: string) => any;
  signConsultation: (id: string) => void;
  markCns: (id: string) => void;
  markDsp: (id: string) => void;
  markWhatsapp: (id: string) => void;

  // Billing
  generateBill: (consultationId: string, testCount: number) => Bill;
  recordPayment: (billId: string, amount: number, method: PaymentMethod) => void;

  // Claims
  createClaim: (billId: string) => Claim;
  submitClaim: (claimId: string) => void;
  updateClaimStatus: (claimId: string, status: ClaimStatus) => void;
  setApprovedAmount: (claimId: string, amount: number) => void;
  processClaim: (claimId: string) => Promise<void>;

  log: (l: Omit<ComplianceLog, "id" | "timestamp">) => void;

  reset: () => void;
}

const seedPatients: Patient[] = [
  {
    id: "p-seed1",
    mrNumber: "MR-10001",
    name: "Sophie Lambert",
    dob: "1989-05-12",
    gender: "Female",
    mobile: "+352 661 110 220",
    email: "sophie.lambert@example.lu",
    address: "4 Rue de Bonnevoie, Luxembourg",
    nationality: "Luxembourgish",
    bloodGroup: "A+",
    allergies: ["Penicillin"],
    chronicConditions: ["Asthma"],
    insuranceProvider: "Mutuel Lux",
    primaryDoctor: "Dr. Marc Weber",
    emergencyContact: "+352 661 223 344",
    patientType: "existing",
    createdAt: new Date().toISOString(),
    lastVisit: "2026-05-12",
    nextFollowUp: "2026-06-10",
    monitoringFrequency: "Weekly",
    healthStatus: "Stable",
    riskLevel: "low",
    dspId: "1989051234567",
    dspStatus: "connected",
    dspVerifiedName: "Sophie Lambert",
    dspConsentAt: new Date().toISOString(),
    dspEvents: [{ at: new Date().toISOString(), action: "PATIENT_APPROVED", by: "LuxTrust" }],
    cnsStatus: "verified",
    insuranceStatus: "active",
  },
  {
    id: "p-seed2",
    mrNumber: "MR-10002",
    name: "Michel Becker",
    dob: "1974-09-30",
    gender: "Male",
    mobile: "+352 621 445 909",
    email: "michel.becker@example.lu",
    address: "17 Avenue de la Liberté, Luxembourg",
    nationality: "German",
    bloodGroup: "O-",
    allergies: ["None"],
    chronicConditions: ["Hypertension"],
    insuranceProvider: "CNS Basic",
    primaryDoctor: "Dr. Anne Faber",
    emergencyContact: "+352 621 778 990",
    patientType: "existing",
    createdAt: new Date().toISOString(),
    lastVisit: "2026-04-30",
    nextFollowUp: "2026-06-16",
    monitoringFrequency: "Bi-weekly",
    healthStatus: "Monitoring",
    riskLevel: "medium",
    dspStatus: "none",
    dspEvents: [],
    cnsStatus: "not_verified",
    insuranceStatus: "unknown",
  },
];

export const useClinic = create<State>()(
  persist(
    (set, get) => ({
      user: null,
      patients: seedPatients,
      appointments: [],
      consultations: [],
      bills: [],
      claims: [],
      logs: [],
      tokenCounter: 1,
      opCounter: 1,
      mrCounter: 10003,

      login: (username, password) => {
        const accounts: Record<string, User> = {
          admin: { username: "admin", role: "admin", name: "Admin" },
          doctor: { username: "doctor", role: "doctor", name: "Dr. Marc Weber" },
          front: { username: "front", role: "frontoffice", name: "Reception" },
        };
        const u = accounts[username.toLowerCase()];
        if (u && password === "demo") {
          set({ user: u });
          return u;
        }
        return null;
      },
      logout: () => set({ user: null }),

      setLanguage: (language) => set({ language }),

      addPatient: (data) => {
        const mr = `MR-${get().mrCounter}`;
        const dspStatus = (data.dspStatus as any) || (data.dspId ? "not_verified" : "none");
        const normalizedType = normalizePatientType((data as any).patientType);
        const verification = verifyCnsEligibility(data.dspId);
        const p: Patient = {
          ...(data as any),
          patientType: normalizedType,
          ...verification,
          dspStatus,
          dspEvents: data.dspId ? [{ at: new Date().toISOString(), action: "ID_ENTERED" as const, by: "Reception" }] : [],
          id: id("p"), mrNumber: mr, createdAt: new Date().toISOString(),
        };
        set((s) => ({ patients: [p, ...s.patients], mrCounter: s.mrCounter + 1 }));
        return p;
      },

      findPatientByName: (name, dob) =>
        get().patients.find((p) => p.name.toLowerCase() === name.toLowerCase() && p.dob === dob),

      // ===== DSP (eSanté) lifecycle =====
      dspCreateAccount: (pid) => {
        const generated = String(Math.floor(1e12 + Math.random() * 9e12));
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === pid
              ? {
                  ...p,
                  dspId: generated,
                  dspStatus: "not_connected",
                  dspVerifiedName: p.name,
                  dspEvents: [
                    ...(p.dspEvents || []),
                    { at: new Date().toISOString(), action: "ID_ENTERED" as const, by: "Reception (LuxTrust)" },
                    { at: new Date().toISOString(), action: "VERIFIED" as const, by: "eSanté" },
                  ],
                }
              : p
          ),
        }));
        get().log({ type: "DSP_ACCOUNT_CREATED", patientId: pid, message: `DSP account created via LuxTrust (ID ${generated})` });
      },
      dspSetId: (pid, dspId) => {
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === pid
              ? {
                  ...p,
                  dspId,
                  dspStatus: p.dspStatus === "connected" ? p.dspStatus : "not_verified",
                  dspEvents: [...(p.dspEvents || []), { at: new Date().toISOString(), action: "ID_ENTERED" as const, by: "Reception" }],
                }
              : p
          ),
        }));
      },
      dspVerifyId: async (pid) => {
        await new Promise((r) => setTimeout(r, 600));
        const p = get().patients.find((x) => x.id === pid);
        if (!p?.dspId) return { ok: false, error: "No DSP ID entered" };
        const valid = /^\d{11,15}$/.test(p.dspId);
        if (!valid) return { ok: false, error: "Invalid DSP ID format" };
        set((s) => ({
          patients: s.patients.map((x) =>
            x.id === pid
              ? {
                  ...x,
                  dspStatus: x.dspStatus === "connected" ? x.dspStatus : "not_connected",
                  dspVerifiedName: x.name,
                  dspEvents: [...(x.dspEvents || []), { at: new Date().toISOString(), action: "VERIFIED" as const, by: "eSanté API" }],
                }
              : x
          ),
        }));
        get().log({ type: "DSP_ID_VERIFIED", patientId: pid, message: `DSP ID ${p.dspId} verified with eSanté` });
        return { ok: true, name: p.name };
      },
      dspRequestAccess: (pid) => {
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === pid
              ? { ...p, dspEvents: [...(p.dspEvents || []), { at: new Date().toISOString(), action: "ACCESS_REQUESTED" as const, by: get().user?.name || "Doctor" }] }
              : p
          ),
        }));
        get().log({ type: "DSP_ACCESS_REQUESTED", patientId: pid, message: "Access request sent to patient via LuxTrust" });
      },
      dspApproveConsent: (pid) => {
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === pid
              ? {
                  ...p,
                  dspStatus: "connected",
                  dspConsentAt: new Date().toISOString(),
                  dspEvents: [...(p.dspEvents || []), { at: new Date().toISOString(), action: "PATIENT_APPROVED" as const, by: "Patient (LuxTrust)" }],
                }
              : p
          ),
        }));
        get().log({ type: "DSP_CONSENT_GRANTED", patientId: pid, message: "Patient approved DSP access via LuxTrust" });
      },
      dspRevokeConsent: (pid) => {
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === pid
              ? {
                  ...p,
                  dspStatus: p.dspId ? "not_connected" : "none",
                  dspConsentAt: undefined,
                  dspEvents: [...(p.dspEvents || []), { at: new Date().toISOString(), action: "REVOKED" as const, by: get().user?.name || "Patient" }],
                }
              : p
          ),
        }));
        get().log({ type: "DSP_CONSENT_REVOKED", patientId: pid, message: "DSP consent revoked" });
      },

      createAppointment: (patientId, doctor, scheduledAt, source = "Manual") => {
        const token = get().tokenCounter;
        const op = get().opCounter;
        const opNumber = `OP-${today()}-${String(op).padStart(3, "0")}`;
        const a: Appointment = {
          id: id("a"), patientId, opNumber, token, doctor, scheduledAt,
          status: "Waiting", source,
        };
        set((s) => ({
          appointments: [a, ...s.appointments],
          tokenCounter: s.tokenCounter + 1,
          opCounter: s.opCounter + 1,
        }));
        return a;
      },
      createPaidAppointment: (patientId, doctor, scheduledAt, fee, method) => {
        const a = get().createAppointment(patientId, doctor, scheduledAt, "Manual");
        const receipt = `RC-${today()}-${String(get().opCounter - 1).padStart(3, "0")}`;
        set((s) => ({
          appointments: s.appointments.map((x) =>
            x.id === a.id
              ? { ...x, consultationFee: fee, feeMethod: method, feePaidAt: new Date().toISOString(), feeReceiptNo: receipt }
              : x
          ),
        }));
        return { ...a, consultationFee: fee, feeMethod: method, feePaidAt: new Date().toISOString(), feeReceiptNo: receipt };
      },
      setAppointmentStatus: (aid, status) =>
        set((s) => ({ appointments: s.appointments.map((a) => (a.id === aid ? { ...a, status } : a)) })),
      setVitals: (aid, v) =>
        set((s) => ({ appointments: s.appointments.map((a) => (a.id === aid ? { ...a, vitals: v } : a)) })),
      addBuffer: (aid, mins) =>
        set((s) => ({ appointments: s.appointments.map((a) => (a.id === aid ? { ...a, bufferMinutes: (a.bufferMinutes || 0) + mins } : a)) })),

      createConsultation: (c) => {
        const cons: Consultation = { ...c, id: id("c"), signed: false, createdAt: new Date().toISOString() };
        set((s) => ({ consultations: [cons, ...s.consultations] }));
        return cons;
      },
      updateConsultation: (cid, patch) =>
        set((s) => ({
          consultations: s.consultations.map((c) =>
            c.id === cid ? (c.signed ? c : { ...c, ...patch }) : c
          ),
        })),

      generateSons: (cid) => {
        const c = get().consultations.find((x) => x.id === cid);
        if (!c) return null;
        const p = get().patients.find((x) => x.id === c.patientId);
        
        // Handle complaints: use array if available, fallback to single legacy field
        const complaintsList = (c.chiefComplaints && c.chiefComplaints.length > 0) 
          ? c.chiefComplaints.map((item) => ({
              name: item.name,
              code: item.code,
              coding_system: item.codingSystem,
            }))
          : c.chiefComplaintTerm ? [{
              name: c.chiefComplaintTerm.name,
              code: c.chiefComplaintTerm.code,
              coding_system: c.chiefComplaintTerm.codingSystem,
            }] : [];
        
        // Handle diagnoses: use array if available, fallback to single legacy field
        const diagnosisList = (c.diagnoses && c.diagnoses.length > 0)
          ? c.diagnoses.map((item) => ({
              name: item.name,
              code: item.code,
              coding_system: item.codingSystem,
              category: item.category,
            }))
          : c.diagnosisTerm ? [{
              name: c.diagnosisTerm.name,
              code: c.diagnosisTerm.code,
              coding_system: c.diagnosisTerm.codingSystem,
              category: c.diagnosisTerm.category,
            }] : [];
        
        // Use primary diagnosis for legacy fields (first in array)
        const primaryDiagnosis = diagnosisList.length > 0 ? diagnosisList[0] : null;
        
        const json = {
          patient_id: p?.mrNumber || c.patientId,
          patient_name: p?.name,
          doctor: c.doctor,
          diagnosis: primaryDiagnosis?.name || c.diagnosis,
          diagnosis_code: primaryDiagnosis?.code,
          diagnosis_system: primaryDiagnosis?.coding_system,
          diagnosis_category: primaryDiagnosis?.category,
          diagnoses: diagnosisList,
          complaints: complaintsList,
          prescription: c.medicines,
          tests: c.labTests ? c.labTests.map((item) => ({
            name: item.name,
            code: item.code,
            coding_system: item.codingSystem,
          })) : c.tests.map((name) => ({ name, code: undefined, coding_system: undefined })),
          timestamp: new Date().toISOString(),
          signed: false,
          version: "SONS-V2",
          country: "LU",
        };
        get().updateConsultation(cid, { sonsJson: json });
        get().log({ type: "SONS_GENERATED", consultationId: cid, patientId: c.patientId, message: `SONS V2 form generated for ${p?.name}` });
        return json;
      },

      signConsultation: (cid) => {
        const c = get().consultations.find((x) => x.id === cid);
        if (!c || c.signed) return;
        const sonsJson = { ...(c.sonsJson || {}), signed: true, signature: `SIG-${Date.now().toString(36).toUpperCase()}` };
        set((s) => ({
          consultations: s.consultations.map((x) =>
            x.id === cid ? { ...x, signed: true, signedAt: new Date().toISOString(), sonsJson } : x
          ),
        }));
        get().log({ type: "SONS_SIGNED", consultationId: cid, patientId: c.patientId, message: `Consultation digitally signed and locked` });
      },

      markCns: (cid) => {
        set((s) => ({ consultations: s.consultations.map((c) => (c.id === cid ? { ...c, sentToCns: true } : c)) }));
        const c = get().consultations.find((x) => x.id === cid);
        get().log({ type: "CNS_SUBMIT", consultationId: cid, patientId: c?.patientId, message: "Submitted to CNS (Caisse Nationale de Santé)" });
      },
      markDsp: (cid) => {
        set((s) => ({ consultations: s.consultations.map((c) => (c.id === cid ? { ...c, sentToDsp: true } : c)) }));
        const c = get().consultations.find((x) => x.id === cid);
        get().log({ type: "DSP_UPLOAD", consultationId: cid, patientId: c?.patientId, message: "Uploaded to DSP (Dossier de Soins Partagé)" });
      },
      markWhatsapp: (cid) => {
        set((s) => ({ consultations: s.consultations.map((c) => (c.id === cid ? { ...c, whatsappSent: true } : c)) }));
        const c = get().consultations.find((x) => x.id === cid);
        get().log({ type: "WHATSAPP_SENT", consultationId: cid, patientId: c?.patientId, message: "WhatsApp notification dispatched to patient" });
      },

      generateBill: (consultationId, testCount) => {
        const c = get().consultations.find((x) => x.id === consultationId);
        if (!c) throw new Error("No consultation");
        
        // Determine primary diagnosis for billing: use first from diagnoses array if available, fallback to single term
        const primaryDiagnosis = (c.diagnoses && c.diagnoses.length > 0) 
          ? c.diagnoses[0] 
          : c.diagnosisTerm;
        
        const items = [
          { label: "Consultation Fee", amount: CONSULT_FEE },
          ...(testCount > 0 ? [{ label: `Tests (${testCount})`, amount: testCount * TEST_COST }] : []),
        ];
        const total = items.reduce((s, i) => s + i.amount, 0);
        const cnsCovers = +(total * CNS_COVERAGE).toFixed(2);
        const patientPays = +(total - cnsCovers).toFixed(2);
        const existing = get().bills.find((b) => b.consultationId === consultationId);
        if (existing) {
          if (!get().claims.some((claim) => claim.billId === existing.id)) get().createClaim(existing.id);
          return existing;
        }
        const bill: Bill = {
          id: id("b"), consultationId, patientId: c.patientId,
          items, total, cnsCovers, patientPays, paid: 0,
          status: "Pending",
          diagnosisCode: primaryDiagnosis?.code,
          diagnosisName: primaryDiagnosis?.name || c.diagnosis,
          diagnosisCategory: primaryDiagnosis?.category,
          icd10Code: primaryDiagnosis?.code,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ bills: [bill, ...s.bills] }));
        get().createClaim(bill.id);
        return bill;
      },

      recordPayment: (billId, amount, method) => {
        const bill = get().bills.find((b) => b.id === billId);
        if (!bill) return;
        const roundedAmount = +amount.toFixed(2);

        set((s) => ({
          bills: s.bills.map((b) => {
            if (b.id !== billId) return b;
            const paid = +(b.paid + roundedAmount).toFixed(2);
            const claim = s.claims.find((c) => c.billId === b.id);
            const { patientDue } = computeBillClaimAmounts(b, claim);
            let status: PaymentStatus = "Partial";
            if (paid >= patientDue) status = "Paid";
            if (paid <= 0) status = "Pending";
            return { ...b, paid, method, status };
          }),
        }));
        get().log({
          type: "PAYMENT_RECORDED",
          billId,
          patientId: bill.patientId,
          message: `Payment recorded: EUR ${roundedAmount.toFixed(2)} via ${method}`,
        });
      },

      createClaim: (billId) => {
        const bill = get().bills.find((b) => b.id === billId);
        if (!bill) throw new Error("No bill");
        const existing = get().claims.find((c) => c.billId === billId);
        if (existing) return existing;

        const claim: Claim = {
          id: id("cl"), billId, status: "draft",
          diagnosisCode: bill.diagnosisCode,
          diagnosisName: bill.diagnosisName,
        };
        set((s) => ({ claims: [claim, ...s.claims] }));
        get().log({
          type: "CLAIM_CREATED",
          billId,
          claimId: claim.id,
          patientId: bill.patientId,
          message: `Claim created for bill ${bill.id}`,
        });
        return claim;
      },

      submitClaim: (claimId) => {
        const claim = get().claims.find((c) => c.id === claimId);
        if (!claim) return;
        const bill = get().bills.find((b) => b.id === claim.billId);
        const submittedAt = new Date().toISOString();

        set((s) => ({
          claims: s.claims.map((c) =>
            c.id === claimId ? { ...c, status: "submitted", submittedAt } : c
          ),
        }));
        get().log({
          type: "CLAIM_SUBMITTED",
          billId: claim.billId,
          claimId,
          patientId: bill?.patientId,
          message: `Claim ${claimId} submitted for bill ${claim.billId}`,
        });
      },

      updateClaimStatus: (claimId, status) => {
        const claim = get().claims.find((c) => c.id === claimId);
        if (!claim) return;
        const bill = get().bills.find((b) => b.id === claim.billId);
        const responseAt = ["approved", "rejected"].includes(status) ? new Date().toISOString() : undefined;

        set((s) => ({
          claims: s.claims.map((c) =>
            c.id === claimId
              ? {
                  ...c,
                  status,
                  submittedAt: status === "submitted" && !c.submittedAt ? new Date().toISOString() : c.submittedAt,
                  responseAt: responseAt || c.responseAt,
                }
              : c
          ),
        }));
        get().log({
          type: "CLAIM_STATUS_UPDATED",
          billId: claim.billId,
          claimId,
          patientId: bill?.patientId,
          message: `Claim ${claimId} status updated to ${status}`,
        });
      },

      setApprovedAmount: (claimId, amount) => {
        const claim = get().claims.find((c) => c.id === claimId);
        if (!claim) return;
        const bill = get().bills.find((b) => b.id === claim.billId);
        const approvedAmount = +amount.toFixed(2);

        set((s) => ({
          claims: s.claims.map((c) =>
            c.id === claimId ? { ...c, approvedAmount } : c
          ),
        }));
        get().log({
          type: "CLAIM_APPROVED_AMOUNT_SET",
          billId: claim.billId,
          claimId,
          patientId: bill?.patientId,
          message: `Approved amount set to EUR ${approvedAmount.toFixed(2)} for claim ${claimId}`,
        });
      },

      processClaim: async (claimId) => {
        const claim = get().claims.find((c) => c.id === claimId);
        if (!claim) return;
        const bill = get().bills.find((b) => b.id === claim.billId);
        if (!bill) return;

        const submittedAt = claim.submittedAt || new Date().toISOString();
        set((s) => ({
          claims: s.claims.map((c) =>
            c.id === claimId
              ? {
                  ...c,
                  status: "pending",
                  submittedAt,
                  responseAt: undefined,
                  approvedAmount: undefined,
                  rejectionReason: undefined,
                }
              : c
          ),
        }));
        get().log({
          type: "CLAIM_PENDING",
          billId: bill.id,
          claimId,
          patientId: bill.patientId,
          message: "Claim sent to CNS",
        });

        const delay = 2000 + Math.floor(Math.random() * 2001);
        await new Promise((resolve) => setTimeout(resolve, delay));

        const testItem = bill.items.find((item) => item.label.startsWith("Tests"));
        const testsMatch = testItem?.label.match(/\((\d+)\)/);
        const testCount = testsMatch ? Number(testsMatch[1]) : 0;
        const consultationFee = bill.items.find((item) => item.label === "Consultation Fee")?.amount || CONSULT_FEE;
        const hasRequiredData = !!bill.patientId && bill.items.length > 0 && consultationFee > 0;

        let approvalChance = 0.7;
        if (bill.total > 200) approvalChance -= 0.18;
        if (bill.total > 300) approvalChance -= 0.1;
        if (testCount === 0) approvalChance += 0.12;
        if (testCount > 3) approvalChance -= 0.08;
        if (!hasRequiredData) approvalChance -= 0.25;
        approvalChance = Math.max(0.25, Math.min(0.9, approvalChance));

        const approved = Math.random() < approvalChance;
        const responseAt = new Date().toISOString();

        if (approved) {
          let coverageRate = 0.62 + Math.random() * 0.2;
          if (testCount === 0) coverageRate += 0.08;
          if (testCount > 2) coverageRate -= 0.05;
          if (testCount > 4) coverageRate -= 0.08;
          if (bill.total > 200) coverageRate -= 0.06;
          if (consultationFee > CONSULT_FEE) coverageRate -= 0.03;
          coverageRate = Math.max(0.5, Math.min(0.9, coverageRate));

          const coveragePercent = Math.round(coverageRate * 100);
          const approvedAmount = +(bill.total * coverageRate).toFixed(2);
          set((s) => ({
            claims: s.claims.map((c) =>
              c.id === claimId
                ? { ...c, status: "approved", approvedAmount, responseAt, rejectionReason: undefined }
                : c
            ),
          }));
          get().log({
            type: "CLAIM_APPROVED",
            billId: bill.id,
            claimId,
            patientId: bill.patientId,
            message: `CNS approved claim at ${coveragePercent}% coverage`,
          });
          return;
        }

        const reasons = ["Service not covered", "Exceeded coverage limit", "Invalid billing code", "Missing required data"];
        const weightedReasons = [
          ...(!hasRequiredData ? ["Missing required data", "Missing required data"] : []),
          ...(bill.total > 200 ? ["Exceeded coverage limit", "Exceeded coverage limit"] : []),
          ...(testCount > 4 ? ["Service not covered"] : []),
          ...reasons,
        ];
        const rejectionReason = weightedReasons[Math.floor(Math.random() * weightedReasons.length)];
        set((s) => ({
          claims: s.claims.map((c) =>
            c.id === claimId
              ? { ...c, status: "rejected", approvedAmount: 0, responseAt, rejectionReason }
              : c
          ),
        }));
        get().log({
          type: "CLAIM_REJECTED",
          billId: bill.id,
          claimId,
          patientId: bill.patientId,
          message: `CNS rejected claim: ${rejectionReason}`,
        });
      },

      log: (l) =>
        set((s) => ({
          logs: [{ ...l, id: id("l"), timestamp: new Date().toISOString() }, ...s.logs].slice(0, 200),
        })),

      reset: () =>
        set({
          patients: seedPatients, appointments: [], consultations: [],
          bills: [], claims: [], logs: [], tokenCounter: 1, opCounter: 1, mrCounter: 10003,
        }),
    }),
    {
      name: "luxe-clinic-store-v1",
      onRehydrateStorage: () => (state) => {
        if (state?.patients) {
          state.patients = state.patients.map((p: Patient) => ({
            ...p,
            patientType: normalizePatientType(p.patientType),
          }));
        }
      },
    }
  )
);

export const computeBillPreview = (testCount: number) => {
  const total = CONSULT_FEE + testCount * TEST_COST;
  return { total, cnsCovers: total * CNS_COVERAGE, patientPays: total * (1 - CNS_COVERAGE) };
};

export const computeBillClaimAmounts = (bill: Bill, claim?: Claim) => {
  const expectedCoverage = +bill.cnsCovers.toFixed(2);
  const finalApprovedAmount = claim?.status === "approved" ? +(claim.approvedAmount || 0).toFixed(2) : 0;
  const patientDue =
    claim?.status === "approved"
      ? +Math.max(bill.total - finalApprovedAmount, 0).toFixed(2)
      : +bill.total.toFixed(2);

  const claimStatus = claim?.status || "draft";
  const claimMessage =
    claimStatus === "approved"
      ? `CNS approved \u20ac${finalApprovedAmount.toFixed(2)}`
      : claimStatus === "rejected"
        ? `Claim rejected: ${claim?.rejectionReason || "No reason provided"}`
        : "Waiting for CNS approval";

  return {
    claim,
    claimStatus,
    expectedCoverage,
    finalApprovedAmount,
    patientDue,
    claimMessage,
  };
};

export { CONSULT_FEE, TEST_COST, CNS_COVERAGE };
