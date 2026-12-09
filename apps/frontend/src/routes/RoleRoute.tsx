// Imports a dependency used by this component.
import { Navigate } from "react-router-dom";
// Imports a dependency used by this component.
import type { ReactNode } from "react";
// Imports a dependency used by this component.
import { useAuthStore } from "../store/authStore";

// Declares this component value or its supporting type.
type Role = "SYSTEM_ADMIN" | "CLIENT" | "CUSTOMER";

// Declares this component value or its supporting type.
export const RoleRoute = ({
  // Performs the next step in this component’s behavior.
  children,
  // Performs the next step in this component’s behavior.
  allowedRoles,
// Closes the surrounding component expression.
}: {
  // Performs the next step in this component’s behavior.
  children: ReactNode;
  // Performs the next step in this component’s behavior.
  allowedRoles: Role[];
// Closes the surrounding component expression.
}) => {
  // Declares this component value or its supporting type.
  const token = useAuthStore((state) => state.token);
  // Declares this component value or its supporting type.
  const user = useAuthStore((state) => state.user);

  if (!token) return /* Describes this element and its attributes within the view. */<Navigate to="/login" replace />;
  if (!user || !allowedRoles.includes(user.role)) return /* Describes this element and its attributes within the view. */<Navigate to="/movies" replace />;

  return <>{/* Evaluates the dynamic content for this view. */}{children}</>;
// Closes the surrounding component expression.
};