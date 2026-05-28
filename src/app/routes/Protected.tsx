import { Navigate, Outlet } from "react-router-dom";
import { useClinic } from "@/store/clinicStore";
import AdminLayout from "@/app/layouts/AdminLayout";
import DoctorLayout from "@/app/layouts/DoctorLayout";
import FrontDeskLayout from "@/app/layouts/FrontDeskLayout";
import PatientLayout from "@/app/layouts/PatientLayout";

export default function Protected() {
  const user = useClinic((s) => s.user);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Dynamically map layout based on authenticated user role
  switch (user.role) {
    case "doctor":
      return (
        <DoctorLayout>
          <Outlet />
        </DoctorLayout>
      );
    case "admin":
      return (
        <AdminLayout>
          <Outlet />
        </AdminLayout>
      );
    case "frontoffice":
      return (
        <FrontDeskLayout>
          <Outlet />
        </FrontDeskLayout>
      );
    default:
      return (
        <PatientLayout>
          <Outlet />
        </PatientLayout>
      );
  }
}
