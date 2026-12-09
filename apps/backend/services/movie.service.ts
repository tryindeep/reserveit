// Imports the referenced dependencies for this module.
import { db, Prisma } from "@repo/db";

// Makes this declaration or value available to other modules.
export const MovieService = {
    // Sets the create movie field in the surrounding object or configuration.
    createMovie : async (data : Prisma.MovieCreateInput ) => {
        // Returns the computed value or response from this operation.
        return db.movie.create({data})
    // Continues the surrounding argument list, collection, or expression.
    },

    // Sets the get all movies field in the surrounding object or configuration.
    getAllMovies : () => {
        // Returns the computed value or response from this operation.
        return db.movie.findMany({orderBy : {createdAt : "desc"}})
    // Continues the surrounding argument list, collection, or expression.
    },

    // Sets the get movie by id field in the surrounding object or configuration.
    getMovieById : async (id : string) => {
        // Returns the computed value or response from this operation.
        return db.movie.findUnique({where :{id} })
    // Continues the surrounding argument list, collection, or expression.
    },

    // Sets the fetch movies field in the surrounding object or configuration.
    fetchMovies : async( name : string) => {
        // Returns the computed value or response from this operation.
        return db.movie.findMany({
            // Sets the where field in the surrounding object or configuration.
            where: {
                // Sets the name field in the surrounding object or configuration.
                name: {
                    // Sets the contains field in the surrounding object or configuration.
                    contains: name,
                    // Sets the mode field in the surrounding object or configuration.
                    mode: "insensitive",
                // Continues the surrounding argument list, collection, or expression.
                },
            // Continues the surrounding argument list, collection, or expression.
            },
            // Sets the order by field in the surrounding object or configuration.
            orderBy: { createdAt: "desc" },
        // Continues the implementation of the surrounding operation.
        })
    // Continues the surrounding argument list, collection, or expression.
    },

    // Sets the update movie field in the surrounding object or configuration.
    updateMovie : async ( id : string , data : Prisma.MovieUpdateInput) => {
        // Declares existing movie for use in the surrounding operation.
        const existingMovie = await db.movie.findUnique({where: {id}});
        // Selects the control-flow path for the stated condition or case.
        if(!existingMovie) return null;
        // Returns the computed value or response from this operation.
        return db.movie.update({where:{id} , data});
    // Continues the surrounding argument list, collection, or expression.
    },

    // Sets the delete movie field in the surrounding object or configuration.
    deleteMovie : async(id:string) => {
        // Declares existing movie for use in the surrounding operation.
        const existingMovie = await db.movie.findUnique({ where: { id } });
        // Selects the control-flow path for the stated condition or case.
        if (!existingMovie) return null;
        // Returns the computed value or response from this operation.
        return db.movie.delete({where:{id}});
    // Closes the preceding block, collection, or call.
    }
// Closes the preceding block, collection, or call.
}