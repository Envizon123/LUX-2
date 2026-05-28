import { useClinic } from "@/store/clinicStore";

export const complianceService = {
  getComplianceLogs: async () => {
    return useClinic.getState().logs.filter((l) =>
      ["SONS_SIGNED", "DSP_UPLOAD", "CNS_SUBMIT"].includes(l.type)
    );
  },

  logAuditEvent: (type: any, message: string, patientId?: string) => {
    useClinic.getState().log({ type, message, patientId });
  },
};

export default complianceService;
