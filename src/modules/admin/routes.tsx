import { RouteObject } from "react-router-dom";
import Admin from "./pages/Admin";
import Integrations from "./pages/Integrations";
import Logs from "./pages/Logs";

export const adminRoutes: RouteObject[] = [
  {
    path: "admin",
    element: <Admin />,
  },
  {
    path: "admin/users",
    element: <Admin />,
  },
  {
    path: "admin/doctors",
    element: <Admin />,
  },
  {
    path: "admin/medicines",
    element: <Admin />,
  },
  {
    path: "admin/settings",
    element: <Admin />,
  },
  {
    path: "admin/integrations",
    element: <Integrations />,
  },
  {
    path: "logs",
    element: <Logs />,
  },
];

export default adminRoutes;
