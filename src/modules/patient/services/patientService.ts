import { useClinic } from "@/store/clinicStore";
import { Patient } from "@/shared/types";

export const patientService = {
  getPatients: async (): Promise<Patient[]> => {
    return useClinic.getState().patients;
  },

  addPatient: async (data: any): Promise<Patient> => {
    return useClinic.getState().addPatient(data);
  },

  findByName: (name: string, dob: string): Patient | undefined => {
    return useClinic.getState().findPatientByName(name, dob);
  },
};

export default patientService;
