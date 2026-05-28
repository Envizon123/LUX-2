export const notificationsService = {
  sendWhatsAppRemind: async (patientId: string, message: string) => {
    await new Promise((r) => setTimeout(r, 600));
    return { ok: true, status: "sent" };
  },

  getReminders: async () => {
    return [
      { id: "rem-1", patientName: "Sophie Lambert", type: "Appointment Review", status: "Delivered", date: "2026-05-27" },
    ];
  },
};

export default notificationsService;
