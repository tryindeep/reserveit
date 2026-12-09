// Imports or re-exports a dependency used by this module.
import type { ApiResponse, Booking, BookingSummary } from "../types/types"
// Imports or re-exports a dependency used by this module.
import { apiClient } from "./client"


// Performs the next step in this module’s existing behavior.
export const holdSeats = async (showtimeId : string, seatIds : string[]) => {
    // Declares a value or type used by the surrounding feature.
    const res = await apiClient.post<ApiResponse<Booking>>("/bookings/hold" , {showtimeId , seatIds});
    // Returns the result from this function or callback.
    return res.data.data;
// Closes or separates the surrounding expression.
}

// Performs the next step in this module’s existing behavior.
export const getBookingById = async(id : string) => {
    // Declares a value or type used by the surrounding feature.
    const res = await apiClient.get<ApiResponse<Booking>>(`/bookings/${id}`);
    // Returns the result from this function or callback.
    return res.data.data;
// Closes or separates the surrounding expression.
}

// Performs the next step in this module’s existing behavior.
export const getMyBookings = async () => {
    // Declares a value or type used by the surrounding feature.
    const res = await apiClient.get<ApiResponse<BookingSummary[]>>("/bookings/me");
    // Returns the result from this function or callback.
    return res.data.data;
// Closes or separates the surrounding expression.
}
