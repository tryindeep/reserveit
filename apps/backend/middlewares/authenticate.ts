// Imports the referenced dependencies for this module.
import type { Request, Response, NextFunction } from "express";
// Imports the referenced dependencies for this module.
import { verifyToken } from "../utils/auth";
// Imports the referenced dependencies for this module.
import { sendError } from "../utils/responseBody";

// Begins the block or object that implements the preceding declaration.
declare global {
    // Begins the block or object that implements the preceding declaration.
    namespace Express {
        // Defines the type shape used to validate related values.
        interface Request {
            // Completes a statement in the surrounding operation.
            user? : {userId : string , role : string};
            // Completes a statement in the surrounding operation.
            client? : {id : string , userId : string, status : string, businessName : string};
        // Closes the preceding block, collection, or call.
        }
    // Closes the preceding block, collection, or call.
    }
// Closes the preceding block, collection, or call.
}

// Makes this declaration or value available to other modules.
export const authenticate = (req : Request, res : Response, next: NextFunction) => {
    // Declares auth header for use in the surrounding operation.
    const authHeader = req.headers.authorization;
    // Selects the control-flow path for the stated condition or case.
    if(!authHeader?.startsWith("Bearer ")) return sendError(res , 401, "Missing or Invalid authorization header");
    // Declares token for use in the surrounding operation.
    const token = authHeader.split(" ")[1]!; // ! trust me won't undefined
    // Begins the block or object that implements the preceding declaration.
    try {
        // Completes a statement in the surrounding operation.
        req.user = verifyToken(token);
        // Performs the operation needed at this point in the request flow.
        next();
    // Begins the block or object that implements the preceding declaration.
    } catch (error) {
        // Returns the computed value or response from this operation.
        return sendError(res, 401, "Invalid or expired token");
    // Closes the preceding block, collection, or call.
    }
// Closes the preceding block, collection, or call.
};