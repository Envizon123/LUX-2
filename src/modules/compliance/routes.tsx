import { RouteObject } from "react-router-dom";
import Compliance from "./pages/Compliance";

export const complianceRoutes: RouteObject[] = [
  {
    path: "compliance",
    element: <Compliance />,
  },
];

export default complianceRoutes;
