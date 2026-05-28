import { RouteObject } from "react-router-dom";
import Appointments from "./pages/Appointments";
import Queue from "./pages/Queue";
import TVDisplay from "./pages/TVDisplay";

export const appointmentRoutes: RouteObject[] = [
  {
    path: "appointments",
    element: <Appointments />,
  },
  {
    path: "queue",
    element: <Queue />,
  },
  {
    path: "tv",
    element: <TVDisplay />,
  },
];

export default appointmentRoutes;
