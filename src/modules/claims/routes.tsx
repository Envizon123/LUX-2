import { RouteObject } from "react-router-dom";
import Claims from "./pages/Claims";

export const claimsRoutes: RouteObject[] = [
  {
    path: "claims",
    element: <Claims />,
  },
];

export default claimsRoutes;
