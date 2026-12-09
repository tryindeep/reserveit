// Imports the referenced dependencies for this module.
import { Router } from "express";
// Imports the referenced dependencies for this module.
import { TheaterController } from "../controllers/theater.controller";
// Imports the referenced dependencies for this module.
import { requireApprovedClient } from "../middlewares/requiredApprovalClient";
// Imports the referenced dependencies for this module.
import { authorize } from "../middlewares/authorize";
// Imports the referenced dependencies for this module.
import { authenticate } from "../middlewares/authenticate";
// Makes this declaration or value available to other modules.
export const theaterRouter = Router();


// Retains the existing note about static routes.
// static routes
// Completes a statement in the surrounding operation.
theaterRouter.post("/", authenticate, authorize("CLIENT"), requireApprovedClient, TheaterController.createTheater);
// Completes a statement in the surrounding operation.
theaterRouter.get("/", TheaterController.getAllTheaters);
// Completes a statement in the surrounding operation.
theaterRouter.get("/search", TheaterController.fetchTheater);

// Retains the existing note about dynamic routes.
// dynamic routes
// Completes a statement in the surrounding operation.
theaterRouter.get("/:id", TheaterController.getTheaterById);
// Completes a statement in the surrounding operation.
theaterRouter.patch("/:id", authenticate, authorize("CLIENT"), requireApprovedClient, TheaterController.updateTheater);
// Completes a statement in the surrounding operation.
theaterRouter.delete("/:id", authenticate, authorize("CLIENT"), requireApprovedClient, TheaterController.deleteTheater);

