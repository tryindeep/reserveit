// Imports the referenced dependencies for this module.
import { Router } from "express";
// Imports the referenced dependencies for this module.
import { SeatController } from "../controllers/seat.controller";
// Imports the referenced dependencies for this module.
import { authenticate } from "../middlewares/authenticate";
// Imports the referenced dependencies for this module.
import { authorize } from "../middlewares/authorize";
// Imports the referenced dependencies for this module.
import { requireApprovedClient } from "../middlewares/requiredApprovalClient";
// Makes this declaration or value available to other modules.
export const seatRouter = Router();


// Completes a statement in the surrounding operation.
seatRouter.get("/screens/:screenId/seats" , SeatController.getSeatsByScreen);
// Continues the implementation of the surrounding operation.
seatRouter.post("/screens/:screenId/seats/generate",authenticate,authorize("CLIENT"), requireApprovedClient, SeatController.generateSeats)