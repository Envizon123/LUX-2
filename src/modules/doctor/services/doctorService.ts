import { useClinic } from "@/store/clinicStore";

export const doctorService = {
  createDspAccount: (patientId: string) => {
    useClinic.getState().dspCreateAccount(patientId);
  },

  verifyDspId: async (patientId: string) => {
    return useClinic.getState().dspVerifyId(patientId);
  },

  requestDspAccess: (patientId: string) => {
    useClinic.getState().dspRequestAccess(patientId);
  },

  approveConsent: (patientId: string) => {
    useClinic.getState().dspApproveConsent(patientId);
  },

  revokeConsent: (patientId: string) => {
    useClinic.getState().dspRevokeConsent(patientId);
  },
};

export default doctorService;
