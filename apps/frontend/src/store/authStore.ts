// Imports or re-exports a dependency used by this module.
import { create } from "zustand";
// Imports or re-exports a dependency used by this module.
import { persist } from "zustand/middleware";

// Declares a value or type used by the surrounding feature.
type User = {
    // Performs the next step in this module’s existing behavior.
    id: string;
    // Performs the next step in this module’s existing behavior.
    email : string;
    // Performs the next step in this module’s existing behavior.
    name: string;
    // Performs the next step in this module’s existing behavior.
    phone?: string | null;
    // Performs the next step in this module’s existing behavior.
    role : "SYSTEM_ADMIN"  | "CLIENT" | "CUSTOMER";
// Closes or separates the surrounding expression.
};

// Declares a value or type used by the surrounding feature.
type AuthState = {
    // Performs the next step in this module’s existing behavior.
    user : User | null;
    // Performs the next step in this module’s existing behavior.
    token : string | null;
    // Performs the next step in this module’s existing behavior.
    login : (user : User , token : string) => void;
    // Performs the next step in this module’s existing behavior.
    logout: () => void;
// Closes or separates the surrounding expression.
};

// Performs the next step in this module’s existing behavior.
export const useAuthStore = create<AuthState>()(
  // Performs the next step in this module’s existing behavior.
  persist(
    // Performs the next step in this module’s existing behavior.
    (set) => ({
      // Performs the next step in this module’s existing behavior.
      user: null,
      // Performs the next step in this module’s existing behavior.
      token: null,
      // Performs the next step in this module’s existing behavior.
      login: (user, token) => set({ user, token }),
      // Performs the next step in this module’s existing behavior.
      logout: () => set({ user: null, token: null }),
    // Closes or separates the surrounding expression.
    }),
    // Performs the next step in this module’s existing behavior.
    { name: "reserveit-auth" } // persists to localStorage, survives page refresh
  // Closes or separates the surrounding expression.
  )
// Closes or separates the surrounding expression.
);
