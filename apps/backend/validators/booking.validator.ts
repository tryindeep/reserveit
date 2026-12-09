// Imports the referenced dependencies for this module.
import z from "zod";

// Makes this declaration or value available to other modules.
export const holdBookingSchema = z.object({
    // Sets the showtime id field in the surrounding object or configuration.
    showtimeId : z.string().min(1),
    // Sets the seat ids field in the surrounding object or configuration.
    seatIds : z.array(z.string().min(1)).min(1)
// Continues the implementation of the surrounding operation.
})