// Imports the referenced dependencies for this module.
import { db } from "@repo/db";
// Imports the referenced dependencies for this module.
import Razorpay from "razorpay";
// Imports the referenced dependencies for this module.
import crypto from "crypto";
// Imports the referenced dependencies for this module.
import { BookingService } from "./booking.service";

// Declares razorpay for use in the surrounding operation.
const razorpay = new Razorpay({
  // Sets the key id field in the surrounding object or configuration.
  key_id: process.env.RAZORPAY_KEY_ID!,
  // Sets the key secret field in the surrounding object or configuration.
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
// Closes the preceding block, collection, or call.
});

// Makes this declaration or value available to other modules.
export const PaymentService = {
  // Sets the create order field in the surrounding object or configuration.
  createOrder: async (bookingId: string, userId: string) => {
    // Declares booking for use in the surrounding operation.
    const booking = await db.booking.findUnique({ where: { id: bookingId } });
    // Selects the control-flow path for the stated condition or case.
    if (!booking) return { error: "BOOKING_NOT_FOUND" as const };
    // Selects the control-flow path for the stated condition or case.
    if (booking.userId !== userId) return { error: "FORBIDDEN" as const };
    // Selects the control-flow path for the stated condition or case.
    if (booking.status !== "PENDING") return { error: "NOT_PENDING" as const };

    // Declares order for use in the surrounding operation.
    const order = await razorpay.orders.create({ amount: Math.round(booking.totalAmount * 100), currency: "INR", receipt: bookingId });
    // Performs the operation needed at this point in the request flow.
    await db.payment.upsert({
      // Sets the where field in the surrounding object or configuration.
      where: { bookingId },
      // Sets the create field in the surrounding object or configuration.
      create: { bookingId, razorpayOrderId: order.id, amount: booking.totalAmount, status: "CREATED" },
      // Sets the update field in the surrounding object or configuration.
      update: { razorpayOrderId: order.id, status: "CREATED" },
    // Closes the preceding block, collection, or call.
    });
    // Returns the computed value or response from this operation.
    return { data: { orderId: order.id, amount: order.amount, currency: order.currency, keyId: process.env.RAZORPAY_KEY_ID } };
  // Continues the surrounding argument list, collection, or expression.
  },
  // Sets the verify signature field in the surrounding object or configuration.
  verifySignature: (orderId: string, paymentId: string, signature: string) => {
    // Declares expected for use in the surrounding operation.
    const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!).update(`${orderId}|${paymentId}`).digest("hex");
    // Declares expected buffer for use in the surrounding operation.
    const expectedBuffer = Buffer.from(expected);
    // Declares signature buffer for use in the surrounding operation.
    const signatureBuffer = Buffer.from(signature);
    // Returns the computed value or response from this operation.
    return expectedBuffer.length === signatureBuffer.length && crypto.timingSafeEqual(expectedBuffer, signatureBuffer);
  // Continues the surrounding argument list, collection, or expression.
  },
  // Sets the confirm after signature field in the surrounding object or configuration.
  confirmAfterSignature: async (razorpayOrderId: string, razorpayPaymentId: string, userId: string) => {
    // Declares payment for use in the surrounding operation.
    const payment = await db.payment.findUnique({ where: { razorpayOrderId }, include: { booking: true } });
    // Selects the control-flow path for the stated condition or case.
    if (!payment) return { error: "PAYMENT_NOT_FOUND" as const };
    // Selects the control-flow path for the stated condition or case.
    if (payment.booking.userId !== userId) return { error: "FORBIDDEN" as const };
    // Returns the computed value or response from this operation.
    return confirmPayment(payment.id, payment.bookingId, razorpayPaymentId);
  // Continues the surrounding argument list, collection, or expression.
  },
  // Sets the confirm from webhook field in the surrounding object or configuration.
  confirmFromWebhook: async (razorpayOrderId: string, razorpayPaymentId: string) => {
    // Declares payment for use in the surrounding operation.
    const payment = await db.payment.findUnique({ where: { razorpayOrderId } });
    // Selects the control-flow path for the stated condition or case.
    if (!payment) return { error: "PAYMENT_NOT_FOUND" as const };
    // Returns the computed value or response from this operation.
    return confirmPayment(payment.id, payment.bookingId, razorpayPaymentId);
  // Continues the surrounding argument list, collection, or expression.
  },
// Closes the preceding block, collection, or call.
};

// Begins a callable operation for the surrounding feature.
async function confirmPayment(paymentId: string, bookingId: string, razorpayPaymentId: string) {
  // Declares booking for use in the surrounding operation.
  const booking = await db.booking.findUnique({ where: { id: bookingId } });
  // Selects the control-flow path for the stated condition or case.
  if (!booking) return { error: "BOOKING_NOT_FOUND" as const };
  // Selects the control-flow path for the stated condition or case.
  if (booking.status !== "PENDING" && booking.status !== "CONFIRMED") return { error: "NOT_PENDING" as const };

  // Retains the existing note about a callback and the webhook may race a booking already confirmed only needs.
  // A callback and the webhook may race. A booking already confirmed only needs
  // Retains the existing note about its payment record updated any other non pending booking is not chargeable.
  // its payment record updated; any other non-pending booking is not chargeable.
  // Begins a callable operation for the surrounding feature.
  if (booking.status === "CONFIRMED") {
    // Declares payment for use in the surrounding operation.
    const payment = await db.payment.update({ where: { id: paymentId }, data: { status: "PAID", razorpayPaymentId } });
    // Returns the computed value or response from this operation.
    return { data: payment };
  // Closes the preceding block, collection, or call.
  }

  // Declares result for use in the surrounding operation.
  const result = await BookingService.confirmBookingInternal(bookingId);
  // Selects the control-flow path for the stated condition or case.
  if ("error" in result) return result;
  // Declares payment for use in the surrounding operation.
  const payment = await db.payment.update({ where: { id: paymentId }, data: { status: "PAID", razorpayPaymentId } });
  // Returns the computed value or response from this operation.
  return { data: payment };
// Closes the preceding block, collection, or call.
}
