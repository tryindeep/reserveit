// Imports the referenced dependencies for this module.
import type { Response } from "express";

// Makes this declaration or value available to other modules.
export const sendSuccess = (
    // Sets the res field in the surrounding object or configuration.
    res: Response,
    // Sets the status code field in the surrounding object or configuration.
    statusCode : number,
    // Continues the surrounding argument list, collection, or expression.
    data?:unknown ,
    // Continues the implementation of the surrounding operation.
    message?: string
// Begins the block or object that implements the preceding declaration.
) => {
    // Returns the computed value or response from this operation.
    return res.status(statusCode).json({success: true, data,message});
// Closes the preceding block, collection, or call.
}

// Makes this declaration or value available to other modules.
export const sendError = (
    // Sets the res field in the surrounding object or configuration.
    res: Response,
    // Sets the status code field in the surrounding object or configuration.
    statusCode : number,
    // Sets the message field in the surrounding object or configuration.
    message: string,
    // Continues the implementation of the surrounding operation.
    error? : unknown
// Begins the block or object that implements the preceding declaration.
) => {
    // Returns the computed value or response from this operation.
    return res.status(statusCode).json({success : false, message, error})
// Closes the preceding block, collection, or call.
}