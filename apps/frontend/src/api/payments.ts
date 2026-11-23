import type { ApiResponse } from "../types/types"
import { apiClient } from "./client"



type OrderResponse = {
    orderId : string,
    amount : number,
    currency : string,
    keyId : string
}

type RazorpayPaymentResponse = {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
};

type RazorpayCheckoutOptions = {
    key: string;
    order_id: string;
    amount: number;
    currency: string;
    name: string;
    description: string;
    handler: (response: RazorpayPaymentResponse) => void | Promise<void>;
    modal: { ondismiss: () => void };
};

type RazorpayCheckout = { open: () => void };

declare global {
    interface Window {
        Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayCheckout;
    }
}

let razorpayPromise: Promise<NonNullable<Window["Razorpay"]>> | null = null;

export const loadRazorpayCheckout = () => {
    if (window.Razorpay) return Promise.resolve(window.Razorpay);
    if (razorpayPromise) return razorpayPromise;

    razorpayPromise = new Promise((resolve, reject) => {
        const existing = document.querySelector<HTMLScriptElement>("script[data-razorpay-checkout]");
        const script = existing ?? document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;
        script.dataset.razorpayCheckout = "true";
        script.onload = () => {
            if (window.Razorpay) resolve(window.Razorpay);
            else {
                razorpayPromise = null;
                reject(new Error("The payment window did not finish loading. Please try again."));
            }
        };
        script.onerror = () => {
            razorpayPromise = null;
            reject(new Error("Could not load secure checkout. Check your connection and try again."));
        };
        if (!existing) document.body.appendChild(script);
    });
    return razorpayPromise;
};

export const createOrder = async(bookingId : string) => {
    const res = await apiClient.post<ApiResponse<OrderResponse>>(`/payments/bookings/${bookingId}/create-order`);
    return res.data.data;
}

export const verifyPayment = async (data : {
    razorpay_order_id : string,
    razorpay_payment_id : string,
    razorpay_signature : string
}) => {
    const res = await apiClient.post<ApiResponse<null>>("/payments/verify", data);
    return res.data.data;
}
