// Imports or re-exports a dependency used by this module.
import type { Movie } from "../types/types";

// Declares a value or type used by the surrounding feature.
const intoSpiderVersePoster =
  // Performs the next step in this module’s existing behavior.
  "https://image.tmdb.org/t/p/w500/iiZZdoQBEYBv6id8su7ImL0oCbD.jpg";
// Declares a value or type used by the surrounding feature.
const incorrectSpiderVersePoster =
  // Performs the next step in this module’s existing behavior.
  "photo-1531259683007-016a7b628fc3";

// Performs the next step in this module’s existing behavior.
export function getMoviePosterUrl(movie: Movie) {
  // Controls the conditional or error-handling flow for this operation.
  if (
    // Performs the next step in this module’s existing behavior.
    movie.name === "Spider-Man: Into the Spider-Verse" &&
    // Performs the next step in this module’s existing behavior.
    movie.posterUrl?.includes(incorrectSpiderVersePoster)
  // Closes or separates the surrounding expression.
  ) {
    // Returns the result from this function or callback.
    return intoSpiderVersePoster;
  // Closes or separates the surrounding expression.
  }

  // Returns the result from this function or callback.
  return movie.posterUrl || undefined;
// Closes or separates the surrounding expression.
}
