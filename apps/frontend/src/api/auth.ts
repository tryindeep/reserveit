// Imports or re-exports a dependency used by this module.
import { apiClient } from "./client";
// Imports or re-exports a dependency used by this module.
import type { ApiResponse, User } from "../types/types";

// Declares a value or type used by the surrounding feature.
type AuthResponse = {user : User, token : string };


// Performs the next step in this module’s existing behavior.
export const login = async( email : string , password : string) => {
    // Declares a value or type used by the surrounding feature.
    const res = await apiClient.post<ApiResponse<AuthResponse>>("/auth/login" , {email , password});
    // Returns the result from this function or callback.
    return res.data.data;
// Closes or separates the surrounding expression.
}

// Performs the next step in this module’s existing behavior.
export const register = async (data : {email : string, password: string, name : string, phone: string }) => {
    // Declares a value or type used by the surrounding feature.
    const res = await apiClient.post<ApiResponse<AuthResponse>>("/auth/register" ,data);
    // Returns the result from this function or callback.
    return  res.data.data;
// Closes or separates the surrounding expression.
}

// Performs the next step in this module’s existing behavior.
export const registerClient = async (data: { email: string; password: string; name: string; phone: string; businessName: string }) => {
    // Declares a value or type used by the surrounding feature.
    const res = await apiClient.post<ApiResponse<AuthResponse>>("/auth/register/client", data);
    // Returns the result from this function or callback.
    return res.data.data;
// Closes or separates the surrounding expression.
};
