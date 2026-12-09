// Imports the referenced dependencies for this module.
import { db, Prisma } from "@repo/db";

// Makes this declaration or value available to other modules.
export const theaterMovieService = {

    // Retains the existing note about add movie to the theater.
    // ADD MOVIE TO THE THEATER
    // Sets the add movie to theater field in the surrounding object or configuration.
    addMovieToTheater : async(theaterId : string, movieId: string) => {

        // Declares theater for use in the surrounding operation.
        const theater = await db.theater.findUnique({where: {id : theaterId}})
        // Selects the control-flow path for the stated condition or case.
        if(!theater) return {
            // Sets the error field in the surrounding object or configuration.
            error : "THEATER_NOT_FOUND" as const
        // Closes the preceding block, collection, or call.
        };

        // Declares movie for use in the surrounding operation.
        const movie = await db.movie.findUnique({where: {id : movieId}})
        // Selects the control-flow path for the stated condition or case.
        if(!movie) return {
            // Sets the error field in the surrounding object or configuration.
            error : "MOVIE_NOT_FOUND" as const
        // Closes the preceding block, collection, or call.
        };

        // Declares existing for use in the surrounding operation.
        const existing = await db.theaterMovie.findUnique({
            // Sets the where field in the surrounding object or configuration.
            where : { theaterId_movieId : {theaterId , movieId}}
        // Closes the preceding block, collection, or call.
        });

        // Begins a callable operation for the surrounding feature.
        if(existing){
            // Returns the computed value or response from this operation.
            return {error : "ALREADY_EXISTS" as const};
        // Closes the preceding block, collection, or call.
        }

        // Declares created for use in the surrounding operation.
        const created = await db.theaterMovie.create({
            // Sets the data field in the surrounding object or configuration.
            data : { theaterId , movieId}
        // Closes the preceding block, collection, or call.
        });
        // Returns the computed value or response from this operation.
        return {data : created};
    // Continues the surrounding argument list, collection, or expression.
    },
    // Retains the existing note about bulk add movies to theater.
    // bulk Add Movies To Theater
    // Sets the bulk add movies to theater field in the surrounding object or configuration.
    bulkAddMoviesToTheater: async (theaterId: string, movieIds: string[]) => {
    // Declares theater for use in the surrounding operation.
    const theater = await db.theater.findUnique({ where: { id: theaterId } });
    // Selects the control-flow path for the stated condition or case.
    if (!theater) return { error: "THEATER_NOT_FOUND" as const };

    // Declares results for use in the surrounding operation.
    const results = await Promise.all(
        // Begins the block or object that implements the preceding declaration.
        movieIds.map(async (movieId) => {
        // Declares movie for use in the surrounding operation.
        const movie = await db.movie.findUnique({ where: { id: movieId } });
        // Selects the control-flow path for the stated condition or case.
        if (!movie) return { movieId, status: "MOVIE_NOT_FOUND" as const };

        // Declares existing for use in the surrounding operation.
        const existing = await db.theaterMovie.findUnique({
            // Sets the where field in the surrounding object or configuration.
            where: { theaterId_movieId: { theaterId, movieId } },
        // Closes the preceding block, collection, or call.
        });
        // Selects the control-flow path for the stated condition or case.
        if (existing) return { movieId, status: "ALREADY_EXISTS" as const };

        // Declares created for use in the surrounding operation.
        const created = await db.theaterMovie.create({ data: { theaterId, movieId } });
        // Returns the computed value or response from this operation.
        return { movieId, status: "ADDED" as const, data: created };
        // Continues the implementation of the surrounding operation.
        })
    // Closes the preceding block, collection, or call.
    );

    // Returns the computed value or response from this operation.
    return { data: results };
    // Continues the surrounding argument list, collection, or expression.
    },
    // Retains the existing note about remove movie from the theater.
    // REMOVE MOVIE FROM THE THEATER
    // Sets the remove movie from theater field in the surrounding object or configuration.
    removeMovieFromTheater : async( theaterId : string, movieId : string) => {
        // Declares existing for use in the surrounding operation.
        const existing = await  db.theaterMovie.findUnique({
            // Sets the where field in the surrounding object or configuration.
            where : {theaterId_movieId : {theaterId , movieId}}
        // Closes the preceding block, collection, or call.
        });
        // Selects the control-flow path for the stated condition or case.
        if(!existing) return null;

        // Returns the computed value or response from this operation.
        return db.theaterMovie.delete({
            // Sets the where field in the surrounding object or configuration.
            where:{theaterId_movieId : {theaterId, movieId}}
        // Closes the preceding block, collection, or call.
        });
    // Continues the surrounding argument list, collection, or expression.
    },

    // Retains the existing note about get all movies running in a theater.
    // GET ALL MOVIES RUNNING IN A THEATER
    // Sets the get movies by theater field in the surrounding object or configuration.
    getMoviesByTheater : async(theaterId : string) => {
        // Declares entries for use in the surrounding operation.
        const entries = await db.theaterMovie.findMany({
            // Sets the where field in the surrounding object or configuration.
            where : {theaterId},
            // Sets the include field in the surrounding object or configuration.
            include : {movie: true},
            // Sets the order by field in the surrounding object or configuration.
            orderBy : {addedAt: "desc"}
        // Continues the implementation of the surrounding operation.
        })
        // Returns the computed value or response from this operation.
        return entries.map((e) => e.movie);
    // Continues the surrounding argument list, collection, or expression.
    },

    // Retains the existing note about get all theaters showing a movie.
    //GET ALL THEATERS SHOWING A MOVIE
    // Sets the get theaters by movie field in the surrounding object or configuration.
    getTheatersByMovie : async(movieId : string) => {
        // Declares entries for use in the surrounding operation.
        const entries = await db.theaterMovie.findMany({
            // Sets the where field in the surrounding object or configuration.
            where : {movieId},
            // Sets the include field in the surrounding object or configuration.
            include: {theater : true},
            // Sets the order by field in the surrounding object or configuration.
            orderBy : {addedAt : "desc"}
        // Continues the implementation of the surrounding operation.
        })
        // Returns the computed value or response from this operation.
        return entries.map((e) => e.theater);
    // Closes the preceding block, collection, or call.
    }
// Closes the preceding block, collection, or call.
}