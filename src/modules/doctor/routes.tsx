import { RouteObject } from "react-router-dom";
import DoctorPatients from "./pages/DoctorPatients";
import DspManager from "./pages/DspManager";

export const doctorRoutes: RouteObject[] = [
  {
    path: "doctor/patients",
    element: <DoctorPatients />,
  },
  {
    path: "dsp",
    element: <DspManager />,
  },
];

export default doctorRoutes;
