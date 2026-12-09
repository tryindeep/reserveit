// Imports the referenced dependencies for this module.
import z from "zod";

// Makes this declaration or value available to other modules.
export const createMovieSchema = z.object({
  // Sets the name field in the surrounding object or configuration.
  name: z.string().min(1).max(200),
  // Sets the description field in the surrounding object or configuration.
  description: z.string().min(1),
  // Sets the casts field in the surrounding object or configuration.
  casts: z.array(z.string()).min(1),
  // Sets the trailer url field in the surrounding object or configuration.
  trailerUrl: z.url(),
  // Sets the poster url field in the surrounding object or configuration.
  posterUrl: z.url().optional(),
  // Sets the backdrop url field in the surrounding object or configuration.
  backdropUrl: z.url().optional(),
  // Sets the language field in the surrounding object or configuration.
  language: z.string().default("English"),
  // Sets the release date field in the surrounding object or configuration.
  releaseDate: z.coerce.date(),
  // Sets the director field in the surrounding object or configuration.
  director: z.string().min(1),
  // Sets the release status field in the surrounding object or configuration.
  releaseStatus: z.enum(["RELEASED", "UPCOMING", "CANCELLED"]).default("RELEASED"),
// Closes the preceding block, collection, or call.
});

// Makes this declaration or value available to other modules.
export const updateMovieSchema = createMovieSchema.partial();
