// Imports the referenced dependencies for this module.
import { Router } from "express";
// Imports the referenced dependencies for this module.
import { authenticate } from "../middlewares/authenticate";
// Imports the referenced dependencies for this module.
import { BookingController } from "../controllers/booking.controller";
// Imports the referenced dependencies for this module.
import { rateLimiter } from "../middlewares/rateLimiter";
// Makes this declaration or value available to other modules.
export const bookingRouter =  Router();


// Continues the implementation of the surrounding operation.
bookingRouter.use(authenticate)

// Completes a statement in the surrounding operation.
bookingRouter.get("/me", BookingController.getMyBookings);
// Completes a statement in the surrounding operation.
bookingRouter.post("/hold" ,rateLimiter(5,60), BookingController.holdSeats);
// Completes a statement in the surrounding operation.
bookingRouter.post("/:id/confirm" , BookingController.confirmBooking);
// Completes a statement in the surrounding operation.
bookingRouter.post("/:id/cancel" , BookingController.cancelBooking);;
// Completes a statement in the surrounding operation.
bookingRouter.get("/:id", BookingController.getBookingById);
