// Imports the referenced dependencies for this module.
import z from "zod"

// Makes this declaration or value available to other modules.
export const verifyPaymentSchema = z.object({
    // Sets the razorpay order id field in the surrounding object or configuration.
    razorpay_order_id : z.string().min(1),
    // Sets the razorpay payment id field in the surrounding object or configuration.
    razorpay_payment_id: z.string().min(1),
    // Sets the razorpay signature field in the surrounding object or configuration.
    razorpay_signature: z.string().min(1)
// Continues the implementation of the surrounding operation.
})