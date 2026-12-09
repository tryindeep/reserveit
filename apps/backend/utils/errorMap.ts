// Imports the referenced dependencies for this module.
import type { Response } from "express";
// Imports the referenced dependencies for this module.
import { sendError } from "./responseBody";

// Retains the existing note about one central map error code status code message.
// One central map: error code -> [statusCode, message]
// Declares error map for use in the surrounding operation.
const ERROR_MAP: Record<string, [number, string]> = {
  // Sets the theater not found field in the surrounding object or configuration.
  THEATER_NOT_FOUND: [404, "Theater not found"],
  // Sets the movie not found field in the surrounding object or configuration.
  MOVIE_NOT_FOUND: [404, "Movie not found"],
  // Sets the movie not assigned to theater field in the surrounding object or configuration.
  MOVIE_NOT_ASSIGNED_TO_THEATER: [400, "Assign this movie to the theatre before creating a showtime"],
  // Sets the screen not found field in the surrounding object or configuration.
  SCREEN_NOT_FOUND: [404, "Screen not found"],
  // Sets the showtime not found field in the surrounding object or configuration.
  SHOWTIME_NOT_FOUND: [404, "Showtime not found"],
  // Sets the seat not found field in the surrounding object or configuration.
  SEAT_NOT_FOUND: [404, "Seat not found"],
  // Sets the booking not found field in the surrounding object or configuration.
  BOOKING_NOT_FOUND: [404, "Booking not found"],
  // Sets the not found field in the surrounding object or configuration.
  NOT_FOUND: [404, "Resource not found"],
  // Sets the payment not found field in the surrounding object or configuration.
  PAYMENT_NOT_FOUND: [404, "Payment not found"],
  // Sets the forbidden field in the surrounding object or configuration.
  FORBIDDEN: [403, "You do not have permission to perform this action"],

  // Sets the already exists field in the surrounding object or configuration.
  ALREADY_EXISTS: [409, "This resource already exists"],
  // Sets the overlap field in the surrounding object or configuration.
  OVERLAP: [409, "This screen already has a showtime overlapping this time range"],
  // Sets the seats already exist field in the surrounding object or configuration.
  SEATS_ALREADY_EXIST: [409, "Seats already generated for this screen"],
  // Sets the seat layout too small field in the surrounding object or configuration.
  SEAT_LAYOUT_TOO_SMALL: [400, "The selected rows and seats per row do not fit the screen capacity"],
  // Sets the seat already taken field in the surrounding object or configuration.
  SEAT_ALREADY_TAKEN: [409, "One or more selected seats are already held or booked"],
  // Sets the not pending field in the surrounding object or configuration.
  NOT_PENDING: [409, "This booking is not in a confirmable state"],
  // Sets the not cancellable field in the surrounding object or configuration.
  NOT_CANCELLABLE: [409, "This booking cannot be cancelled"],

  // Sets the invalid seats field in the surrounding object or configuration.
  INVALID_SEATS: [400, "One or more seats do not belong to this showtime"],

  // Sets the expired field in the surrounding object or configuration.
  EXPIRED: [410, "This booking hold has expired"],

  // Sets the email exists field in the surrounding object or configuration.
  EMAIL_EXISTS: [409, "An account with this email already exists"],
  // Sets the invalid credentials field in the surrounding object or configuration.
  INVALID_CREDENTIALS: [401, "Invalid email or password"],

  // Sets the client not found field in the surrounding object or configuration.
  CLIENT_NOT_FOUND: [404, "Client not found"],
  // Sets the already processed field in the surrounding object or configuration.
  ALREADY_PROCESSED: [409, "This client has already been approved or rejected"],
// Closes the preceding block, collection, or call.
};

// Makes this declaration or value available to other modules.
export const handleServiceError = (res: Response, error: string) => {
  // Declares entry for use in the surrounding operation.
  const entry = ERROR_MAP[error];
  // Begins a callable operation for the surrounding feature.
  if (!entry) {
    // Retains the existing note about fallback for any error code you forgot to add to the map.
    // Fallback for any error code you forgot to add to the map —
    // Retains the existing note about better to surface a generic 400 than silently do nothing.
    // better to surface a generic 400 than silently do nothing
    // Returns the computed value or response from this operation.
    return sendError(res, 400, `Unhandled error: ${error}`);
  // Closes the preceding block, collection, or call.
  }
  // Declares status code for use in the surrounding operation.
  const [statusCode, message] = entry;
  // Returns the computed value or response from this operation.
  return sendError(res, statusCode, message);
// Closes the preceding block, collection, or call.
};
