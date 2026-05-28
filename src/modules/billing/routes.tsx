import { RouteObject } from "react-router-dom";
import Billing from "./pages/Billing";
import Payments from "./pages/Payments";

export const billingRoutes: RouteObject[] = [
  {
    path: "payments",
    element: <Payments />,
  },
  {
    path: "billing",
    element: <Billing />,
  },
];

export default billingRoutes;
