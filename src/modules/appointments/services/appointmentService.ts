import { useClinic } from "@/store/clinicStore";
import { Appointment, QueueStatus, PaymentMethod, Vitals } from "@/shared/types";

export const appointmentService = {
  getAppointments: async (): Promise<Appointment[]> => {
    return useClinic.getState().appointments;
  },

  create: async (patientId: string, doctor: string, date: string, source: "Manual" | "Doctena" = "Manual"): Promise<Appointment> => {
    return useClinic.getState().createAppointment(patientId, doctor, date, source);
  },

  createPaid: async (patientId: string, doctor: string, date: string, fee: number, method: PaymentMethod): Promise<Appointment> => {
    return useClinic.getState().createPaidAppointment(patientId, doctor, date, fee, method);
  },

  updateStatus: async (id: string, status: QueueStatus): Promise<void> => {
    useClinic.getState().setAppointmentStatus(id, status);
  },

  updateVitals: async (id: string, vitals: Vitals): Promise<void> => {
    useClinic.getState().setVitals(id, vitals);
  },

  addDelayBuffer: async (id: string, minutes: number): Promise<void> => {
    useClinic.getState().addBuffer(id, minutes);
  },
};

export default appointmentService;
