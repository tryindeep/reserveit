// Imports or re-exports a dependency used by this module.
import axios from "axios";

// Performs the next step in this module’s existing behavior.
export function getErrorMessage(error: unknown, fallback: string) {
  // Controls the conditional or error-handling flow for this operation.
  if (axios.isAxiosError<{ message?: string }>(error)) {
    // Returns the result from this function or callback.
    return error.response?.data?.message ?? fallback;
  // Closes or separates the surrounding expression.
  }
  // Returns the result from this function or callback.
  return error instanceof Error && error.message ? error.message : fallback;
// Closes or separates the surrounding expression.
}
