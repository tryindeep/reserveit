// Imports the referenced dependencies for this module.
import { Router } from "express";
// Imports the referenced dependencies for this module.
import { authenticate } from "../middlewares/authenticate";
// Imports the referenced dependencies for this module.
import { authorize } from "../middlewares/authorize";
// Imports the referenced dependencies for this module.
import { requireApprovedClient } from "../middlewares/requiredApprovalClient";
// Imports the referenced dependencies for this module.
import { ShowtimeController } from "../controllers/showtime.controller";

// Makes this declaration or value available to other modules.
export const showtimeRouter = Router();


// Completes a statement in the surrounding operation.
showtimeRouter.get("/screens/:screenId/showtimes" , ShowtimeController.getShowtimesByScreen);
// Completes a statement in the surrounding operation.
showtimeRouter.get("/movies/:movieId/showtimes" , ShowtimeController.getShowtimesByMovie);
// Completes a statement in the surrounding operation.
showtimeRouter.get("/showtimes/:id" , ShowtimeController.getShowtimeById);

// Completes a statement in the surrounding operation.
showtimeRouter.post("/showtimes" ,authenticate, authorize("CLIENT"), requireApprovedClient, ShowtimeController.createShowtime);
// Completes a statement in the surrounding operation.
showtimeRouter.patch("/showtimes/:id" ,authenticate, authorize("CLIENT"), requireApprovedClient, ShowtimeController.updateShowtime);
// Completes a statement in the surrounding operation.
showtimeRouter.delete("/showtimes/:id" ,authenticate, authorize("CLIENT"), requireApprovedClient, ShowtimeController.deleteShowtime);
// Completes a statement in the surrounding operation.
showtimeRouter.get("/showtimes/:id/seats", ShowtimeController.getShowtimeSeats);


