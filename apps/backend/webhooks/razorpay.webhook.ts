// Imports the referenced dependencies for this module.
import type { Request, Response } from "express";
// Imports the referenced dependencies for this module.
import crypto from "crypto";
// Imports the referenced dependencies for this module.
import { PaymentService } from "../services/payment.service";

// Makes this declaration or value available to other modules.
export const handleRazorpayWebHook = async (req: Request, res: Response) => {
  // Begins the block or object that implements the preceding declaration.
  try {
    // Declares signature for use in the surrounding operation.
    const signature = req.headers["x-razorpay-signature"];
    // Selects the control-flow path for the stated condition or case.
    if (typeof signature !== "string" || !Buffer.isBuffer(req.body)) return res.status(400).send("Invalid webhook payload");
    // Declares expected for use in the surrounding operation.
    const expected = crypto.createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!).update(req.body).digest("hex");
    // Declares expected buffer for use in the surrounding operation.
    const expectedBuffer = Buffer.from(expected);
    // Declares signature buffer for use in the surrounding operation.
    const signatureBuffer = Buffer.from(signature);
    // Selects the control-flow path for the stated condition or case.
    if (expectedBuffer.length !== signatureBuffer.length || !crypto.timingSafeEqual(expectedBuffer, signatureBuffer)) return res.status(400).send("Invalid signature");

    // Declares event for use in the surrounding operation.
    const event = JSON.parse(req.body.toString());
    // Begins a callable operation for the surrounding feature.
    if (event.event === "payment.captured") {
      // Declares payment for use in the surrounding operation.
      const payment = event.payload?.payment?.entity;
      // Selects the control-flow path for the stated condition or case.
      if (!payment?.order_id || !payment?.id) return res.status(400).send("Invalid payment event");
      // Declares result for use in the surrounding operation.
      const result = await PaymentService.confirmFromWebhook(payment.order_id, payment.id);
      // Selects the control-flow path for the stated condition or case.
      if ("error" in result) throw new Error(result.error);
    // Closes the preceding block, collection, or call.
    }
    // Returns the computed value or response from this operation.
    return res.status(200).send("OK!");
  // Begins the block or object that implements the preceding declaration.
  } catch (error) {
    // Performs the operation needed at this point in the request flow.
    console.error("Failed to process Razorpay webhook:", error);
    // Returns the computed value or response from this operation.
    return res.status(500).send("Webhook processing failed");
  // Closes the preceding block, collection, or call.
  }
// Closes the preceding block, collection, or call.
};
