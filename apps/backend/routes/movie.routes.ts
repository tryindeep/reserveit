// Imports the referenced dependencies for this module.
import { Router } from "express";
// Imports the referenced dependencies for this module.
import { MovieController } from "../controllers/movie.controller";
// Imports the referenced dependencies for this module.
import { authenticate } from "../middlewares/authenticate";
// Imports the referenced dependencies for this module.
import { authorize } from "../middlewares/authorize";
// Makes this declaration or value available to other modules.
export const movieRouter = Router();

// Completes a statement in the surrounding operation.
movieRouter.post("/", authenticate, authorize("SYSTEM_ADMIN"), MovieController.createMovie);
// Completes a statement in the surrounding operation.
movieRouter.get("/", MovieController.getAllMovies);
// Completes a statement in the surrounding operation.
movieRouter.get("/search", MovieController.fetchMovies);

// Completes a statement in the surrounding operation.
movieRouter.get("/:id", MovieController.getMovieById);
// Completes a statement in the surrounding operation.
movieRouter.patch("/:id", authenticate, authorize("SYSTEM_ADMIN"), MovieController.updateMovie);
// Completes a statement in the surrounding operation.
movieRouter.delete("/:id", authenticate, authorize("SYSTEM_ADMIN"), MovieController.deleteMovie);