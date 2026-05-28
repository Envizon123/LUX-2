import { useClinic } from "@/store/clinicStore";
import { Bill, PaymentMethod } from "@/shared/types";

export const billingService = {
  getBills: async (): Promise<Bill[]> => {
    return useClinic.getState().bills;
  },

  generate: (consultationId: string, testCount: number): Bill => {
    return useClinic.getState().generateBill(consultationId, testCount);
  },

  recordPayment: (billId: string, amount: number, method: PaymentMethod): void => {
    useClinic.getState().recordPayment(billId, amount, method);
  },
};

export default billingService;
