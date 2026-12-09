import { Navigate, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuthStore } from "../store/authStore";

export const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const token = useAuthStore((state) => state.token);
  const location = useLocation();

  if (!token) return /* Describes this element and its attributes within the view. */<Navigate to="/login" replace state={{ from: location }} />;
  return <>{/* Evaluates the dynamic content for this view. */}{children}</>;
};
