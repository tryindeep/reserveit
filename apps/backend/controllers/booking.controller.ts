// Imports the referenced dependencies for this module.
import type { RequestHandler } from "express"
// Imports the referenced dependencies for this module.
import { sendError, sendSuccess } from "../utils/responseBody"
// Imports the referenced dependencies for this module.
import { BookingService } from "../services/booking.service"
// Imports the referenced dependencies for this module.
import { handleServiceError } from "../utils/errorMap"
// Imports the referenced dependencies for this module.
import { holdBookingSchema } from "../validators/booking.validator"
// Imports the referenced dependencies for this module.
import { asyncHandler } from "../utils/asyncHandler"

// Defines the type shape used to validate related values.
type BookingControllerType = {
    // Sets the hold seats field in the surrounding object or configuration.
    holdSeats : RequestHandler
    // Sets the confirm booking field in the surrounding object or configuration.
    confirmBooking : RequestHandler
    // Sets the cancel booking field in the surrounding object or configuration.
    cancelBooking : RequestHandler
    // Sets the get booking by id field in the surrounding object or configuration.
    getBookingById : RequestHandler
    // Sets the get my bookings field in the surrounding object or configuration.
    getMyBookings : RequestHandler

// Closes the preceding block, collection, or call.
}

// Makes this declaration or value available to other modules.
export const BookingController : BookingControllerType = {
    // Sets the get my bookings field in the surrounding object or configuration.
    getMyBookings: asyncHandler(async (req, res) => {
        // Returns the computed value or response from this operation.
        return sendSuccess(res, 200, await BookingService.getBookingsByUser(req.user!.userId));
    // Continues the surrounding argument list, collection, or expression.
    }),
    // Sets the hold seats field in the surrounding object or configuration.
    holdSeats: asyncHandler(async (req, res) => {
        // Declares parsed for use in the surrounding operation.
        const parsed = holdBookingSchema.safeParse(req.body);
        // Selects the control-flow path for the stated condition or case.
        if (!parsed.success) return sendError(res, 400, parsed.error.message);
        // Declares result for use in the surrounding operation.
        const result = await BookingService.holdSeats(req.user!.userId, parsed.data.showtimeId, parsed.data.seatIds);
        // Selects the control-flow path for the stated condition or case.
        if ("error" in result) return handleServiceError(res, result.error ?? "Unknown error");
        // Returns the computed value or response from this operation.
        return sendSuccess(res, 201, result.data, "Seat held. Complete payment within 5 minutes.");
    // Continues the surrounding argument list, collection, or expression.
    }),
    // Sets the confirm booking field in the surrounding object or configuration.
    confirmBooking: asyncHandler(async (req, res) => {
        // Declares the surrounding operation for use in the surrounding operation.
        const { id } = req.params;
        // Selects the control-flow path for the stated condition or case.
        if (typeof id !== "string" || !id.trim()) return sendError(res, 400, "Invalid Booking Id");
        // Declares result for use in the surrounding operation.
        const result = await BookingService.confirmBooking(id, req.user!.userId);
        // Selects the control-flow path for the stated condition or case.
        if ("error" in result) return handleServiceError(res, result.error ?? "Unknown error");
        // Returns the computed value or response from this operation.
        return sendSuccess(res, 200, result.data, "Booking Confirmed!");
    // Continues the surrounding argument list, collection, or expression.
    }),

    // Sets the cancel booking field in the surrounding object or configuration.
    cancelBooking: asyncHandler(async (req, res) => {
        // Declares the surrounding operation for use in the surrounding operation.
        const { id } = req.params;
        // Selects the control-flow path for the stated condition or case.
        if (typeof id !== "string" || !id.trim()) return sendError(res, 400, "Invalid Booking Id");
        // Declares result for use in the surrounding operation.
        const result = await BookingService.cancelBooking(id, req.user!.userId);
        // Selects the control-flow path for the stated condition or case.
        if ("error" in result) return handleServiceError(res, result.error ?? "Unknown error");
        // Returns the computed value or response from this operation.
        return sendSuccess(res, 200, result.data, "Booking Cancelled!");
    // Continues the surrounding argument list, collection, or expression.
    }),

    // Sets the get booking by id field in the surrounding object or configuration.
    getBookingById : asyncHandler(async(req , res) => {
        // Declares the surrounding operation for use in the surrounding operation.
        const { id } = req.params;
    // Selects the control-flow path for the stated condition or case.
    if (typeof id !== "string" || !id.trim()) return sendError(res, 400, "Invalid Booking Id");

    // Declares result for use in the surrounding operation.
    const result = await BookingService.getBookingById(id, req.user!.userId);
    // Selects the control-flow path for the stated condition or case.
    if ("error" in result) return handleServiceError(res, result.error ?? "Unknown error");
    // Returns the computed value or response from this operation.
    return sendSuccess(res, 200, result.data);
    // Continues the surrounding argument list, collection, or expression.
    }),
// Closes the preceding block, collection, or call.
}
