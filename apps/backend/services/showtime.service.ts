// Imports the referenced dependencies for this module.
import { db } from "@repo/db"
// Declares default duration mins for use in the surrounding operation.
const DEFAULT_DURATION_MINS = 150;
// Declares seat type multiplier for use in the surrounding operation.
const SEAT_TYPE_MULTIPLIER: Record<string, number> = {
    // Sets the standard field in the surrounding object or configuration.
    STANDARD: 1,
    // Sets the premium field in the surrounding object or configuration.
    PREMIUM: 1.2,
    // Sets the recliner field in the surrounding object or configuration.
    RECLINER: 1.5,
    // Sets the vip field in the surrounding object or configuration.
    VIP: 1.75,
// Closes the preceding block, collection, or call.
};

// Makes this declaration or value available to other modules.
export const ShowtimeService = {

     // Sets the create showtime field in the surrounding object or configuration.
     createShowtime : async (clientId : string, data : {
        // Sets the movie id field in the surrounding object or configuration.
        movieId : string ,
        // Sets the screen id field in the surrounding object or configuration.
        screenId : string,
        // Sets the start time field in the surrounding object or configuration.
        startTime : Date,
        // Sets the price field in the surrounding object or configuration.
        price : number
     // Begins the block or object that implements the preceding declaration.
     }) => {
        // Declares screen for use in the surrounding operation.
        const screen = await db.screen.findUnique({where : {id : data.screenId}, include : {theater : true}});
        // Selects the control-flow path for the stated condition or case.
        if(!screen) return {error : "SCREEN_NOT_FOUND" as const };
        // Selects the control-flow path for the stated condition or case.
        if(screen.theater.clientId !== clientId ) return { error: "FORBIDDEN" as const }

        // Declares movie for use in the surrounding operation.
        const movie = await db.movie.findUnique({where : { id: data.movieId }});
        // Selects the control-flow path for the stated condition or case.
        if(!movie) return { error: "MOVIE_NOT_FOUND" as const };

        // Declares is assigned to theater for use in the surrounding operation.
        const isAssignedToTheater = await db.theaterMovie.findUnique({
            // Sets the where field in the surrounding object or configuration.
            where: { theaterId_movieId: { theaterId: screen.theaterId, movieId: data.movieId } },
        // Closes the preceding block, collection, or call.
        });
        // Selects the control-flow path for the stated condition or case.
        if (!isAssignedToTheater) return { error: "MOVIE_NOT_ASSIGNED_TO_THEATER" as const };

        // Declares duration mins for use in the surrounding operation.
        const durationMins = movie.durationMins ?? DEFAULT_DURATION_MINS;
        // Declares end time for use in the surrounding operation.
        const endTime = new Date(data.startTime.getTime() + durationMins * 60_000);

        // Declares overlapping for use in the surrounding operation.
        const overlapping = await db.showtime.findFirst({
            // Sets the where field in the surrounding object or configuration.
            where :{
                // Sets the screen id field in the surrounding object or configuration.
                screenId : data.screenId ,
                // Sets the and field in the surrounding object or configuration.
                AND : [{
                    // Sets the start time field in the surrounding object or configuration.
                    startTime: { lt : endTime}, endTime : {gt : data.startTime}}]
            // Closes the preceding block, collection, or call.
            }
        // Closes the preceding block, collection, or call.
        });
        // Selects the control-flow path for the stated condition or case.
        if(overlapping) return { error: "OVERLAP" as const };

        // Declares created for use in the surrounding operation.
        const created = await db.$transaction(async (tx) => {
            // Declares showtime for use in the surrounding operation.
            const showtime = await tx.showtime.create({
                // Sets the data field in the surrounding object or configuration.
                data : { movieId : data.movieId , screenId : data.screenId , startTime : data.startTime, endTime, price: data.price},
            // Closes the preceding block, collection, or call.
            });
            // Declares seats for use in the surrounding operation.
            const seats = await tx.seat.findMany({ where: { screenId: data.screenId } });
            // Selects the control-flow path for the stated condition or case.
            if (seats.length === 0) throw new Error("SCREEN_HAS_NO_SEATS");
            // Performs the operation needed at this point in the request flow.
            await tx.showtimeSeat.createMany({
                // Sets the data field in the surrounding object or configuration.
                data: seats.map((seat) => ({
                    // Sets the showtime id field in the surrounding object or configuration.
                    showtimeId: showtime.id,
                    // Sets the seat id field in the surrounding object or configuration.
                    seatId: seat.id,
                    // Sets the price field in the surrounding object or configuration.
                    price: roundPrice(data.price * (SEAT_TYPE_MULTIPLIER[seat.seatType] ?? 1)),
                // Continues the surrounding argument list, collection, or expression.
                })),
            // Closes the preceding block, collection, or call.
            });
            // Returns the computed value or response from this operation.
            return showtime;
        // Closes the preceding block, collection, or call.
        });
        // Returns the computed value or response from this operation.
        return {data : created}
    // Continues the surrounding argument list, collection, or expression.
    },

    // Sets the get showtimes by screen field in the surrounding object or configuration.
    getShowtimesByScreen : async (screenId : string) =>{
        // Returns the computed value or response from this operation.
        return db.showtime.findMany({ where : {
            // Continues the implementation of the surrounding operation.
            screenId
        // Continues the implementation of the surrounding operation.
        }, orderBy : {startTime : "asc"}, include : {movie : true}})
    // Continues the surrounding argument list, collection, or expression.
    },
    // Sets the get showtimes by movie field in the surrounding object or configuration.
    getShowtimesByMovie : async (movieId : string) =>{
        // Returns the computed value or response from this operation.
        return db.showtime.findMany({where : {movieId , startTime : {gte : new Date()}},
            // Sets the order by field in the surrounding object or configuration.
            orderBy: {startTime: "asc"},
            // Sets the include field in the surrounding object or configuration.
            include : {screen : { include : { theater : true}}}
        // Continues the implementation of the surrounding operation.
        })
    // Continues the surrounding argument list, collection, or expression.
    },
    // Sets the get showtime by id field in the surrounding object or configuration.
    getShowtimeById : async (id: string) =>{
        // Returns the computed value or response from this operation.
        return db.showtime.findUnique({ where: { id }, include: { movie: true, screen: { include: { theater: true } } } })
    // Continues the surrounding argument list, collection, or expression.
    },
    // Retains the existing note about add to showtime service ts.
    // add to showtime.service.ts
    // Sets the get showtime seats field in the surrounding object or configuration.
    getShowtimeSeats: async (showtimeId: string) => {
        // Retains the existing note about backfill inventories for showtimes created before seat maps were generated.
        // Backfill inventories for showtimes created before seat maps were generated.
        // Declares existing for use in the surrounding operation.
        const existing = await db.showtimeSeat.count({ where: { showtimeId } });
        // Selects the control-flow path for the stated condition or case.
        if (existing === 0) await createSeatInventory(showtimeId);
        // Returns the computed value or response from this operation.
        return db.showtimeSeat.findMany({
            // Sets the where field in the surrounding object or configuration.
            where: { showtimeId },
            // Sets the include field in the surrounding object or configuration.
            include: { seat: true },
            // Sets the order by field in the surrounding object or configuration.
            orderBy: [{ seat: { row: "asc" } }, { seat: { number: "asc" } }],
        // Closes the preceding block, collection, or call.
        });
    // Continues the surrounding argument list, collection, or expression.
    },

    // Sets the update showtime field in the surrounding object or configuration.
    updateShowtime : async (id : string , clientId : string , data : {
            // Completes a statement in the surrounding operation.
            startTime? : Date;
            // Continues the implementation of the surrounding operation.
            price?: number
        // Begins the block or object that implements the preceding declaration.
        }) =>{
        // Declares existing for use in the surrounding operation.
        const existing = await db.showtime.findUnique({ where: { id }, include: { screen: { include: { theater: true } }, movie: true } });
        // Selects the control-flow path for the stated condition or case.
        if(!existing)  return { error: "SHOWTIME_NOT_FOUND" as const };
        // Selects the control-flow path for the stated condition or case.
        if(existing.screen.theater.clientId !== clientId) return { error: "FORBIDDEN" as const };

        // Declares end time for use in the surrounding operation.
        let endTime = existing.endTime;
        // Declares new start for use in the surrounding operation.
        const newStart = data.startTime ?? existing.startTime;

        // Begins a callable operation for the surrounding feature.
        if (data.startTime) {
            // Declares duration mins for use in the surrounding operation.
            const durationMins = existing.movie.durationMins ?? DEFAULT_DURATION_MINS;
            // Completes a statement in the surrounding operation.
            endTime = new Date(newStart.getTime() + durationMins * 60_000);
            // Declares overlapping for use in the surrounding operation.
            const overlapping = await db.showtime.findFirst({
                // Sets the where field in the surrounding object or configuration.
                where: { screenId: existing.screenId, id: { not: id }, AND: [{ startTime: { lt: endTime } }, { endTime: { gt: newStart } }] },
            // Closes the preceding block, collection, or call.
            });
            // Selects the control-flow path for the stated condition or case.
            if (overlapping) return { error: "OVERLAP" as const };
        // Closes the preceding block, collection, or call.
        }
        // Declares updated for use in the surrounding operation.
        const updated = await db.showtime.update({ where: { id }, data: { startTime: newStart, endTime, price: data.price ?? existing.price } });
        // Returns the computed value or response from this operation.
        return { data: updated };
    // Continues the surrounding argument list, collection, or expression.
    },

    // Sets the delete showtime field in the surrounding object or configuration.
    deleteShowtime : async (id: string , clientId : string) =>{
         // Declares existing for use in the surrounding operation.
         const existing = await db.showtime.findUnique({ where: { id }, include: { screen: { include: { theater: true } } } });
        // Selects the control-flow path for the stated condition or case.
        if (!existing) return { error: "SHOWTIME_NOT_FOUND" as const };
        // Selects the control-flow path for the stated condition or case.
        if (existing.screen.theater.clientId !== clientId) return { error: "FORBIDDEN" as const };
        // Returns the computed value or response from this operation.
        return { data: await db.showtime.delete({ where: { id } }) };
    // Continues the surrounding argument list, collection, or expression.
    },

// Closes the preceding block, collection, or call.
}

// Declares round price for use in the surrounding operation.
const roundPrice = (price: number) => Math.round(price * 100) / 100;

// Begins a callable operation for the surrounding feature.
async function createSeatInventory(showtimeId: string) {
    // Performs the operation needed at this point in the request flow.
    await db.$transaction(async (tx) => {
        // Declares showtime for use in the surrounding operation.
        const showtime = await tx.showtime.findUnique({ where: { id: showtimeId } });
        // Selects the control-flow path for the stated condition or case.
        if (!showtime) return;
        // Declares seats for use in the surrounding operation.
        const seats = await tx.seat.findMany({ where: { screenId: showtime.screenId } });
        // Selects the control-flow path for the stated condition or case.
        if (seats.length === 0) return;
        // Performs the operation needed at this point in the request flow.
        await tx.showtimeSeat.createMany({
            // Sets the data field in the surrounding object or configuration.
            data: seats.map((seat) => ({
                // Continues the surrounding argument list, collection, or expression.
                showtimeId,
                // Sets the seat id field in the surrounding object or configuration.
                seatId: seat.id,
                // Sets the price field in the surrounding object or configuration.
                price: roundPrice(showtime.price * (SEAT_TYPE_MULTIPLIER[seat.seatType] ?? 1)),
            // Continues the surrounding argument list, collection, or expression.
            })),
            // Sets the skip duplicates field in the surrounding object or configuration.
            skipDuplicates: true,
        // Closes the preceding block, collection, or call.
        });
    // Closes the preceding block, collection, or call.
    });
// Closes the preceding block, collection, or call.
}
