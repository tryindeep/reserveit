// Imports the referenced dependencies for this module.
import { db, Prisma } from "@repo/db"

// Makes this declaration or value available to other modules.
export const SeatService = {
    // Sets the generate seats field in the surrounding object or configuration.
    generateSeats : async(screenId : string, clientId : string,{rows , seatsPerRow, seatType} : {rows: number , seatsPerRow: number , seatType : string
        // Begins the block or object that implements the preceding declaration.
        }) => {
            // Declares screen for use in the surrounding operation.
            const screen = await db.screen.findUnique({where : {id : screenId}, include : {theater: true}});
            // Selects the control-flow path for the stated condition or case.
            if(!screen) return {error : "SCREEN_NOT_FOUND" as const }
            // Selects the control-flow path for the stated condition or case.
            if(screen.theater.clientId !== clientId) return { error : "FORBIDDEN" as const}

            // Declares existing count for use in the surrounding operation.
            const existingCount = await db.seat.count({where : {screenId}});
            // Selects the control-flow path for the stated condition or case.
            if(existingCount > 0) return { error: "SEATS_ALREADY_EXIST" as const };

            // Begins a callable operation for the surrounding feature.
            if (rows * seatsPerRow < screen.totalSeats) {
                // Returns the computed value or response from this operation.
                return { error: "SEAT_LAYOUT_TOO_SMALL" as const };
            // Closes the preceding block, collection, or call.
            }

            // Declares row letters for use in the surrounding operation.
            const rowLetters =  Array.from({ length: rows },
                                    // Completes a statement in the surrounding operation.
                                    (_, i) => String.fromCharCode(65 + i));
            // Declares seat data for use in the surrounding operation.
            const seatData = rowLetters.flatMap((row) =>
                // Begins the block or object that implements the preceding declaration.
                Array.from({ length: seatsPerRow }, (_, i) => ({
                    // Continues the implementation of the surrounding operation.
                    screenId, row, number: i + 1, seatType: seatType as any
                // Continues the implementation of the surrounding operation.
                }))
            // Completes a statement in the surrounding operation.
            ).slice(0, screen.totalSeats);
            // Performs the operation needed at this point in the request flow.
            await db.seat.createMany({data : seatData});
            // Declares created for use in the surrounding operation.
            const created = await db.seat.findMany({where : {screenId}, orderBy: [{row : "asc"}, {number : "asc"}]})
            // Returns the computed value or response from this operation.
            return {data: created}

    // Continues the surrounding argument list, collection, or expression.
    },
    // Sets the get seats by screen field in the surrounding object or configuration.
    getSeatsByScreen : async(screenId: string) => {
            // Returns the computed value or response from this operation.
            return await db.seat.findMany({ where: { screenId }, orderBy: [{ row: "asc" }, { number: "asc" }] });
    // Continues the surrounding argument list, collection, or expression.
    },
// Closes the preceding block, collection, or call.
}
