// Imports the referenced dependencies for this module.
import z from "zod";
// Makes this declaration or value available to other modules.
export const createScreenSchema = z.object({
    // Sets the name field in the surrounding object or configuration.
    name: z.string().min(1).max(100),
    // Sets the total seats field in the surrounding object or configuration.
    totalSeats: z.number().int().positive(),
    // Sets the screen type field in the surrounding object or configuration.
    screenType: z.enum(["STANDARD", "IMAX", "FOUR_DX", "GOLD_CLASS", "RECLINER"]).optional(),
// Closes the preceding block, collection, or call.
});
// Makes this declaration or value available to other modules.
export const updateScreenSchema = createScreenSchema.partial();