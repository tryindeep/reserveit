import type { Movie } from "../types/types";

const intoSpiderVersePoster =
  "https://image.tmdb.org/t/p/w500/iiZZdoQBEYBv6id8su7ImL0oCbD.jpg";
const incorrectSpiderVersePoster =
  "photo-1531259683007-016a7b628fc3";

export function getMoviePosterUrl(movie: Movie) {
  if (
    movie.name === "Spider-Man: Into the Spider-Verse" &&
    movie.posterUrl?.includes(incorrectSpiderVersePoster)
  ) {
    return intoSpiderVersePoster;
  }

  return movie.posterUrl || undefined;
}
