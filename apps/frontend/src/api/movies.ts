// Imports or re-exports a dependency used by this module.
import { apiClient } from "./client";
// Imports or re-exports a dependency used by this module.
import type { ApiResponse, Movie } from "../types/types";

// Performs the next step in this module’s existing behavior.
export const getAllMovies = async () => {
    // Declares a value or type used by the surrounding feature.
    const res = await apiClient.get<ApiResponse<Movie[]>>("/movies");
    // Returns the result from this function or callback.
    return res.data.data
// Closes or separates the surrounding expression.
}

// Performs the next step in this module’s existing behavior.
export const getMovieById = async(id : string) => {
    // Declares a value or type used by the surrounding feature.
    const res = await apiClient.get<ApiResponse<Movie>>(`/movies/${id}`);
    // Returns the result from this function or callback.
    return res.data.data;
// Closes or separates the surrounding expression.
}
