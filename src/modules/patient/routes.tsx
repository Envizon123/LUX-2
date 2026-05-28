import { RouteObject } from "react-router-dom";
import Patients from "./pages/Patients";
import PatientDashboardPage from "./pages/PatientDashboardPage";

export const patientRoutes: RouteObject[] = [
  {
    path: "patients",
    element: <Patients />,
  },
  {
    path: "patient-dashboard",
    element: <PatientDashboardPage />,
  },
];

export default patientRoutes;
