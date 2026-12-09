// Imports the referenced dependencies for this module.
import { Router } from "express";
// Imports the referenced dependencies for this module.
import { ScreenController } from "../controllers/screen.controller";
// Imports the referenced dependencies for this module.
import { authenticate } from "../middlewares/authenticate";
// Imports the referenced dependencies for this module.
import { authorize } from "../middlewares/authorize";
// Imports the referenced dependencies for this module.
import { requireApprovedClient } from "../middlewares/requiredApprovalClient";
// Makes this declaration or value available to other modules.
export const screenRouter = Router();


// Completes a statement in the surrounding operation.
screenRouter.get("/theaters/:theaterId/screens", ScreenController.getScreensByTheater);
// Completes a statement in the surrounding operation.
screenRouter.get("/screens/:id" , ScreenController.getScreenById);

// Completes a statement in the surrounding operation.
screenRouter.post("/theaters/:theaterId/screens" , authenticate, authorize("CLIENT"),requireApprovedClient, ScreenController.createScreen);
// Completes a statement in the surrounding operation.
screenRouter.patch("/screens/:id" , authenticate, authorize("CLIENT"),requireApprovedClient, ScreenController.updateScreen);
// Completes a statement in the surrounding operation.
screenRouter.delete("/screens/:id" , authenticate, authorize("CLIENT"),requireApprovedClient, ScreenController.deleteScreen);


