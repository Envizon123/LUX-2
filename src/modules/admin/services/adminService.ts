import { useClinic } from "@/store/clinicStore";

export const adminService = {
  getLogs: async () => {
    return useClinic.getState().logs;
  },

  resetDatabase: async () => {
    useClinic.getState().reset();
  },

  getClinicInfo: () => {
    return {
      title: "Lux Clinic",
      tagline: "Intelligent Healthcare OS",
      status: "online",
    };
  },
};

export default adminService;
