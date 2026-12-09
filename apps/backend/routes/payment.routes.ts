// Imports the referenced dependencies for this module.
import { Router } from "express";
// Imports the referenced dependencies for this module.
import { PaymentController } from "../controllers/payment.controller";
// Imports the referenced dependencies for this module.
import { authenticate } from "../middlewares/authenticate";
// Makes this declaration or value available to other modules.
export const paymentRouter = Router();

// Completes a statement in the surrounding operation.
paymentRouter.use(authenticate);
// Completes a statement in the surrounding operation.
paymentRouter.post("/bookings/:id/create-order" , PaymentController.createOrder);
// Completes a statement in the surrounding operation.
paymentRouter.post("/verify" , PaymentController.verifyPayment);