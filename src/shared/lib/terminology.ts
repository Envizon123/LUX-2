import complaintsData from "../../snomed/complaints.json";
import diagnosisData from "../../snomed/diagnosis.json";
import diseasesData from "../../snomed/diseases.json";
import labTestsData from "../../snomed/lab_tests.json";

export interface TerminologyEntry {
  code: string;
  codingSystem: "ICD-10" | "LOINC" | string;
  name: string;
  category?: string;
}

const normalize = (value: string) => value.trim().toLowerCase();

const doSearchList = (list: TerminologyEntry[], query: string, limit = 8) => {
  const normalized = normalize(query);
  if (!normalized) return list.slice(0, limit);
  return list
    .filter((item) =>
      item.name.toLowerCase().includes(normalized) || item.code.toLowerCase().includes(normalized)
    )
    .slice(0, limit);
};

const findDiseaseByCode = (code?: string) => {
  if (!code) return undefined;
  return diseasesData.diseases.find((item) => item.code === code);
};

const normalizeSource = (item: any): TerminologyEntry => ({
  code: item.code,
  codingSystem: item.coding_system,
  name: item.name,
  category: item.category,
});

export const complaints: TerminologyEntry[] = complaintsData.complaints.map(normalizeSource);
export const diagnoses: TerminologyEntry[] = diagnosisData.diagnosis.map((item) => ({
  ...normalizeSource(item),
  category: findDiseaseByCode(item.code)?.category,
}));
export const diseases: TerminologyEntry[] = diseasesData.diseases.map(normalizeSource);
export const labTests: TerminologyEntry[] = labTestsData.lab_tests.map(normalizeSource);

export const searchList = (list: TerminologyEntry[], query: string, limit = 8) => doSearchList(list, query, limit);
export const searchComplaints = (query: string) => doSearchList(complaints, query);
export const searchDiagnoses = (query: string) => doSearchList(diagnoses, query);
export const searchLabTests = (query: string) => doSearchList(labTests, query);

export const formatTerminologyLabel = (item: TerminologyEntry) => `${item.name} (${item.code})`;
export const buildLabel = formatTerminologyLabel;

export const resolveTerminologyEntry = (
  query: string,
  defaultSystem: "ICD-10" | "LOINC" | string = "ICD-10"
): TerminologyEntry => ({
  code: `CUSTOM-${Date.now()}`,
  codingSystem: defaultSystem,
  name: query.trim(),
});
