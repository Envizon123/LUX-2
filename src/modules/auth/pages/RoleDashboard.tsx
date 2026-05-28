import { useClinic } from "@/store/clinicStore";
import Dashboard from "@/modules/admin/pages/Dashboard";
import DoctorDashboard from "@/modules/doctor/pages/DoctorDashboard";
import AdminDashboard from "@/modules/admin/pages/AdminDashboard";

export default function RoleDashboard() {
  const role = useClinic((s) => s.user?.role);
  if (role === "doctor") return <DoctorDashboard />;
  if (role === "admin") return <AdminDashboard />;
  return <Dashboard />; // front office keeps existing dashboard
}
