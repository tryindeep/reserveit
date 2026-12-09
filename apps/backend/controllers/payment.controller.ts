// Imports the referenced dependencies for this module.
import type { RequestHandler } from "express";
// Imports the referenced dependencies for this module.
import { sendError, sendSuccess } from "../utils/responseBody";
// Imports the referenced dependencies for this module.
import { PaymentService } from "../services/payment.service";
// Imports the referenced dependencies for this module.
import { handleServiceError } from "../utils/errorMap";
// Imports the referenced dependencies for this module.
import { asyncHandler } from "../utils/asyncHandler";
// Imports the referenced dependencies for this module.
import { verifyPaymentSchema } from "../validators/payment.validator";

// Defines the type shape used to validate related values.
type PaymentControllerType = {
  // Sets the create order field in the surrounding object or configuration.
  createOrder: RequestHandler;
  // Sets the verify payment field in the surrounding object or configuration.
  verifyPayment: RequestHandler;
// Closes the preceding block, collection, or call.
};
// Makes this declaration or value available to other modules.
export const PaymentController: PaymentControllerType = {
  // Sets the create order field in the surrounding object or configuration.
  createOrder: asyncHandler(async (req, res) => {
    // Declares the surrounding operation for use in the surrounding operation.
    const { id } = req.params;
    // Selects the control-flow path for the stated condition or case.
    if (typeof id !== "string" || !id.trim())
      // Returns the computed value or response from this operation.
      return sendError(res, 400, "Invalid Booking Id!");
    // Declares result for use in the surrounding operation.
    const result = await PaymentService.createOrder(id, req.user!.userId);
    // Selects the control-flow path for the stated condition or case.
    if ("error" in result)
      // Returns the computed value or response from this operation.
      return handleServiceError(res, result.error ?? "Unknown Error");
    // Returns the computed value or response from this operation.
    return sendSuccess(res, 201, result.data, "Order Created!");
  // Continues the surrounding argument list, collection, or expression.
  }),
  // Sets the verify payment field in the surrounding object or configuration.
  verifyPayment: asyncHandler(async (req, res) => {
    // Declares parsed for use in the surrounding operation.
    const parsed = verifyPaymentSchema.safeParse(req.body);
    // Selects the control-flow path for the stated condition or case.
    if (!parsed.success)
      // Returns the computed value or response from this operation.
      return sendError(res, 400, "Invalid Input", parsed.error.issues);
    // Declares is valid for use in the surrounding operation.
    const isValid = PaymentService.verifySignature(
      // Continues the surrounding argument list, collection, or expression.
      parsed.data.razorpay_order_id,
      // Continues the surrounding argument list, collection, or expression.
      parsed.data.razorpay_payment_id,
      // Continues the surrounding argument list, collection, or expression.
      parsed.data.razorpay_signature,
    // Closes the preceding block, collection, or call.
    );
    // Selects the control-flow path for the stated condition or case.
    if (!isValid) return sendError(res, 400, "Invalid payment signature");
    // Declares result for use in the surrounding operation.
    const result = await PaymentService.confirmAfterSignature(
      // Continues the surrounding argument list, collection, or expression.
      parsed.data.razorpay_order_id,
      // Continues the surrounding argument list, collection, or expression.
      parsed.data.razorpay_payment_id,
      // Continues the surrounding argument list, collection, or expression.
      req.user!.userId,
    // Closes the preceding block, collection, or call.
    );
    // Selects the control-flow path for the stated condition or case.
    if ("error" in result)
      // Returns the computed value or response from this operation.
      return handleServiceError(res, result.error ?? "Unknown Error");
    // Returns the computed value or response from this operation.
    return sendSuccess(
      // Continues the surrounding argument list, collection, or expression.
      res,
      // Continues the surrounding argument list, collection, or expression.
      200,
      // Continues the surrounding argument list, collection, or expression.
      result.data,
      // Continues the surrounding argument list, collection, or expression.
      "Payment verified and booking confirmed",
    // Closes the preceding block, collection, or call.
    );
  // Continues the surrounding argument list, collection, or expression.
  }),
// Closes the preceding block, collection, or call.
};
