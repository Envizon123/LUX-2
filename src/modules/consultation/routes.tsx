import { RouteObject } from "react-router-dom";
import Consultation from "./pages/Consultation";
import Prescription from "./pages/Prescription";
import PrescriptionsDashboardPage from "./pages/Prescriptions";
import PrescriptionCreatePage from "./pages/PrescriptionCreate";
import PrescriptionPreviewPage from "./pages/PrescriptionPreviewPage";
import PrescriptionPrintPage from "./pages/PrescriptionPrint";
import PrescriptionPdfPage from "./pages/PrescriptionPdf";

export const consultationRoutes: RouteObject[] = [
  {
    path: "prescription/:id",
    element: <Prescription />,
  },
  {
    path: "prescriptions",
    element: <PrescriptionsDashboardPage />,
  },
  {
    path: "prescriptions/create",
    element: <PrescriptionCreatePage />,
  },
  {
    path: "prescriptions/preview",
    element: <PrescriptionPreviewPage />,
  },
  {
    path: "prescriptions/print",
    element: <PrescriptionPrintPage />,
  },
  {
    path: "prescriptions/pdf",
    element: <PrescriptionPdfPage />,
  },
  // Default doctor route maps directly to Consultation list/dashboard
  {
    path: "consultations",
    element: <Consultation />,
  },
];

export default consultationRoutes;
