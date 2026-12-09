// Imports the referenced dependencies for this module.
import type { RequestHandler } from "express"
// Imports the referenced dependencies for this module.
import { asyncHandler } from "../utils/asyncHandler"
// Imports the referenced dependencies for this module.
import { handleServiceError } from "../utils/errorMap"
// Imports the referenced dependencies for this module.
import { SeatService } from "../services/seat.service"
// Imports the referenced dependencies for this module.
import { sendError, sendSuccess } from "../utils/responseBody"
// Imports the referenced dependencies for this module.
import { generateSeatsSchema } from "../validators/seat.validator"

// Defines the type shape used to validate related values.
type SeatControllerType = {
    // Sets the get seats by screen field in the surrounding object or configuration.
    getSeatsByScreen : RequestHandler,
    // Sets the generate seats field in the surrounding object or configuration.
    generateSeats : RequestHandler
// Closes the preceding block, collection, or call.
}
// Makes this declaration or value available to other modules.
export const SeatController : SeatControllerType = {
    // Sets the generate seats field in the surrounding object or configuration.
    generateSeats : asyncHandler(async(req , res) => {
        // Declares screen id for use in the surrounding operation.
        const {screenId} = req.params;
        // Selects the control-flow path for the stated condition or case.
        if(typeof screenId !== "string"  || !screenId.trim()) return sendError(res , 400, "Invalid Screen ID!");

        // Declares parsed for use in the surrounding operation.
        const parsed = generateSeatsSchema.safeParse(req.body);
        // Selects the control-flow path for the stated condition or case.
        if(!parsed.success) return sendError(res, 400, "Invalid Input" , parsed.error.issues);

        // Declares result for use in the surrounding operation.
        const result = await SeatService.generateSeats(screenId , req.client!.id, parsed.data);
        // Selects the control-flow path for the stated condition or case.
        if ("error" in result) return handleServiceError(res, result.error!);
        // Returns the computed value or response from this operation.
        return sendSuccess(res, 201, result.data, "Seats generated successfully");
    // Continues the surrounding argument list, collection, or expression.
    }),
    // Sets the get seats by screen field in the surrounding object or configuration.
    getSeatsByScreen : asyncHandler(async(req , res) => {
        // Declares the surrounding operation for use in the surrounding operation.
        const { screenId } = req.params;
        // Selects the control-flow path for the stated condition or case.
        if (typeof screenId !== "string" || !screenId.trim()) return sendError(res, 400, "Invalid Screen Id");
        // Returns the computed value or response from this operation.
        return sendSuccess(res, 200, await SeatService.getSeatsByScreen(screenId));
    // Continues the implementation of the surrounding operation.
    })
// Closes the preceding block, collection, or call.
}