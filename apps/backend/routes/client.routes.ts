// Imports the referenced dependencies for this module.
import { Router } from "express";
// Imports the referenced dependencies for this module.
import { authenticate } from "../middlewares/authenticate";
// Imports the referenced dependencies for this module.
import { authorize } from "../middlewares/authorize";
// Imports the referenced dependencies for this module.
import { ClientController } from "../controllers/client.controller";

// Makes this declaration or value available to other modules.
export const clientRouter = Router();

// Completes a statement in the surrounding operation.
clientRouter.get("/me", authenticate, authorize("CLIENT"), ClientController.getMyClient);
// Completes a statement in the surrounding operation.
clientRouter.get("/me/theaters", authenticate, authorize("CLIENT"), ClientController.getMyTheaters);
// Completes a statement in the surrounding operation.
clientRouter.get("/pending", authenticate, authorize("SYSTEM_ADMIN"), ClientController.getPendingClients);
// Completes a statement in the surrounding operation.
clientRouter.get("/:id", authenticate, authorize("SYSTEM_ADMIN"), ClientController.getClientById);
// Completes a statement in the surrounding operation.
clientRouter.patch("/:id/status", authenticate, authorize("SYSTEM_ADMIN"), ClientController.updateClientStatus);
