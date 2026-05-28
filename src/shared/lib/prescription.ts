import { z } from "zod";

export const prescriptionTypeOptions = [
  { value: "general", label: "General Medicine" },
  { value: "dietetic", label: "Dietetic Treatment" },
  { value: "specialist", label: "Specialist Referral" },
  { value: "homecare", label: "Home Care" },
  { value: "laboratory", label: "Laboratory" },
  { value: "imaging", label: "Imaging" },
  { value: "custom", label: "Custom" },
];

export const treatmentTypeOptions = [
  "Initial Consultation",
  "Follow-up Consultation",
  "Chronic Care",
  "Acute Care",
] as const;

const PrescribedMedicine = z.object({
  name: z.string().min(1),
  dosage: z.string().optional(),
  frequency: z.string().optional(),
  duration: z.string().optional(),
  instructions: z.string().optional(),
});

export const prescriptionSchema = z.object({
  clinic: z.object({
    logo: z.string().optional(),
    name: z.string().min(2, "Clinic name is required"),
    specialty: z.string().optional(),
    address: z.string().optional(),
    postalCode: z.string().optional(),
    city: z.string().optional(),
    country: z.string().default("Luxembourg"),
    phone: z.string().optional(),
    fax: z.string().optional(),
    email: z.string().email("Email is invalid").optional(),
    website: z.string().optional(),
  }),
  doctor: z.object({
    fullName: z.string().min(2, "Doctor full name is required"),
    professionalCode: z.string().optional(),
    specialty: z.string().optional(),
    licenseNumber: z.string().optional(),
    digitalSignature: z.string().optional(),
    stamp: z.string().optional(),
  }),
  patient: z.object({
    cnsNumber: z.string().optional(),
    firstName: z.string().min(1, "Patient first name is required"),
    lastName: z.string().min(1, "Patient last name is required"),
    dateOfBirth: z.string().optional(),
    gender: z.enum(["Female", "Male", "Other"]).optional(),
    address: z.string().optional(),
    postalCode: z.string().optional(),
    city: z.string().optional(),
    phone: z.string().optional(),
    email: z.string().email("Email is invalid").optional(),
    insuranceNumber: z.string().optional(),
  }),
  details: z.object({
    prescriptionNumber: z.string().optional(),
    issueDate: z.string().optional(),
    expirationDate: z.string().optional(),
    placeOfIssue: z.string().default("Luxembourg"),
    prescriptionType: z.enum([
      "general",
      "dietetic",
      "specialist",
      "homecare",
      "laboratory",
      "imaging",
      "custom",
    ]),
    customType: z.string().optional(),
  }),
  treatmentTypes: z.array(z.string()).optional(),
  medical: z.object({
    chiefComplaint: z.string().optional(),
    diagnosis: z.string().optional(),
    clinicalNotes: z.string().optional(),
    internalCode: z.string().optional(),
    icdCode: z.string().optional(),
    prescribedMedicines: z.array(PrescribedMedicine).optional(),
    testsRequested: z.object({
      blood: z.boolean().optional(),
      urine: z.boolean().optional(),
      xray: z.boolean().optional(),
      mri: z.boolean().optional(),
      ct: z.boolean().optional(),
      ecg: z.boolean().optional(),
      ultrasound: z.boolean().optional(),
      other: z.string().optional(),
    }).optional(),
    treatmentAdvice: z.string().optional(),
    doctorNotes: z.string().optional(),
  }),
  followUp: z.object({
    reviewAfter: z.string().optional(),
    nextAppointmentDate: z.string().optional(),
    emergencyInstructions: z.string().optional(),
  }).optional(),
  signatures: z.object({
    doctorSignature: z.string().optional(),
    clinicStamp: z.string().optional(),
    providerSignature: z.string().optional(),
  }),
  privacyNotice: z.string().optional(),
});

export type PrescriptionDraft = z.infer<typeof prescriptionSchema>;

export const emptyAdminSession = {
  date: "",
  sessionNumber: "",
  quantity: "",
  notes: "",
  providerSignature: "",
};

export const defaultPrescriptionDraft: PrescriptionDraft = {
  clinic: {
    logo: "",
    name: "Cabinet Médical Luxembourg",
    specialty: "General Medicine",
    address: "12 Rue des Bains",
    postalCode: "L-1212",
    city: "Luxembourg",
    country: "Luxembourg",
    phone: "+352 27 00 00 11",
    fax: "+352 27 00 00 12",
    email: "contact@cabinet-lux.lu",
    website: "www.cabinet-lux.lu",
  },
  doctor: {
    fullName: "Dr. Marc Weber",
    professionalCode: "DOC-3481",
    specialty: "General Practitioner",
    licenseNumber: "LP-2025-003",
    digitalSignature: "",
    stamp: "",
  },
  patient: {
    cnsNumber: "1989051234567",
    firstName: "Sophie",
    lastName: "Lambert",
    dateOfBirth: "1989-05-12",
    gender: "Female",
    address: "4 Rue de Bonnevoie",
    postalCode: "L-1260",
    city: "Luxembourg",
    phone: "+352 661 110 220",
    email: "sophie.lambert@example.com",
    insuranceNumber: "INS-604-998-01",
  },
  details: {
    prescriptionNumber: "RX-2026-314",
    issueDate: new Date().toISOString().slice(0, 10),
    expirationDate: "",
    placeOfIssue: "Luxembourg",
    prescriptionType: "general",
    customType: "",
  },
  treatmentTypes: ["Initial Consultation"],
  medical: {
    chiefComplaint: "Lower back pain",
    diagnosis: "Lumbar strain",
    clinicalNotes: "Patient presents with acute low back pain likely mechanical in origin.",
    internalCode: "INT-210",
    icdCode: "M54.5",
    prescribedMedicines: [
      { name: "Paracetamol 500mg", dosage: "1 tablet", frequency: "Twice daily", duration: "5 days", instructions: "After meals" },
    ],
    testsRequested: {
      blood: false,
      urine: false,
      xray: false,
      mri: false,
      ct: false,
      ecg: false,
      ultrasound: false,
      other: "",
    },
    treatmentAdvice: "Rest as needed, avoid heavy lifting, apply heat and follow analgesic regimen.",
    doctorNotes: "Reassess if no improvement in 7 days.",
  },
  followUp: {
    reviewAfter: "7 days",
    nextAppointmentDate: "",
    emergencyInstructions: "Seek urgent care for worsening pain, fever, or neurological symptoms.",
  },
  signatures: {
    doctorSignature: "",
    clinicStamp: "",
    providerSignature: "",
  },
  privacyNotice: "Données médicales confidentielles. Document réservé à usage interne et patient conformément au RGPD.",
};

export const STORAGE_KEY = "luxe-prescription-draft-v1";

export const loadPrescriptionDraft = (): PrescriptionDraft => {
  if (typeof window === "undefined") return defaultPrescriptionDraft;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultPrescriptionDraft;
    const parsed = JSON.parse(raw);
    const result = prescriptionSchema.safeParse(parsed);
    if (result.success) return result.data;
    return defaultPrescriptionDraft;
  } catch {
    return defaultPrescriptionDraft;
  }
};

export const savePrescriptionDraft = (value: PrescriptionDraft) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
};

export const clearPrescriptionDraft = () => {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
};
