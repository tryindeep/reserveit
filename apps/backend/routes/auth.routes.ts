// Imports the referenced dependencies for this module.
import { Router } from "express";
// Makes this declaration or value available to other modules.
export const authRouter =  Router();
// Imports the referenced dependencies for this module.
import { authController } from "../controllers/auth.controller";
// Imports the referenced dependencies for this module.
import { rateLimiter } from "../middlewares/rateLimiter";

// Completes a statement in the surrounding operation.
authRouter.post("/register", authController.register);
// Completes a statement in the surrounding operation.
authRouter.post("/register/client" , authController.registerClient);
// Completes a statement in the surrounding operation.
authRouter.post("/login" ,rateLimiter(5,60), authController.login);

