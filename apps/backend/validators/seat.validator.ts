// Imports the referenced dependencies for this module.
import z from "zod";

// Makes this declaration or value available to other modules.
export const generateSeatsSchema = z.object({
    // Sets the rows field in the surrounding object or configuration.
    rows:z.number().int().positive().max(26),
    // Sets the seats per row field in the surrounding object or configuration.
    seatsPerRow : z.number().int().positive(),
    // Sets the seat type field in the surrounding object or configuration.
    seatType : z.enum(["STANDARD" , "PREMIUM", "RECLINER","VIP"]).default("STANDARD"),
// Closes the preceding block, collection, or call.
});