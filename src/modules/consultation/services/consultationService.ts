import { useClinic } from "@/store/clinicStore";
import { Consultation } from "@/shared/types";

export const consultationService = {
  getConsultations: async (): Promise<Consultation[]> => {
    return useClinic.getState().consultations;
  },

  create: async (data: Omit<Consultation, "id" | "createdAt" | "signed">): Promise<Consultation> => {
    return useClinic.getState().createConsultation(data);
  },

  update: async (id: string, patch: Partial<Consultation>): Promise<void> => {
    useClinic.getState().updateConsultation(id, patch);
  },

  generateSons: (id: string): any => {
    return useClinic.getState().generateSons(id);
  },

  sign: (id: string): void => {
    useClinic.getState().signConsultation(id);
  },

  markUploadedToCns: (id: string): void => {
    useClinic.getState().markCns(id);
  },

  markUploadedToDsp: (id: string): void => {
    useClinic.getState().markDsp(id);
  },

  markSentWhatsapp: (id: string): void => {
    useClinic.getState().markWhatsapp(id);
  },
};

export default consultationService;
