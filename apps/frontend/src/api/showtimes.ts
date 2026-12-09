// Imports or re-exports a dependency used by this module.
import { apiClient } from "./client";
// Imports or re-exports a dependency used by this module.
import type { ApiResponse, Showtime, ShowtimeSeat } from "../types/types";

// Performs the next step in this module’s existing behavior.
export const getShowtimesByMovie = async(movieId : string) => {
    // Declares a value or type used by the surrounding feature.
    const res = await apiClient.get<ApiResponse<Showtime[]>>(`/movies/${movieId}/showtimes`);
    // Returns the result from this function or callback.
    return res.data.data;
// Closes or separates the surrounding expression.
}

// Performs the next step in this module’s existing behavior.
export const getShowtime = async (showtimeId: string) => {
    // Declares a value or type used by the surrounding feature.
    const res = await apiClient.get<ApiResponse<Showtime>>(`/showtimes/${showtimeId}`);
    // Returns the result from this function or callback.
    return res.data.data;
// Closes or separates the surrounding expression.
}

// Performs the next step in this module’s existing behavior.
export const getShowtimeSeats =  async(showtimeId : string) => {
    // Declares a value or type used by the surrounding feature.
    const res = await apiClient.get<ApiResponse<ShowtimeSeat[]>>(`/showtimes/${showtimeId}/seats`);
    // Returns the result from this function or callback.
    return res.data.data
// Closes or separates the surrounding expression.
}
