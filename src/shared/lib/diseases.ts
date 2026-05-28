import { DiseaseTemplate } from "../types";

export const DISEASES: Record<string, DiseaseTemplate> = {
  Fever: {
    name: "Fever",
    symptoms: ["High temperature", "Chills", "Headache", "Body ache"],
    tests: ["Complete Blood Count (CBC)", "Malaria smear", "Dengue NS1"],
    medicines: [
      { medicine: "Paracetamol 500mg", dose: "1 tab", frequency: "TID", duration: "3 days" },
      { medicine: "ORS sachet", dose: "1 sachet", frequency: "After loose stools", duration: "As needed" },
    ],
  },
  Diabetes: {
    name: "Diabetes",
    symptoms: ["Polyuria", "Polydipsia", "Weight loss", "Fatigue"],
    tests: ["Fasting glucose", "HbA1c", "Lipid profile", "Renal function"],
    medicines: [
      { medicine: "Metformin 500mg", dose: "1 tab", frequency: "BID", duration: "30 days" },
      { medicine: "Glimepiride 1mg", dose: "1 tab", frequency: "OD", duration: "30 days" },
    ],
  },
  Hypertension: {
    name: "Hypertension",
    symptoms: ["Headache", "Dizziness", "Blurred vision", "Chest discomfort"],
    tests: ["ECG", "Echocardiogram", "Lipid profile", "Renal function"],
    medicines: [
      { medicine: "Amlodipine 5mg", dose: "1 tab", frequency: "OD", duration: "30 days" },
      { medicine: "Telmisartan 40mg", dose: "1 tab", frequency: "OD", duration: "30 days" },
    ],
  },
};

export const DISEASE_LIST = Object.keys(DISEASES);
