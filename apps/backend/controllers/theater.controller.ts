// Imports the referenced dependencies for this module.
import type { RequestHandler } from "express"
// Imports the referenced dependencies for this module.
import { asyncHandler } from "../utils/asyncHandler"
// Imports the referenced dependencies for this module.
import { TheaterService } from "../services/theater.service"
// Imports the referenced dependencies for this module.
import { sendSuccess , sendError } from "../utils/responseBody"
// Imports the referenced dependencies for this module.
import { createTheaterSchema , updateTheaterSchema, getTheatersQuerySchema } from "../validators/theater.validator"


// Defines the type shape used to validate related values.
type TheaterControllerType = {
    // Sets the create theater field in the surrounding object or configuration.
    createTheater  : RequestHandler,
    // Sets the update theater field in the surrounding object or configuration.
    updateTheater  : RequestHandler,
    // Sets the get all theaters field in the surrounding object or configuration.
    getAllTheaters : RequestHandler,
    // Sets the fetch theater field in the surrounding object or configuration.
    fetchTheater   : RequestHandler,
    // Sets the delete theater field in the surrounding object or configuration.
    deleteTheater  : RequestHandler,
    // Sets the get theater by id field in the surrounding object or configuration.
    getTheaterById : RequestHandler,
// Closes the preceding block, collection, or call.
}
// Makes this declaration or value available to other modules.
export const TheaterController : TheaterControllerType = {
        // Retains the existing note about create theater.
        // CREATE THEATER
        // Sets the create theater field in the surrounding object or configuration.
        createTheater : asyncHandler( async (req, res ) => {
            // Declares parsed for use in the surrounding operation.
            const parsed = createTheaterSchema.safeParse(req.body);
            // Begins a callable operation for the surrounding feature.
            if(!parsed.success){
                // Returns the computed value or response from this operation.
                return sendError(res , 400, "Invalid Input" , parsed.error.issues)
            // Closes the preceding block, collection, or call.
            }
            // Declares theater for use in the surrounding operation.
            const theater = await TheaterService.createTheater(req.client!.id, parsed.data);
            // Returns the computed value or response from this operation.
            return sendSuccess(res , 201, theater, "Successfully created the Theater");
        // Continues the surrounding argument list, collection, or expression.
        }),

        // Retains the existing note about update theater.
        // UPDATE THEATER
        // Sets the update theater field in the surrounding object or configuration.
        updateTheater : asyncHandler(async(req, res) => {
            // Declares id for use in the surrounding operation.
            const {id} = req.params;
            // Begins a callable operation for the surrounding feature.
            if(typeof id !== "string" || !id.trim()){
                // Returns the computed value or response from this operation.
                return sendError(res, 400, "Invalid Theater Id");
            // Closes the preceding block, collection, or call.
            }
            // Declares parsed for use in the surrounding operation.
            const parsed = updateTheaterSchema.safeParse(req.body);
            // Begins a callable operation for the surrounding feature.
            if(!parsed.success){
                // Returns the computed value or response from this operation.
                return sendError(res , 400, "Invalid Input" , parsed.error.issues)
            // Closes the preceding block, collection, or call.
            }
            // Declares result for use in the surrounding operation.
            const result = await TheaterService.updateTheater(id, req.client!.id, parsed.data);
            // Begins a callable operation for the surrounding feature.
            if("error" in result){
                // Selects the control-flow path for the stated condition or case.
                if(result.error === "THEATER_NOT_FOUND") return sendError(res, 404, "Theater not found");
                // Selects the control-flow path for the stated condition or case.
                if(result.error === "FORBIDDEN") return sendError(res, 403, "You do not own this theater");
            // Closes the preceding block, collection, or call.
            }
            // Returns the computed value or response from this operation.
            return sendSuccess(res, 200, result.data, "Theater has been updated")
        // Continues the surrounding argument list, collection, or expression.
        }),

        // Retains the existing note about get theater by id.
        // get theater by ID
        // Sets the get theater by id field in the surrounding object or configuration.
        getTheaterById: asyncHandler(async (req, res) => {
            // Declares the surrounding operation for use in the surrounding operation.
            const { id } = req.params;
            // Begins a callable operation for the surrounding feature.
            if (typeof id !== "string" || !id.trim()) {
                // Returns the computed value or response from this operation.
                return sendError(res, 400, "Invalid Theater Id");
            // Closes the preceding block, collection, or call.
            }
            // Declares theater for use in the surrounding operation.
            const theater = await TheaterService.getTheaterById(id);
            // Begins a callable operation for the surrounding feature.
            if (!theater) {
                // Returns the computed value or response from this operation.
                return sendError(res, 404, "Theater not found");
            // Closes the preceding block, collection, or call.
            }
            // Returns the computed value or response from this operation.
            return sendSuccess(res, 200, theater);
        // Continues the surrounding argument list, collection, or expression.
        }),
        // Retains the existing note about get all the theater.
        // Get all the THEATER
        // Sets the get all theaters field in the surrounding object or configuration.
        getAllTheaters : asyncHandler(async ( req, res) => {
            // Declares parsed for use in the surrounding operation.
            const parsed = getTheatersQuerySchema.safeParse(req.query);
            // Begins a callable operation for the surrounding feature.
            if(!parsed.success){
                // Returns the computed value or response from this operation.
                return sendError(res, 400, "Invalid Input", parsed.error.issues);
            // Closes the preceding block, collection, or call.
            }
            // Declares theaters for use in the surrounding operation.
            const theaters = await TheaterService.getAllTheaters(parsed.data);
            // Returns the computed value or response from this operation.
            return sendSuccess(res , 200, theaters)
        // Continues the surrounding argument list, collection, or expression.
        }),

        // Retains the existing note about fetch theater by name.
        // fetch THEATER by name
        // Sets the fetch theater field in the surrounding object or configuration.
        fetchTheater : asyncHandler(async (req , res) => {
            // Declares name for use in the surrounding operation.
            const name = req.query.name;
            // Begins a callable operation for the surrounding feature.
            if (typeof name !== "string" || !name.trim()) {
                // Returns the computed value or response from this operation.
                return sendError(res, 400, "Invalid Theater name");
            // Closes the preceding block, collection, or call.
            }
            // Declares found theater for use in the surrounding operation.
            const foundTheater = await TheaterService.fetchTheater(name);

            // Begins a callable operation for the surrounding feature.
            if(!foundTheater || foundTheater.length == 0){
                // Returns the computed value or response from this operation.
                return sendError(res , 404, "Not found any Theater on this name");
            // Closes the preceding block, collection, or call.
            }
            // Returns the computed value or response from this operation.
            return sendSuccess(res , 200, foundTheater);
        // Continues the surrounding argument list, collection, or expression.
        }),

        // Retains the existing note about delete theater.
        // Delete Theater
    // Sets the delete theater field in the surrounding object or configuration.
    deleteTheater : asyncHandler(async (req , res) => {
        // Declares the surrounding operation for use in the surrounding operation.
        const { id } = req.params;
        // Begins a callable operation for the surrounding feature.
        if (typeof id !== "string" || !id.trim()) {
            // Returns the computed value or response from this operation.
            return sendError(res, 400, "Invalid Theater Id");
        // Closes the preceding block, collection, or call.
        }
        // Declares result for use in the surrounding operation.
        const result = await TheaterService.deleteTheater(id, req.client!.id);
        // Begins a callable operation for the surrounding feature.
        if("error" in result){
            // Selects the control-flow path for the stated condition or case.
            if(result.error === "THEATER_NOT_FOUND") return sendError(res, 404, "Theater not found");
            // Selects the control-flow path for the stated condition or case.
            if(result.error === "FORBIDDEN") return sendError(res, 403, "You do not own this theater");
        // Closes the preceding block, collection, or call.
        }
        // Returns the computed value or response from this operation.
        return sendSuccess (res, 200, result.data, "Theater deleted successfully")
    // Continues the surrounding argument list, collection, or expression.
    }),
// Closes the preceding block, collection, or call.
}