// Imports or re-exports a dependency used by this module.
import type { ApiResponse } from "../types/types"
// Imports or re-exports a dependency used by this module.
import { apiClient } from "./client"



// Declares a value or type used by the surrounding feature.
type OrderResponse = {
    // Performs the next step in this module’s existing behavior.
    orderId : string,
    // Performs the next step in this module’s existing behavior.
    amount : number,
    // Performs the next step in this module’s existing behavior.
    currency : string,
    // Performs the next step in this module’s existing behavior.
    keyId : string
// Closes or separates the surrounding expression.
}

// Declares a value or type used by the surrounding feature.
type RazorpayPaymentResponse = {
    // Performs the next step in this module’s existing behavior.
    razorpay_order_id: string;
    // Performs the next step in this module’s existing behavior.
    razorpay_payment_id: string;
    // Performs the next step in this module’s existing behavior.
    razorpay_signature: string;
// Closes or separates the surrounding expression.
};

// Declares a value or type used by the surrounding feature.
type RazorpayCheckoutOptions = {
    // Performs the next step in this module’s existing behavior.
    key: string;
    // Performs the next step in this module’s existing behavior.
    order_id: string;
    // Performs the next step in this module’s existing behavior.
    amount: number;
    // Performs the next step in this module’s existing behavior.
    currency: string;
    // Performs the next step in this module’s existing behavior.
    name: string;
    // Performs the next step in this module’s existing behavior.
    description: string;
    // Performs the next step in this module’s existing behavior.
    handler: (response: RazorpayPaymentResponse) => void | Promise<void>;
    // Performs the next step in this module’s existing behavior.
    modal: { ondismiss: () => void };
// Closes or separates the surrounding expression.
};

// Declares a value or type used by the surrounding feature.
type RazorpayCheckout = { open: () => void };

// Performs the next step in this module’s existing behavior.
declare global {
    // Declares a value or type used by the surrounding feature.
    interface Window {
        // Performs the next step in this module’s existing behavior.
        Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayCheckout;
    // Closes or separates the surrounding expression.
    }
// Closes or separates the surrounding expression.
}

// Declares a value or type used by the surrounding feature.
let razorpayPromise: Promise<NonNullable<Window["Razorpay"]>> | null = null;

// Performs the next step in this module’s existing behavior.
export const loadRazorpayCheckout = () => {
    // Controls the conditional or error-handling flow for this operation.
    if (window.Razorpay) return Promise.resolve(window.Razorpay);
    // Controls the conditional or error-handling flow for this operation.
    if (razorpayPromise) return razorpayPromise;

    // Performs the next step in this module’s existing behavior.
    razorpayPromise = new Promise((resolve, reject) => {
        // Declares a value or type used by the surrounding feature.
        const existing = document.querySelector<HTMLScriptElement>("script[data-razorpay-checkout]");
        // Declares a value or type used by the surrounding feature.
        const script = existing ?? document.createElement("script");
        // Performs the next step in this module’s existing behavior.
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        // Performs the next step in this module’s existing behavior.
        script.async = true;
        // Performs the next step in this module’s existing behavior.
        script.dataset.razorpayCheckout = "true";
        // Performs the next step in this module’s existing behavior.
        script.onload = () => {
            // Controls the conditional or error-handling flow for this operation.
            if (window.Razorpay) resolve(window.Razorpay);
            // Controls the conditional or error-handling flow for this operation.
            else {
                // Performs the next step in this module’s existing behavior.
                razorpayPromise = null;
                // Performs the next step in this module’s existing behavior.
                reject(new Error("The payment window did not finish loading. Please try again."));
            // Closes or separates the surrounding expression.
            }
        // Closes or separates the surrounding expression.
        };
        // Performs the next step in this module’s existing behavior.
        script.onerror = () => {
            // Performs the next step in this module’s existing behavior.
            razorpayPromise = null;
            // Performs the next step in this module’s existing behavior.
            reject(new Error("Could not load secure checkout. Check your connection and try again."));
        // Closes or separates the surrounding expression.
        };
        // Controls the conditional or error-handling flow for this operation.
        if (!existing) document.body.appendChild(script);
    // Closes or separates the surrounding expression.
    });
    // Returns the result from this function or callback.
    return razorpayPromise;
// Closes or separates the surrounding expression.
};

// Performs the next step in this module’s existing behavior.
export const createOrder = async(bookingId : string) => {
    // Declares a value or type used by the surrounding feature.
    const res = await apiClient.post<ApiResponse<OrderResponse>>(`/payments/bookings/${bookingId}/create-order`);
    // Returns the result from this function or callback.
    return res.data.data;
// Closes or separates the surrounding expression.
}

// Performs the next step in this module’s existing behavior.
export const verifyPayment = async (data : {
    // Performs the next step in this module’s existing behavior.
    razorpay_order_id : string,
    // Performs the next step in this module’s existing behavior.
    razorpay_payment_id : string,
    // Performs the next step in this module’s existing behavior.
    razorpay_signature : string
// Closes or separates the surrounding expression.
}) => {
    // Declares a value or type used by the surrounding feature.
    const res = await apiClient.post<ApiResponse<null>>("/payments/verify", data);
    // Returns the result from this function or callback.
    return res.data.data;
// Closes or separates the surrounding expression.
}
