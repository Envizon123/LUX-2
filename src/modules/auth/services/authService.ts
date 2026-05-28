import { useClinic } from "@/store/clinicStore";

export const authService = {
  login: async (username: string, pass: string) => {
    // Simulates an API latency
    await new Promise((r) => setTimeout(r, 450));
    return useClinic.getState().login(username, pass);
  },

  logout: async () => {
    useClinic.getState().logout();
  },

  getCurrentUser: () => {
    return useClinic.getState().user;
  },
};

export default authService;
