import { RouteObject } from "react-router-dom";
import Login from "./pages/Login";
import RoleDashboard from "./pages/RoleDashboard";

export const authRoutes: RouteObject[] = [
  {
    path: "login",
    element: <Login />,
  },
  {
    path: "",
    element: <RoleDashboard />,
  },
];

export default authRoutes;
