import { useClinic } from "@/store/clinicStore";
import { Claim, ClaimStatus } from "@/shared/types";

export const claimsService = {
  getClaims: async (): Promise<Claim[]> => {
    return useClinic.getState().claims;
  },

  create: (billId: string): Claim => {
    return useClinic.getState().createClaim(billId);
  },

  submit: (claimId: string): void => {
    useClinic.getState().submitClaim(claimId);
  },

  updateStatus: (claimId: string, status: ClaimStatus): void => {
    useClinic.getState().updateClaimStatus(claimId, status);
  },

  setApprovedAmount: (claimId: string, amount: number): void => {
    useClinic.getState().setApprovedAmount(claimId, amount);
  },

  process: async (claimId: string): Promise<void> => {
    return useClinic.getState().processClaim(claimId);
  },
};

export default claimsService;
