// Imports the referenced dependencies for this module.
import z from "zod";

// Makes this declaration or value available to other modules.
export const createShowtimeSchema = z.object({
    // Sets the movie id field in the surrounding object or configuration.
    movieId : z.string().min(1),
    // Sets the screen id field in the surrounding object or configuration.
    screenId : z.string().min(1),
    // Sets the start time field in the surrounding object or configuration.
    startTime: z.coerce.date(),
    // Sets the price field in the surrounding object or configuration.
    price: z.number().positive()
// Closes the preceding block, collection, or call.
});

// Makes this declaration or value available to other modules.
export const updatedShowtimeSchema = z.object({
    // Sets the start time field in the surrounding object or configuration.
    startTime: z.coerce.date(),
    // Sets the price field in the surrounding object or configuration.
    price: z.number().positive()
// Completes a statement in the surrounding operation.
}).partial();