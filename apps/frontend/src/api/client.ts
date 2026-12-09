// Imports or re-exports a dependency used by this module.
import axios from "axios";
// Imports or re-exports a dependency used by this module.
import { useAuthStore } from "../store/authStore";

// Declares a value or type used by the surrounding feature.
const publicAuthEndpoints = new Set([
  // Performs the next step in this module’s existing behavior.
  "/auth/login",
  // Performs the next step in this module’s existing behavior.
  "/auth/register",
  // Performs the next step in this module’s existing behavior.
  "/auth/register/client",
// Closes or separates the surrounding expression.
]);

// Performs the next step in this module’s existing behavior.
export const apiClient = axios.create({
  // Performs the next step in this module’s existing behavior.
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api/v1",
// Closes or separates the surrounding expression.
});

// Performs the next step in this module’s existing behavior.
apiClient.interceptors.request.use((config) => {
  // Declares a value or type used by the surrounding feature.
  const token = useAuthStore.getState().token;
  // Controls the conditional or error-handling flow for this operation.
  if (token) config.headers.Authorization = `Bearer ${token}`;
  // Returns the result from this function or callback.
  return config;
// Closes or separates the surrounding expression.
});

// Performs the next step in this module’s existing behavior.
apiClient.interceptors.response.use(
  // Performs the next step in this module’s existing behavior.
  (res) => res,
  // Performs the next step in this module’s existing behavior.
  (error) => {
    // Controls the conditional or error-handling flow for this operation.
    if (
      // Performs the next step in this module’s existing behavior.
      error.response?.status === 401 &&
      // Performs the next step in this module’s existing behavior.
      !publicAuthEndpoints.has(error.config?.url ?? "")
    // Closes or separates the surrounding expression.
    ) {
      // Performs the next step in this module’s existing behavior.
      useAuthStore.getState().logout();
      // Performs the next step in this module’s existing behavior.
      window.location.href = "/login";
    // Closes or separates the surrounding expression.
    }
    // Returns the result from this function or callback.
    return Promise.reject(error);
  // Closes or separates the surrounding expression.
  }
// Closes or separates the surrounding expression.
);

// User clicks "View Movies"
//         │
//         ▼
// apiClient.get("/movies")
//         │
//         ▼
// Request Interceptor
//         │
//         ├── Read token
//         ├── Add Authorization header
//         │
//         ▼
// Backend API
//         │
//         ├── Token valid
//         │      │
//         │      ▼
//         │   Return movies (200)
//         │
//         └── Token invalid
//                │
//                ▼
//           Return 401
//                │
//                ▼
// Response Interceptor
//                │
//       Remove token & user
//                │
//       Redirect to /login
//                │
//       Reject Promise