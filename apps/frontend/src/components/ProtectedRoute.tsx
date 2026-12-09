// Imports a dependency used by this component.
import { Navigate, useLocation } from "react-router-dom";
// Imports a dependency used by this component.
import type { ReactNode } from "react";
// Imports a dependency used by this component.
import { useAuthStore } from "../store/authStore";

// Declares this component value or its supporting type.
export const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  // Declares this component value or its supporting type.
  const token = useAuthStore((state) => state.token);
  // Declares this component value or its supporting type.
  const location = useLocation();

  if (!token) return /* Describes this element and its attributes within the view. */<Navigate to="/login" replace state={{ from: location }} />;
  return <>{/* Evaluates the dynamic content for this view. */}{children}</>;
// Closes the surrounding component expression.
};
