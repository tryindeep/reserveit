// Imports the referenced dependencies for this module.
import z from "zod";

// Makes this declaration or value available to other modules.
export const bulkAddMoviesSchema = z.object({
  // Sets the movie ids field in the surrounding object or configuration.
  movieIds: z.array(z.string().min(1)).min(1, "At least one movie id is required"),
// Closes the preceding block, collection, or call.
});
