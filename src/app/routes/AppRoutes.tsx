import { Route, Routes } from "react-router-dom";
import Protected from "./Protected";

// Auth
import Login from "@/modules/auth/pages/Login";
import RoleDashboard from "@/modules/auth/pages/RoleDashboard";
import NotFound from "@/modules/auth/pages/NotFound";

// Admin
import Admin from "@/modules/admin/pages/Admin";
import Integrations from "@/modules/admin/pages/Integrations";
import Logs from "@/modules/admin/pages/Logs";

// Doctor
import DoctorPatients from "@/modules/doctor/pages/DoctorPatients";
import DspManager from "@/modules/doctor/pages/DspManager";

// Patient
import Patients from "@/modules/patient/pages/Patients";
import PatientDashboardPage from "@/modules/patient/pages/PatientDashboardPage";

// Appointments
import Appointments from "@/modules/appointments/pages/Appointments";
import Queue from "@/modules/appointments/pages/Queue";
import TVDisplay from "@/modules/appointments/pages/TVDisplay";

// Consultation
import Consultation from "@/modules/consultation/pages/Consultation";
import Prescription from "@/modules/consultation/pages/Prescription";
import PrescriptionsDashboardPage from "@/modules/consultation/pages/Prescriptions";
import PrescriptionCreatePage from "@/modules/consultation/pages/PrescriptionCreate";
import PrescriptionPreviewPage from "@/modules/consultation/pages/PrescriptionPreviewPage";
import PrescriptionPrintPage from "@/modules/consultation/pages/PrescriptionPrint";
import PrescriptionPdfPage from "@/modules/consultation/pages/PrescriptionPdf";

// Billing
import Payments from "@/modules/billing/pages/Payments";
import Billing from "@/modules/billing/pages/Billing";

// Claims
import Claims from "@/modules/claims/pages/Claims";

// Documents
import Documents from "@/modules/documents/pages/Documents";

// Notifications
import Notifications from "@/modules/notifications/pages/Notifications";

// Compliance
import Compliance from "@/modules/compliance/pages/Compliance";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Protected />}>
        <Route path="/" element={<RoleDashboard />} />

        {/* Front office */}
        <Route path="/patients" element={<Patients />} />
        <Route path="/appointments" element={<Appointments />} />
        <Route path="/queue" element={<Queue />} />
        <Route path="/payments" element={<Payments />} />
        <Route path="/claims" element={<Claims />} />
        <Route path="/logs" element={<Logs />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/tv" element={<TVDisplay />} />

        {/* Doctor */}
        <Route path="/doctor/patients" element={<DoctorPatients />} />
        <Route path="/prescription/:id" element={<Prescription />} />
        <Route path="/prescriptions" element={<PrescriptionsDashboardPage />} />
        <Route path="/prescriptions/create" element={<PrescriptionCreatePage />} />
        <Route path="/prescriptions/preview" element={<PrescriptionPreviewPage />} />
        <Route path="/prescriptions/print" element={<PrescriptionPrintPage />} />
        <Route path="/prescriptions/pdf" element={<PrescriptionPdfPage />} />
        <Route path="/patient-dashboard" element={<PatientDashboardPage />} />
        <Route path="/dsp" element={<DspManager />} />
        <Route path="/compliance" element={<Compliance />} />
        <Route path="/documents" element={<Documents />} />

        {/* Admin */}
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/users" element={<Admin />} />
        <Route path="/admin/doctors" element={<Admin />} />
        <Route path="/admin/medicines" element={<Admin />} />
        <Route path="/admin/settings" element={<Admin />} />
        <Route path="/admin/compliance" element={<Compliance />} />
        <Route path="/admin/integrations" element={<Integrations />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
