// Imports the referenced dependencies for this module.
import { Router } from "express";
// Imports the referenced dependencies for this module.
import { TheaterMovieController } from "../controllers/theaterMovie.controller";
// Imports the referenced dependencies for this module.
import { authenticate } from "../middlewares/authenticate";
// Imports the referenced dependencies for this module.
import { authorize } from "../middlewares/authorize";

// Makes this declaration or value available to other modules.
export const theaterMovieRouter = Router();

// Completes a statement in the surrounding operation.
theaterMovieRouter.get("/movies/:movieId/theaters", TheaterMovieController.getTheatersByMovie);
// Completes a statement in the surrounding operation.
theaterMovieRouter.post("/:theaterId/movies/bulk", authenticate, authorize("SYSTEM_ADMIN"), TheaterMovieController.bulkAddMoviesToTheater);
// Completes a statement in the surrounding operation.
theaterMovieRouter.post("/:theaterId/movies/:movieId", authenticate, authorize("SYSTEM_ADMIN"), TheaterMovieController.addMovieToTheater);
// Completes a statement in the surrounding operation.
theaterMovieRouter.delete("/:theaterId/movies/:movieId", authenticate, authorize("SYSTEM_ADMIN"), TheaterMovieController.removeMovieFromTheater);
// Completes a statement in the surrounding operation.
theaterMovieRouter.get("/:theaterId/movies", TheaterMovieController.getMoviesByTheater);