// Adds the next value or expression to the surrounding configuration.
"use client";

// Imports a dependency used by this module.
import { ReactNode } from "react";

// Declares the interface field or option in the current structure.
interface ButtonProps {
  // Sets the children property in the surrounding object or type.
  children: ReactNode;
  // Adds the next value or expression to the surrounding configuration.
  className?: string;
  // Sets the appName property in the surrounding object or type.
  appName: string;
// Closes the current block, expression, or collection.
}

// Initializes Button for the surrounding logic.
export const Button = ({ children, className, appName }: ButtonProps) => {
// Renders a button with forwarded className, a greeting click handler based on appName, and caller-provided children.
  return (
    <button
      className={className}
      onClick={() => alert(`Hello from your ${appName} app!`)}
    >
      {children}
    </button>
  );
// Closes the current block, expression, or collection.
};
