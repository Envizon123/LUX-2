import { RouteObject } from "react-router-dom";
import Notifications from "./pages/Notifications";

export const notificationsRoutes: RouteObject[] = [
  {
    path: "notifications",
    element: <Notifications />,
  },
];

export default notificationsRoutes;
