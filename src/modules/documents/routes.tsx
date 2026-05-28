import { RouteObject } from "react-router-dom";
import Documents from "./pages/Documents";

export const documentsRoutes: RouteObject[] = [
  {
    path: "documents",
    element: <Documents />,
  },
];

export default documentsRoutes;
