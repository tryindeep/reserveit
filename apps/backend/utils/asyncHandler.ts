// Imports the referenced dependencies for this module.
import type { Request, Response,NextFunction, RequestHandler } from "express";

// Makes this declaration or value available to other modules.
export const asyncHandler = (fn : RequestHandler) : RequestHandler => {
    // Returns the computed value or response from this operation.
    return (req: Request , res : Response, next: NextFunction) => {
        // Completes a statement in the surrounding operation.
        Promise.resolve(fn(req, res, next)).catch(next);
    // Closes the preceding block, collection, or call.
    };
// Closes the preceding block, collection, or call.
};