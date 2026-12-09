// Imports the referenced dependencies for this module.
import type { RequestHandler , Response } from "express";
// Imports the referenced dependencies for this module.
import { sendError, sendSuccess } from "../utils/responseBody"
// Imports the referenced dependencies for this module.
import { asyncHandler } from "../utils/asyncHandler";
// Imports the referenced dependencies for this module.
import { createShowtimeSchema, updatedShowtimeSchema } from "../validators/showtime.validator";
// Imports the referenced dependencies for this module.
import { ShowtimeService } from "../services/showtime.service";
// Imports the referenced dependencies for this module.
import { handleServiceError } from "../utils/errorMap";
// Defines the type shape used to validate related values.
type ShowtimeControllerType = {
    // Sets the get showtimes by screen field in the surrounding object or configuration.
    getShowtimesByScreen : RequestHandler,
    // Sets the get showtimes by movie field in the surrounding object or configuration.
    getShowtimesByMovie : RequestHandler,
    // Sets the get showtime by id field in the surrounding object or configuration.
    getShowtimeById: RequestHandler,
    // Sets the create showtime field in the surrounding object or configuration.
    createShowtime : RequestHandler,
    // Sets the update showtime field in the surrounding object or configuration.
    updateShowtime : RequestHandler,
    // Sets the delete showtime field in the surrounding object or configuration.
    deleteShowtime : RequestHandler,
    // Sets the get showtime seats field in the surrounding object or configuration.
    getShowtimeSeats : RequestHandler,
// Closes the preceding block, collection, or call.
}

// Makes this declaration or value available to other modules.
export const ShowtimeController : ShowtimeControllerType = {

    // Retains the existing note about create showtime.
    // Create showtime
    // Sets the create showtime field in the surrounding object or configuration.
    createShowtime : asyncHandler(async(req , res) => {
        // Declares parsed for use in the surrounding operation.
        const parsed = createShowtimeSchema.safeParse(req.body);
        // Selects the control-flow path for the stated condition or case.
        if(!parsed.success) return sendError(res , 400, "Invalid Input", parsed.error.issues);
        // Declares result for use in the surrounding operation.
        const result = await ShowtimeService.createShowtime(req.client!.id , parsed.data);
        // Begins a callable operation for the surrounding feature.
        if ("error" in result) {
            // Selects the control-flow path for the stated condition or case.
            if (typeof result.error === "string") return handleServiceError(res, result.error);
            // Returns the computed value or response from this operation.
            return sendError(res, 500, "Unknown error");
        // Closes the preceding block, collection, or call.
        }
        // Returns the computed value or response from this operation.
        return sendSuccess(res, 201, result.data , "Showtime created!");
    // Continues the surrounding argument list, collection, or expression.
    }),

    // Retains the existing note about get showtimes by screen.
    //get Showtimes By screen
    // Sets the get showtimes by screen field in the surrounding object or configuration.
    getShowtimesByScreen : asyncHandler(async(req , res) => {
        // Declares screen id for use in the surrounding operation.
        const {screenId} = req.params;
        // Selects the control-flow path for the stated condition or case.
        if (typeof screenId !== "string" || !screenId.trim()) return sendError(res, 400, "Invalid Screen Id");
        // Returns the computed value or response from this operation.
        return sendSuccess(res, 200, await ShowtimeService.getShowtimesByScreen(screenId));
    // Continues the surrounding argument list, collection, or expression.
    }),

    // Retains the existing note about get showtimes by id.
    // get Showtimes By Id

    // Sets the get showtimes by movie field in the surrounding object or configuration.
    getShowtimesByMovie : asyncHandler(async(req , res) => {
        // Declares movie id for use in the surrounding operation.
        const {movieId} = req.params;
        // Selects the control-flow path for the stated condition or case.
        if(typeof movieId !== "string" || !movieId.trim()) return sendError(res, 400,"Invalid Movie Id")
        // Returns the computed value or response from this operation.
        return sendSuccess(res, 200, await ShowtimeService.getShowtimesByMovie(movieId))
    // Continues the surrounding argument list, collection, or expression.
    }),

    // Retains the existing note about get showtimes by id.
    // get Showtimes By Id
     // Sets the get showtime by id field in the surrounding object or configuration.
     getShowtimeById: asyncHandler(async (req, res) => {
        // Declares the surrounding operation for use in the surrounding operation.
        const { id } = req.params;
        // Selects the control-flow path for the stated condition or case.
        if (typeof id !== "string" || !id.trim()) return sendError(res, 400, "Invalid Showtime Id");
        // Declares showtime for use in the surrounding operation.
        const showtime = await ShowtimeService.getShowtimeById(id);
        // Selects the control-flow path for the stated condition or case.
        if (typeof showtime === "undefined" || showtime === null) return sendError(res, 404, "Showtime not found");
        // Returns the computed value or response from this operation.
        return sendSuccess(res, 200, showtime);
    // Continues the surrounding argument list, collection, or expression.
    }),
    // Retains the existing note about add to showtime controller ts.
    // add to showtime.controller.ts
    // Sets the get showtime seats field in the surrounding object or configuration.
    getShowtimeSeats: asyncHandler(async (req, res) => {
        // Declares the surrounding operation for use in the surrounding operation.
        const { id } = req.params;
        // Selects the control-flow path for the stated condition or case.
        if (typeof id !== "string" || !id.trim()) return sendError(res, 400, "Invalid Showtime Id");
        // Returns the computed value or response from this operation.
        return sendSuccess(res, 200, await ShowtimeService.getShowtimeSeats(id));
    // Continues the surrounding argument list, collection, or expression.
    }),

    // Retains the existing note about update showtime.
    // update Showtime
    // Sets the update showtime field in the surrounding object or configuration.
    updateShowtime : asyncHandler(async (req , res) => {
        // Declares the surrounding operation for use in the surrounding operation.
        const { id } = req.params;
        // Selects the control-flow path for the stated condition or case.
        if (typeof id !== "string" || !id.trim()) return sendError(res, 400, "Invalid Showtime Id");
        // Declares parsed for use in the surrounding operation.
        const parsed = updatedShowtimeSchema.safeParse(req.body);
        // Selects the control-flow path for the stated condition or case.
        if(!parsed.success) return sendError(res , 400, "Invalid Input", parsed.error.issues);
        // Declares result for use in the surrounding operation.
        const result = await ShowtimeService.updateShowtime(id, req.client!.id , parsed.data);
        // Begins a callable operation for the surrounding feature.
        if ("error" in result) {
            // Declares err for use in the surrounding operation.
            const err = result.error;
            // Selects the control-flow path for the stated condition or case.
            if (typeof err === "string") return handleServiceError(res, result.error);
            // Returns the computed value or response from this operation.
            return sendError(res, 500, "Unknown error");
        // Closes the preceding block, collection, or call.
        }
        // Returns the computed value or response from this operation.
        return sendSuccess(res, 200, result.data, "Showtime updated");
    // Continues the surrounding argument list, collection, or expression.
    }),

    // Retains the existing note about delete showtime.
    // delete Showtime
    // Sets the delete showtime field in the surrounding object or configuration.
    deleteShowtime : asyncHandler(async(req, res) => {
        // Declares the surrounding operation for use in the surrounding operation.
        const { id } = req.params;
        // Selects the control-flow path for the stated condition or case.
        if (typeof id !== "string" || !id.trim()) return sendError(res, 400, "Invalid Showtime Id");
        // Declares result for use in the surrounding operation.
        const result = await ShowtimeService.deleteShowtime(id, req.client!.id);
        // Begins a callable operation for the surrounding feature.
        if ("error" in result) {
            // Declares err for use in the surrounding operation.
            const err = result.error;
            // Selects the control-flow path for the stated condition or case.
            if (typeof err === "string") return handleServiceError(res, result.error);
            // Returns the computed value or response from this operation.
            return sendError(res, 500, "Unknown error");
        // Closes the preceding block, collection, or call.
        }
        // Returns the computed value or response from this operation.
        return sendSuccess(res, 200, result.data, "Showtime deleted");
    // Continues the implementation of the surrounding operation.
    })

// Closes the preceding block, collection, or call.
}