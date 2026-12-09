// Imports the referenced dependencies for this module.
import z from "zod";
// Imports the referenced dependencies for this module.
import { MovieService } from "../services/movie.service";
// Imports the referenced dependencies for this module.
import { asyncHandler } from "../utils/asyncHandler";
// Imports the referenced dependencies for this module.
import type { RequestHandler } from "express";
// Imports the referenced dependencies for this module.
import { sendError, sendSuccess } from "../utils/responseBody";
// Imports the referenced dependencies for this module.
import { createMovieSchema, updateMovieSchema } from "../validators/movie.validator";

// Defines the type shape used to validate related values.
type MovieControllerType = {
    // Sets the create movie field in the surrounding object or configuration.
    createMovie  : RequestHandler,
    // Sets the get all movies field in the surrounding object or configuration.
    getAllMovies : RequestHandler,
    // Sets the get movie by id field in the surrounding object or configuration.
    getMovieById : RequestHandler,
    // Sets the fetch movies field in the surrounding object or configuration.
    fetchMovies  : RequestHandler
    // Sets the update movie field in the surrounding object or configuration.
    updateMovie  : RequestHandler,
    // Sets the delete movie field in the surrounding object or configuration.
    deleteMovie  : RequestHandler,
// Closes the preceding block, collection, or call.
}

// Makes this declaration or value available to other modules.
export const MovieController : MovieControllerType = {

    // Retains the existing note about create.
    // CREATE
    // Sets the create movie field in the surrounding object or configuration.
    createMovie:  asyncHandler(async (req,res) => {
            // Declares parsed for use in the surrounding operation.
            const parsed = createMovieSchema.safeParse(req.body);
            // Begins a callable operation for the surrounding feature.
            if(!parsed.success) {
                // Returns the computed value or response from this operation.
                return sendError(res , 400 , "Invalid" , parsed.error.issues);
            // Closes the preceding block, collection, or call.
            }
            // Declares movie for use in the surrounding operation.
            const movie = await MovieService.createMovie({
                // Continues the surrounding argument list, collection, or expression.
                ...parsed.data,
                // Sets the release date field in the surrounding object or configuration.
                releaseDate: parsed.data.releaseDate.toISOString(),
            // Continues the implementation of the surrounding operation.
            })
            // Returns the computed value or response from this operation.
            return sendSuccess(res , 201, movie, "Successfully created the movie");
        // Closes the preceding block, collection, or call.
        }
    // Closes the preceding block, collection, or call.
    ),

    // Retains the existing note about get all movies.
    // GET ALL MOVIES
    // Sets the get all movies field in the surrounding object or configuration.
    getAllMovies : asyncHandler(async ( req, res) => {
        // Declares movies for use in the surrounding operation.
        const movies = await MovieService.getAllMovies();
        // Returns the computed value or response from this operation.
        return sendSuccess(res , 200, movies)
    // Continues the surrounding argument list, collection, or expression.
    }),

    // Retains the existing note about get movie by id.
    // GET MOVIE BY ID
    // Sets the get movie by id field in the surrounding object or configuration.
    getMovieById : asyncHandler(async (req , res) => {
            // Declares the surrounding operation for use in the surrounding operation.
            const { id } = req.params;
            // Begins a callable operation for the surrounding feature.
            if (typeof id !== "string" || !id.trim()) {
                // Returns the computed value or response from this operation.
                return sendError(res, 400, "Invalid movie id");
            // Closes the preceding block, collection, or call.
            }
            // Declares movie for use in the surrounding operation.
            const movie = await MovieService.getMovieById(id);
            // Begins a callable operation for the surrounding feature.
            if(!movie){
                // Returns the computed value or response from this operation.
                return sendError(res , 404, "Movie not found")
            // Closes the preceding block, collection, or call.
            }
            // Returns the computed value or response from this operation.
            return sendSuccess(res , 200, movie)
    // Continues the surrounding argument list, collection, or expression.
    }),


    // Retains the existing note about fetch movie by name.
    // fetch movie by name
    // Sets the fetch movies field in the surrounding object or configuration.
    fetchMovies : asyncHandler(async (req , res) => {
            // Declares name for use in the surrounding operation.
            const name = req.query.name;
            // Begins a callable operation for the surrounding feature.
            if (typeof name !== "string" || !name.trim()) {
                // Returns the computed value or response from this operation.
                return sendError(res, 400, "Invalid movie name");
            // Closes the preceding block, collection, or call.
            }
            // Declares found movies for use in the surrounding operation.
            const foundMovies = await MovieService.fetchMovies(name);
            // Begins a callable operation for the surrounding feature.
            if(!foundMovies || foundMovies.length == 0){
                // Returns the computed value or response from this operation.
                return sendError(res , 404, "Not found any movies on this name");
            // Closes the preceding block, collection, or call.
            }
            // Returns the computed value or response from this operation.
            return sendSuccess(res , 200, foundMovies);
    // Continues the surrounding argument list, collection, or expression.
    }),
    // Retains the existing note about update.
    // update
    // Sets the update movie field in the surrounding object or configuration.
    updateMovie :  asyncHandler(async (req , res) => {
            // Declares the surrounding operation for use in the surrounding operation.
            const { id } = req.params;
            // Begins a callable operation for the surrounding feature.
            if (typeof id !== "string" || !id.trim()) {
                // Returns the computed value or response from this operation.
                return sendError(res, 400, "Invalid movie id");
            // Closes the preceding block, collection, or call.
            }
            // Declares parsed for use in the surrounding operation.
            const parsed = updateMovieSchema.safeParse(req.body);
            // Begins a callable operation for the surrounding feature.
            if(!parsed.success) {
                // Returns the computed value or response from this operation.
                return sendError(res , 400, "Invalid Input", parsed.error.issues);
            // Closes the preceding block, collection, or call.
            }
            // Declares update data for use in the surrounding operation.
            const updateData = {
                // Continues the surrounding argument list, collection, or expression.
                ...parsed.data,
                // Sets the release date field in the surrounding object or configuration.
                releaseDate: parsed.data.releaseDate?.toISOString(),
            // Closes the preceding block, collection, or call.
            };
            // Declares updated movie for use in the surrounding operation.
            const updatedMovie = await MovieService.updateMovie(id , updateData)
            // Begins a callable operation for the surrounding feature.
            if(!updatedMovie){
                // Returns the computed value or response from this operation.
                return sendError(res , 404, "Movie not found")
            // Closes the preceding block, collection, or call.
            }
            // Returns the computed value or response from this operation.
            return sendSuccess(res, 200, updatedMovie, "Movie has been updated")
    // Continues the surrounding argument list, collection, or expression.
    }),

    // Retains the existing note about delete movie.
    // Delete Movie
    // Sets the delete movie field in the surrounding object or configuration.
    deleteMovie : asyncHandler(async (req , res) => {
            // Declares the surrounding operation for use in the surrounding operation.
            const { id } = req.params;
            // Begins a callable operation for the surrounding feature.
            if (typeof id !== "string" || !id.trim()) {
                // Returns the computed value or response from this operation.
                return sendError(res, 400, "Invalid movie id");
            // Closes the preceding block, collection, or call.
            }
            // Declares deleted for use in the surrounding operation.
            const deleted = await MovieService.deleteMovie(id);
            // Begins a callable operation for the surrounding feature.
            if(!deleted){
                // Returns the computed value or response from this operation.
                return sendError(res, 404, "Movie not found")
            // Closes the preceding block, collection, or call.
            }
            // Returns the computed value or response from this operation.
            return sendSuccess (res, 200, deleted, "Movie deleted successfully")
    // Continues the implementation of the surrounding operation.
    })
// Closes the preceding block, collection, or call.
};