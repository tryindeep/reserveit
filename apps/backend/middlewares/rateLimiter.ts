// Imports the referenced dependencies for this module.
import type { Request, Response , NextFunction } from "express";
// Imports the referenced dependencies for this module.
import { redis } from "../utils/redis";
// Imports the referenced dependencies for this module.
import { sendError } from "../utils/responseBody";

// Retains the existing note about 5 60 5 request in 60 secs.
// {5,60} 5 request in 60 secs
// Makes this declaration or value available to other modules.
export const rateLimiter = (max : number , windowSeconds : number) =>  {
    // Returns the computed value or response from this operation.
    return async (req : Request , res : Response, next : NextFunction) => {
        // Declares identifier for use in the surrounding operation.
        const identifier = req.user?.userId ?? req.ip; // req.ip = 192.168.1.10
        // Retains the existing note about create the redis key.
        // create the redis key
        // Declares key for use in the surrounding operation.
        const key = `rate-limit:${req.baseUrl}${req.path}:${identifier}`;
        // Declares count for use in the surrounding operation.
        const count = await redis.incr(key);
        // Selects the control-flow path for the stated condition or case.
        if(count === 1) await redis.expire(key, windowSeconds);

        // Begins a callable operation for the surrounding feature.
        if(count > max) {
            // Returns the computed value or response from this operation.
            return sendError(res, 429, "Too many requests, please slow down");
        // Closes the preceding block, collection, or call.
        }
        // Performs the operation needed at this point in the request flow.
        next();
    // Closes the preceding block, collection, or call.
    };
// Closes the preceding block, collection, or call.
}