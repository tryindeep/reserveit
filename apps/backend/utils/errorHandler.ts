// Imports the referenced dependencies for this module.
import type { Request , Response, NextFunction } from "express";
// Imports the referenced dependencies for this module.
import { sendError } from "./responseBody";

// Makes this declaration or value available to other modules.
export const errorHandler = (err : Error , req : Request , res : Response , next : NextFunction) => {
    // Performs the operation needed at this point in the request flow.
    console.error("Unhandled Error : ", err);
    // Returns the computed value or response from this operation.
    return sendError(res , 500, "Internal Server Error");
// Closes the preceding block, collection, or call.
}