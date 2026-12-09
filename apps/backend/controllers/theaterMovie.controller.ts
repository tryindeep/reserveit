// Imports the referenced dependencies for this module.
import type { RequestHandler } from "express"
// Imports the referenced dependencies for this module.
import { theaterMovieService } from "../services/theaterMovie.service"
// Imports the referenced dependencies for this module.
import { asyncHandler } from "../utils/asyncHandler"
// Imports the referenced dependencies for this module.
import { sendError, sendSuccess } from "../utils/responseBody"
// Imports the referenced dependencies for this module.
import { bulkAddMoviesSchema } from "../validators/theaterMovie.validator"

// Defines the type shape used to validate related values.
type TheaterMovieControllerType = {
            // Sets the add movie to theater field in the surrounding object or configuration.
            addMovieToTheater : RequestHandler,
            // Sets the remove movie from theater field in the surrounding object or configuration.
            removeMovieFromTheater : RequestHandler,
            // Sets the get movies by theater field in the surrounding object or configuration.
            getMoviesByTheater : RequestHandler,
            // Sets the get theaters by movie field in the surrounding object or configuration.
            getTheatersByMovie : RequestHandler,
            // Sets the bulk add movies to theater field in the surrounding object or configuration.
            bulkAddMoviesToTheater: RequestHandler
        // Closes the preceding block, collection, or call.
        }

// Makes this declaration or value available to other modules.
export const TheaterMovieController : TheaterMovieControllerType = {

    // Retains the existing note about add movie to the theater.
    // ADD MOVIE TO THE THEATER
    // Sets the add movie to theater field in the surrounding object or configuration.
    addMovieToTheater : asyncHandler(async(req, res) => {
        // Declares movie id for use in the surrounding operation.
        const {movieId, theaterId} = req.params;
        // Begins a callable operation for the surrounding feature.
        if(typeof theaterId !== "string" || !theaterId.trim()){
            // Returns the computed value or response from this operation.
            return sendError(res , 400, "Invalid Theater ID");
        // Closes the preceding block, collection, or call.
        }
        // Begins a callable operation for the surrounding feature.
        if(typeof movieId !== "string" || !movieId.trim()){
            // Returns the computed value or response from this operation.
            return sendError(res , 400, "Invalid Movie ID");
        // Closes the preceding block, collection, or call.
        }

        // Declares result for use in the surrounding operation.
        const result = await theaterMovieService.addMovieToTheater(theaterId, movieId);
        // Begins a callable operation for the surrounding feature.
        if("error" in result) {
            // Begins a callable operation for the surrounding feature.
            if(result.error === "THEATER_NOT_FOUND"){
                // Returns the computed value or response from this operation.
                return sendError(res , 404, "Theater not found");
            // Closes the preceding block, collection, or call.
            }
            // Begins a callable operation for the surrounding feature.
            if(result.error === "MOVIE_NOT_FOUND"){
                // Returns the computed value or response from this operation.
                return sendError(res , 404, "Movie not found");
            // Closes the preceding block, collection, or call.
            }
            // Begins a callable operation for the surrounding feature.
            if(result.error === "ALREADY_EXISTS"){
                // Returns the computed value or response from this operation.
                return sendError(res , 409, "Movie already added to the theater");
            // Closes the preceding block, collection, or call.
            }
        // Closes the preceding block, collection, or call.
        }
        // Returns the computed value or response from this operation.
        return sendSuccess(res , 201, result.data, "Movie added to the theater Successfully")
    // Continues the surrounding argument list, collection, or expression.
    }),


    // Retains the existing note about bulk add movies to theater.
    //  bulk Add Movies To Theater
    // Sets the bulk add movies to theater field in the surrounding object or configuration.
    bulkAddMoviesToTheater : asyncHandler(async(req , res) => {
        // Declares theater id for use in the surrounding operation.
        const {theaterId} = req.params;
         // Begins a callable operation for the surrounding feature.
         if(typeof theaterId !== "string" || !theaterId.trim()){
            // Returns the computed value or response from this operation.
            return sendError(res , 400, "Invalid Theater ID");
        // Closes the preceding block, collection, or call.
        }
        // Declares parsed for use in the surrounding operation.
        const parsed = bulkAddMoviesSchema.safeParse(req.body);
        // Begins a callable operation for the surrounding feature.
        if(!parsed.success){
            // Returns the computed value or response from this operation.
            return sendError(res, 400, "Invalid Input", parsed.error.issues);
        // Closes the preceding block, collection, or call.
        }
        // Declares result for use in the surrounding operation.
        const result = await theaterMovieService.bulkAddMoviesToTheater(theaterId, parsed.data.movieIds);
        // Begins a callable operation for the surrounding feature.
        if ("error" in result) {
            // Returns the computed value or response from this operation.
            return sendError(res, 404, "Theater not found");
        // Closes the preceding block, collection, or call.
        }
        // Returns the computed value or response from this operation.
        return sendSuccess(res, 201, result.data, "Bulk movie add processed");
    // Continues the surrounding argument list, collection, or expression.
    }),

    // Sets the remove movie from theater field in the surrounding object or configuration.
    removeMovieFromTheater : asyncHandler(async(req, res) => {
        // Declares movie id for use in the surrounding operation.
        const {movieId, theaterId} = req.params;
        // Begins a callable operation for the surrounding feature.
        if(typeof theaterId !== "string" || !theaterId.trim()){
            // Returns the computed value or response from this operation.
            return sendError(res , 400, "Invalid Theater ID");
        // Closes the preceding block, collection, or call.
        }
        // Begins a callable operation for the surrounding feature.
        if(typeof movieId !== "string" || !movieId.trim()){
            // Returns the computed value or response from this operation.
            return sendError(res , 400, "Invalid Movie ID");
        // Closes the preceding block, collection, or call.
        }
        // Declares removed for use in the surrounding operation.
        const removed = await theaterMovieService.removeMovieFromTheater(theaterId, movieId);
        // Begins a callable operation for the surrounding feature.
        if(!removed){
            // Returns the computed value or response from this operation.
            return sendError(res , 404, "This movie is not running in this theater")
        // Closes the preceding block, collection, or call.
        }
        // Returns the computed value or response from this operation.
        return sendSuccess(res, 200, removed, "Movie removed from theater");
    // Continues the surrounding argument list, collection, or expression.
    }),

    // Retains the existing note about get all movies running in a theater.
    // GET ALL MOVIES RUNNING IN A THEATER
    // Sets the get movies by theater field in the surrounding object or configuration.
    getMoviesByTheater : asyncHandler(async(req,res) => {
        // Declares theater id for use in the surrounding operation.
        const {theaterId} = req.params;
        // Begins a callable operation for the surrounding feature.
        if(typeof theaterId !== "string" || !theaterId.trim()){
            // Returns the computed value or response from this operation.
            return sendError(res , 400, "Invalid Theater ID");
        // Closes the preceding block, collection, or call.
        }
        // Declares movies for use in the surrounding operation.
        const movies = await theaterMovieService.getMoviesByTheater(theaterId);
        // Returns the computed value or response from this operation.
        return sendSuccess(res,200,movies);
    // Continues the surrounding argument list, collection, or expression.
    }),

     // Retains the existing note about get all theaters showing a movie.
     // GET ALL THEATERS SHOWING A MOVIE
     // Sets the get theaters by movie field in the surrounding object or configuration.
     getTheatersByMovie : asyncHandler(async(req , res) => {
        // Declares movie id for use in the surrounding operation.
        const {movieId} = req.params;
        // Begins a callable operation for the surrounding feature.
        if(typeof movieId !== "string" || !movieId.trim()){
            // Returns the computed value or response from this operation.
            return sendError(res , 400, "Invalid Movie ID");
        // Closes the preceding block, collection, or call.
        }
        // Declares theaters for use in the surrounding operation.
        const theaters = await theaterMovieService.getTheatersByMovie(movieId);
        // Returns the computed value or response from this operation.
        return sendSuccess(res,200,theaters);
     // Continues the implementation of the surrounding operation.
     })
// Closes the preceding block, collection, or call.
}