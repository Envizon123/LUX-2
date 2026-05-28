export type Role = "admin" | "doctor" | "frontoffice";

export type QueueStatus = "Waiting" | "Calling" | "In Progress" | "Completed" | "Cancelled";
export type PaymentStatus = "Pending" | "Partial" | "Paid";
export type PaymentMethod = "Cash" | "Card" | "Bank Transfer (SEPA)" | "Apple Pay" | "Google Pay";
export type ClaimStatus = "draft" | "submitted" | "pending" | "approved" | "rejected";

export interface User {
  username: string;
  role: Role;
  name: string;
}

export type DspStatus = "none" | "not_verified" | "not_connected" | "connected";

export interface DspConsentEvent {
  at: string;
  action: "ID_ENTERED" | "VERIFIED" | "ACCESS_REQUESTED" | "PATIENT_APPROVED" | "REVOKED";
  by: string;
}

export type CnsStatus = "verified" | "not_verified";
export type InsuranceStatus = "unknown" | "active" | "inactive";

export interface Patient {
  id: string;
  mrNumber: string;
  name: string;
  dob: string;
  gender: "Male" | "Female" | "Other";
  mobile: string;
  address: string;
  patientType: "new" | "existing";
  createdAt: string;
  cnsStatus: CnsStatus;
  insuranceStatus: InsuranceStatus;
  cnsNumber?: string;
  email?: string;
  nationality?: string;
  bloodGroup?: string;
  allergies?: string[];
  chronicConditions?: string[];
  insuranceProvider?: string;
  primaryDoctor?: string;
  emergencyContact?: string;
  healthStatus?: "Stable" | "Monitoring" | "Needs Attention" | "Critical" | "Recovered";
  lastVisit?: string;
  nextFollowUp?: string;
  monitoringFrequency?: string;
  riskLevel?: "low" | "medium" | "high" | "critical";
  notes?: string;
  // DSP (eSanté) lifecycle
  dspId?: string;
  dspStatus: DspStatus;
  dspVerifiedName?: string;
  dspConsentAt?: string;
  dspEvents?: DspConsentEvent[];
}

export interface Vitals {
  bp?: string;
  pulse?: string;
  temperature?: string;
  weight?: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  opNumber: string;
  token: number;
  doctor: string;
  scheduledAt: string;
  status: QueueStatus;
  source: "Manual" | "Doctena";
  vitals?: Vitals;
  bufferMinutes?: number;
  consultationFee?: number;
  feeMethod?: PaymentMethod;
  feePaidAt?: string;
  feeReceiptNo?: string;
}

export interface Prescription {
  medicine: string;
  dose: string;
  frequency: string;
  duration: string;
}

export interface TerminologyEntry {
  code: string;
  codingSystem: "ICD-10" | "LOINC" | string;
  name: string;
  category?: string;
}

export interface Consultation {
  id: string;
  appointmentId: string;
  patientId: string;
  doctor: string;
  disease: string;
  // Legacy single-value fields (kept for backward compatibility)
  chiefComplaint: string;
  chiefComplaintTerm?: TerminologyEntry;
  diagnosis: string;
  diagnosisTerm?: TerminologyEntry;
  // New multi-select terminology arrays (EHR-style)
  chiefComplaints?: TerminologyEntry[];
  diagnoses?: TerminologyEntry[];
  treatments?: TerminologyEntry[];
  symptoms: string[];
  medicines: Prescription[];
  tests: string[];
  labTests?: TerminologyEntry[];
  advice: string;
  followUp: string;
  signed: boolean;
  signedAt?: string;
  sonsJson?: any;
  sentToCns?: boolean;
  sentToDsp?: boolean;
  whatsappSent?: boolean;
  createdAt: string;
}

export interface BillItem {
  label: string;
  amount: number;
}

export interface Bill {
  id: string;
  consultationId: string;
  patientId: string;
  items: BillItem[];
  total: number;
  cnsCovers: number;
  patientPays: number;
  paid: number;
  status: PaymentStatus;
  method?: PaymentMethod;
  diagnosisCode?: string;
  diagnosisName?: string;
  diagnosisCategory?: string;
  icd10Code?: string;
  createdAt: string;
}

export interface Claim {
  id: string;
  billId: string;
  status: ClaimStatus;
  submittedAt?: string;
  responseAt?: string;
  approvedAmount?: number;
  rejectionReason?: string;
  diagnosisCode?: string;
  diagnosisName?: string;
}

export interface ComplianceLog {
  id: string;
  type:
    | "SONS_GENERATED"
    | "SONS_SIGNED"
    | "DSP_UPLOAD"
    | "CNS_SUBMIT"
    | "WHATSAPP_SENT"
    | "DSP_ACCOUNT_CREATED"
    | "DSP_ID_VERIFIED"
    | "DSP_ACCESS_REQUESTED"
    | "DSP_CONSENT_GRANTED"
    | "DSP_CONSENT_REVOKED"
    | "CLAIM_CREATED"
    | "CLAIM_SUBMITTED"
    | "CLAIM_STATUS_UPDATED"
    | "CLAIM_APPROVED_AMOUNT_SET"
    | "CLAIM_SENT_TO_CNS"
    | "CLAIM_PENDING"
    | "CLAIM_APPROVED"
    | "CLAIM_REJECTED"
    | "PAYMENT_RECORDED";
  consultationId?: string;
  patientId?: string;
  billId?: string;
  claimId?: string;
  message: string;
  timestamp: string;
}

export interface DiseaseTemplate {
  name: string;
  symptoms: string[];
  tests: string[];
  medicines: Prescription[];
}
