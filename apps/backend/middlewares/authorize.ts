// Imports the referenced dependencies for this module.
import type { Request, Response, NextFunction } from "express";
// Imports the referenced dependencies for this module.
import { sendError } from "../utils/responseBody";

// Makes this declaration or value available to other modules.
export const authorize = (...allowedRoles: string[]) => (req : Request , res : Response , next : NextFunction ) => {
    // Begins a callable operation for the surrounding feature.
    if(!req.user || !allowedRoles.includes(req.user.role)) {
        // Returns the computed value or response from this operation.
        return sendError(res , 403 , "You are not authorized to perform this action");
    // Closes the preceding block, collection, or call.
    }
    // Performs the operation needed at this point in the request flow.
    next();
// Closes the preceding block, collection, or call.
}