// Imports the referenced dependencies for this module.
import { db , Prisma } from "@repo/db"
// Imports the referenced dependencies for this module.
import { redis } from "../utils/redis";

// Declares hold duration seconds for use in the surrounding operation.
const HOLD_DURATION_SECONDS = 300;
// Declares hold duration ms for use in the surrounding operation.
const HOLD_DURATION_MS = HOLD_DURATION_SECONDS * 1000;

// Makes this declaration or value available to other modules.
export const BookingService = {
    // Sets the get bookings by user field in the surrounding object or configuration.
    getBookingsByUser: async (userId: string) => {
        // Returns the computed value or response from this operation.
        return db.booking.findMany({
            // Sets the where field in the surrounding object or configuration.
            where: { userId },
            // Sets the order by field in the surrounding object or configuration.
            orderBy: { createdAt: "desc" },
            // Sets the include field in the surrounding object or configuration.
            include: {
                // Sets the booking seats field in the surrounding object or configuration.
                bookingSeats: { include: { seat: true } },
                // Sets the showtime field in the surrounding object or configuration.
                showtime: { include: { movie: true, screen: { include: { theater: true } } } },
            // Continues the surrounding argument list, collection, or expression.
            },
        // Closes the preceding block, collection, or call.
        });
    // Continues the surrounding argument list, collection, or expression.
    },
     // Sets the hold seats field in the surrounding object or configuration.
     holdSeats: async (userId: string, showtimeId: string, seatIds: string[]) => {
        // Declares showtime for use in the surrounding operation.
        const showtime = await db.showtime.findUnique({ where: { id: showtimeId } });
        // Selects the control-flow path for the stated condition or case.
        if (!showtime) return { error: "SHOWTIME_NOT_FOUND" as const };

        // Retains the existing note about redis lock fast pre check before touching postgres at all.
        // Redis lock — fast pre-check before touching Postgres at all
        // Declares lock keys for use in the surrounding operation.
        const lockKeys = seatIds.map((seatId) => `seat-lock:${showtimeId}:${seatId}`);
        // Declares acquired keys for use in the surrounding operation.
        const acquiredKeys : string[] = [];

        // Begins a callable operation for the surrounding feature.
        for(const key of lockKeys){
            // Declares acquired for use in the surrounding operation.
            const acquired = await redis.set(key , userId, "EX" , 300, "NX");
            // Begins a callable operation for the surrounding feature.
            if(!acquired){
                // Selects the control-flow path for the stated condition or case.
                if(acquiredKeys.length > 0) await redis.del(...acquiredKeys);
                // Returns the computed value or response from this operation.
                return {error : "SEAT_ALREADY_TAKEN" as const}
            // Closes the preceding block, collection, or call.
            }
            // Completes a statement in the surrounding operation.
            acquiredKeys.push(key);
        // Closes the preceding block, collection, or call.
        }
        // Declares showtime seats for use in the surrounding operation.
        const showtimeSeats = await db.showtimeSeat.findMany({
        // Sets the where field in the surrounding object or configuration.
        where: { showtimeId, seatId: { in: seatIds } },
        // Closes the preceding block, collection, or call.
        });
        // Begins a callable operation for the surrounding feature.
        if (showtimeSeats.length !== seatIds.length){
            // Performs the operation needed at this point in the request flow.
            await redis.del(...acquiredKeys); // release locks, request is invalid
            // Returns the computed value or response from this operation.
            return { error: "INVALID_SEATS" as const };
        // Closes the preceding block, collection, or call.
        }

        // Declares already taken for use in the surrounding operation.
        const alreadyTaken = showtimeSeats.filter((s) => s.status !== "AVAILABLE");
        // Begins a callable operation for the surrounding feature.
        if (alreadyTaken.length > 0) {
            // Performs the operation needed at this point in the request flow.
            await redis.del(...acquiredKeys);
            // Returns the computed value or response from this operation.
            return { error: "SEAT_ALREADY_TAKEN" as const };
        // Closes the preceding block, collection, or call.
        }

        // Declares now for use in the surrounding operation.
        const now = new Date();
        // Declares expires at for use in the surrounding operation.
        const expiresAt = new Date(now.getTime() + HOLD_DURATION_MS);
        // Declares total amount for use in the surrounding operation.
        const totalAmount = showtimeSeats.reduce((sum, s) => sum + s.price, 0);

        // Begins the block or object that implements the preceding declaration.
        try {
        // Declares booking for use in the surrounding operation.
        const booking = await db.$transaction(async (tx) => {
            // Declares created for use in the surrounding operation.
            const created = await tx.booking.create({
            // Sets the data field in the surrounding object or configuration.
            data: { userId, showtimeId, status: "PENDING", totalAmount, expiresAt },
            // Closes the preceding block, collection, or call.
            });
            // Retains the existing note about optimistic concurrency control.
            // Optimistic Concurrency Control.
            // Begins a callable operation for the surrounding feature.
            for (const seat of showtimeSeats) {
            // Declares update result for use in the surrounding operation.
            const updateResult = await tx.showtimeSeat.updateMany({
                // Sets the where field in the surrounding object or configuration.
                where: { id: seat.id, status: "AVAILABLE" },
                // Sets the data field in the surrounding object or configuration.
                data: { status: "LOCKED" },
            // Closes the preceding block, collection, or call.
            });
            // Begins a callable operation for the surrounding feature.
            if (updateResult.count === 0) {
                // Propagates the error so the caller can handle the failure.
                throw { code: "RACE_LOST" };
            // Closes the preceding block, collection, or call.
            }
            // Closes the preceding block, collection, or call.
            }

            // Performs the operation needed at this point in the request flow.
            await tx.bookingSeat.createMany({
            // Sets the data field in the surrounding object or configuration.
            data: showtimeSeats.map((s) => ({
                // Sets the booking id field in the surrounding object or configuration.
                bookingId: created.id,
                // Sets the showtime seat id field in the surrounding object or configuration.
                showtimeSeatId: s.id,
                // Sets the seat id field in the surrounding object or configuration.
                seatId: s.seatId,
            // Continues the surrounding argument list, collection, or expression.
            })),
            // Closes the preceding block, collection, or call.
            });

            // Returns the computed value or response from this operation.
            return created;
        // Closes the preceding block, collection, or call.
        });

        // Returns the computed value or response from this operation.
        return { data: booking }
        // Retains the existing note about p2002 prisma unique constraint error.
        // P2002 Prisma unique constraint error.
        // Begins the block or object that implements the preceding declaration.
        } catch (err: any) {
            // Performs the operation needed at this point in the request flow.
            await redis.del(...acquiredKeys); // Postgres lost the race — release Redis locks too
            // Selects the control-flow path for the stated condition or case.
            if (err.code === "P2002" || err.code === "RACE_LOST") return { error: "SEAT_ALREADY_TAKEN" as const };
        // Propagates the error so the caller can handle the failure.
        throw err;
        // Closes the preceding block, collection, or call.
        }
    // Continues the surrounding argument list, collection, or expression.
    },
    // Sets the confirm booking field in the surrounding object or configuration.
    confirmBooking : async(bookingId : string, userId : string) => {
        // Declares booking for use in the surrounding operation.
        const booking = await  db.booking.findUnique({where : {id : bookingId}})
        // Selects the control-flow path for the stated condition or case.
        if(!booking) return { error: "BOOKING_NOT_FOUND" as const };
        // Selects the control-flow path for the stated condition or case.
        if(booking.userId !== userId) return { error: "FORBIDDEN" as const };
        // Selects the control-flow path for the stated condition or case.
        if(booking.status !== "PENDING") return { error: "NOT_PENDING" as const };

        // Begins a callable operation for the surrounding feature.
        if(booking.expiresAt < new Date()){
            // Performs the operation needed at this point in the request flow.
            await releaseBookingSeats(bookingId);
            // Performs the operation needed at this point in the request flow.
            await db.booking.update({where : {id : bookingId} , data : {status : "EXPIRED"}});
            // Returns the computed value or response from this operation.
            return { error: "EXPIRED" as const };
        // Closes the preceding block, collection, or call.
        }
        // Declares updated for use in the surrounding operation.
        const updated = await db.$transaction(async(tx) => {
            // Declares b for use in the surrounding operation.
            const b = await tx.booking.update({where : {id : bookingId} , data : {status : "CONFIRMED"}});
            // Performs the operation needed at this point in the request flow.
            await tx.showtimeSeat.updateMany({
                // Sets the where field in the surrounding object or configuration.
                where : { bookingSeat : {bookingId}},
                // Sets the data field in the surrounding object or configuration.
                data : {status : "BOOKED"}
            // Continues the implementation of the surrounding operation.
            })
            // Returns the computed value or response from this operation.
            return b;
        // Closes the preceding block, collection, or call.
        });
        // Performs the operation needed at this point in the request flow.
        await releaseSeatLocks(bookingId)
        // Returns the computed value or response from this operation.
        return {data : updated}
    // Continues the surrounding argument list, collection, or expression.
    },
    // Sets the cancel booking field in the surrounding object or configuration.
    cancelBooking : async(bookingId : string, userId : string) => {
        // Declares booking for use in the surrounding operation.
        const booking = await db.booking.findUnique({where : {id : bookingId}});;
        // Selects the control-flow path for the stated condition or case.
        if(!booking) return { error: "BOOKING_NOT_FOUND" as const };
        // Selects the control-flow path for the stated condition or case.
        if(booking.userId !== userId) return { error: "FORBIDDEN" as const };
        // Selects the control-flow path for the stated condition or case.
        if(booking.status !== "PENDING" && booking.status !== "CONFIRMED") return { error: "NOT_CANCELLABLE" as const };

        // Performs the operation needed at this point in the request flow.
        await releaseBookingSeats(bookingId);
        // Declares updated for use in the surrounding operation.
        const updated = await db.booking.update({ where: { id: bookingId }, data: { status: "CANCELLED" } });
        // Returns the computed value or response from this operation.
        return { data : updated};
    // Continues the surrounding argument list, collection, or expression.
    },
    // Sets the get booking by id field in the surrounding object or configuration.
    getBookingById : async(id : string, userId : string) => {
        // Declares booking for use in the surrounding operation.
        const booking = await db.booking.findUnique({
            // Sets the where field in the surrounding object or configuration.
            where : {id},
            // Sets the include field in the surrounding object or configuration.
            include : {
                // Sets the booking seats field in the surrounding object or configuration.
                bookingSeats : {include : {seat : true}},
                // Sets the showtime field in the surrounding object or configuration.
                showtime : {include : { movie : true , screen : { include : {theater : true}}}},
            // Closes the preceding block, collection, or call.
            }
        // Closes the preceding block, collection, or call.
        });
        // Selects the control-flow path for the stated condition or case.
        if(!booking)  return { error: "BOOKING_NOT_FOUND" as const };
        // Selects the control-flow path for the stated condition or case.
        if (booking.userId !== userId) return { error: "FORBIDDEN" as const };
        // Returns the computed value or response from this operation.
        return { data: booking }
    // Continues the surrounding argument list, collection, or expression.
    },
    // Sets the confirm booking internal field in the surrounding object or configuration.
    confirmBookingInternal : async(bookingId : string) => {
        // Declares booking for use in the surrounding operation.
        const booking = await db.booking.findUnique({ where: { id: bookingId } });
        // Selects the control-flow path for the stated condition or case.
        if (!booking) return { error: "BOOKING_NOT_FOUND" as const };
        // Selects the control-flow path for the stated condition or case.
        if (booking.status !== "PENDING") return { error: "NOT_PENDING" as const };

        // Declares updated for use in the surrounding operation.
        const updated = await db.$transaction(async(tx)=> {
            // Declares b for use in the surrounding operation.
            const b = await tx.booking.update({where : {id: bookingId}, data : {status : "CONFIRMED"}});
            // Performs the operation needed at this point in the request flow.
            await tx.showtimeSeat.updateMany({where : {bookingSeat : {bookingId}}, data: {status : "BOOKED"}});
            // Returns the computed value or response from this operation.
            return b;
        // Closes the preceding block, collection, or call.
        });
        // Performs the operation needed at this point in the request flow.
        await releaseSeatLocks(bookingId);
        // Returns the computed value or response from this operation.
        return {data : updated}
    // Continues the surrounding argument list, collection, or expression.
    },

    // Retains the existing note about important.
    // important
    // Sets the expire stale bookings field in the surrounding object or configuration.
    expireStaleBookings: async() => {
        // Declares stale for use in the surrounding operation.
        const stale = await db.booking.findMany({where : {status : "PENDING", expiresAt : {lt : new Date()}}});
        // Begins a callable operation for the surrounding feature.
        for(const booking of stale){
            // Performs the operation needed at this point in the request flow.
            await releaseBookingSeats(booking.id);
        // Closes the preceding block, collection, or call.
        }
        // Begins a callable operation for the surrounding feature.
        if(stale.length > 0){
            // Performs the operation needed at this point in the request flow.
            await db.booking.updateMany({
                // Sets the where field in the surrounding object or configuration.
                where : {id : {in : stale.map((b) => b.id)}},
                // Sets the data field in the surrounding object or configuration.
                data : { status : "EXPIRED"}
            // Closes the preceding block, collection, or call.
            });
        // Closes the preceding block, collection, or call.
        }
        // Returns the computed value or response from this operation.
        return stale.length;
    // Continues the surrounding argument list, collection, or expression.
    },
// Closes the preceding block, collection, or call.
};

// Retains the existing note about releases the postgres seat status and the redis lock together.
// Releases the Postgres seat status AND the Redis lock together
// Begins a callable operation for the surrounding feature.
async function releaseBookingSeats(bookingId:string) {
    // Performs the operation needed at this point in the request flow.
    await db.showtimeSeat.updateMany({
        // Sets the where field in the surrounding object or configuration.
        where: {bookingSeat : {bookingId}},
        // Sets the data field in the surrounding object or configuration.
        data: {status : "AVAILABLE"}
    // Closes the preceding block, collection, or call.
    });
       // Performs the operation needed at this point in the request flow.
       await releaseSeatLocks(bookingId);
// Closes the preceding block, collection, or call.
}
// Retains the existing note about just the redis half used when postgres state doesn t need to change e g booking just confirmed.
// / Just the Redis half — used when Postgres state doesn't need to change (e.g. booking just confirmed)
// Begins a callable operation for the surrounding feature.
async function releaseSeatLocks(bookingId :string){
    // Declares booking seats for use in the surrounding operation.
    const bookingSeats = await db.bookingSeat.findMany({
        // Sets the where field in the surrounding object or configuration.
        where : {bookingId},
        // Sets the include field in the surrounding object or configuration.
        include: {showtimeSeat : true}
    // Closes the preceding block, collection, or call.
    });
    // Declares keys for use in the surrounding operation.
    const keys = bookingSeats.map((bs) => `seat-lock:${bs.showtimeSeat.showtimeId}:${bs.seatId}`);
    // Selects the control-flow path for the stated condition or case.
    if(keys.length > 0) await redis.del(...keys);
// Closes the preceding block, collection, or call.
}

// Retains the existing note about completed booking life circle.
// COMPLETED Booking LIfe circle

// Retains the existing note about user selects seats.
// User selects seats
// Retains the existing note about the surrounding operation.
//         │
// Retains the existing note about the surrounding operation.
//         ▼
// Retains the existing note about hold seats.
// holdSeats()
// Retains the existing note about the surrounding operation.
//         │
// Retains the existing note about the surrounding operation.
//         ▼
// Retains the existing note about booking created.
// Booking created
// Retains the existing note about status pending.
// Status = PENDING
// Retains the existing note about seats locked.
// Seats = LOCKED
// Retains the existing note about the surrounding operation.
//         │
// Retains the existing note about the surrounding operation.
//         ▼
// Retains the existing note about user pays successfully.
// User pays successfully
// Retains the existing note about the surrounding operation.
//         │
// Retains the existing note about the surrounding operation.
//         ▼
// Retains the existing note about confirm booking.
// confirmBooking()
// Retains the existing note about the surrounding operation.
//         │
// Retains the existing note about the surrounding operation.
//         ▼
// Retains the existing note about booking confirmed.
// Booking = CONFIRMED
// Retains the existing note about seats booked.
// Seats = BOOKED


// Retains the existing note about if the user cancels.
// If the user cancels:
// Retains the existing note about booking cancelled.
// Booking = CANCELLED
// Retains the existing note about seats available.
// Seats = AVAILABLE

// Retains the existing note about if the user never pays.
// If the user never pays:

// Retains the existing note about booking expires after 5 minutes.
// Booking expires after 5 minutes
// Retains the existing note about the surrounding operation.
//         │
// Retains the existing note about the surrounding operation.
//         ▼
// Retains the existing note about expire stale bookings.
// expireStaleBookings()
// Retains the existing note about the surrounding operation.
//         │
// Retains the existing note about the surrounding operation.
//         ▼
// Retains the existing note about booking expired.
// Booking = EXPIRED
// Retains the existing note about seats available.
// Seats = AVAILABLE

// Retains the existing note about key concepts demonstrated in this code.
// Key concepts demonstrated in this code
// Retains the existing note about transactions transaction ensure related database operations either all succeed or all fail together.
// Transactions ($transaction): Ensure related database operations either all succeed or all fail together.
// Retains the existing note about optimistic concurrency control update many with status available prevents two users from locking the same seat simultaneously.
// Optimistic concurrency control: updateMany with status: "AVAILABLE" prevents two users from locking the same seat simultaneously.
// Retains the existing note about seat state machine.
// Seat state machine:
// Retains the existing note about available locked booked.
// AVAILABLE → LOCKED → BOOKED
// Retains the existing note about locked available cancel expire.
// LOCKED → AVAILABLE (cancel/expire)
// Retains the existing note about booking state machine.
// Booking state machine:
// Retains the existing note about pending confirmed.
// PENDING → CONFIRMED
// Retains the existing note about pending expired.
// PENDING → EXPIRED
// Retains the existing note about pending confirmed cancelled.
// PENDING/CONFIRMED → CANCELLED
// Retains the existing note about authorization checks ensures only the booking owner can confirm cancel or view the booking.
// Authorization checks: Ensures only the booking owner can confirm, cancel, or view the booking.
// Retains the existing note about expiration mechanism prevents abandoned bookings from blocking seats indefinitely.
// Expiration mechanism: Prevents abandoned bookings from blocking seats indefinitely.

// Retains the existing note about overall this is a solid backend pattern for handling movie ticket reservations where concurrency and data consistency are critical.
// Overall, this is a solid backend pattern for handling movie ticket reservations where concurrency and data consistency are critical.



// Retains the existing note about customer.
// Customer
// Retains the existing note about the surrounding operation.
//     │
// Retains the existing note about select seats.
//     │ Select seats
// Retains the existing note about the surrounding operation.
//     ▼
// Retains the existing note about booking service hold seats.
// BookingService.holdSeats()
// Retains the existing note about the surrounding operation.
//     │
// Retains the existing note about create booking pending.
//     ├── Create Booking (PENDING)
// Retains the existing note about create booking seat rows.
//     ├── Create BookingSeat rows
// Retains the existing note about lock showtime seat rows.
//     └── Lock ShowtimeSeat rows
// Retains the existing note about the surrounding operation.
//     │
// Retains the existing note about the surrounding operation.
//     ▼
// Retains the existing note about frontend.
// Frontend
// Retains the existing note about the surrounding operation.
//     │
// Retains the existing note about post create order.
//     │ POST /create-order
// Retains the existing note about the surrounding operation.
//     ▼
// Retains the existing note about payment service create order.
// PaymentService.createOrder()
// Retains the existing note about the surrounding operation.
//     │
// Retains the existing note about validate booking.
//     ├── Validate booking
// Retains the existing note about create razorpay order.
//     ├── Create Razorpay Order
// Retains the existing note about save payment created.
//     └── Save Payment (CREATED)
// Retains the existing note about the surrounding operation.
//     │
// Retains the existing note about the surrounding operation.
//     ▼
// Retains the existing note about razorpay checkout.
// Razorpay Checkout
// Retains the existing note about the surrounding operation.
//     │
// Retains the existing note about customer pays.
//     │ Customer pays
// Retains the existing note about the surrounding operation.
//     ▼
// Retains the existing note about razorpay.
// Razorpay
// Retains the existing note about returns payment details to frontend.
//     ├── Returns payment details to frontend
// Retains the existing note about sends signed webhook to backend.
//     └── Sends signed webhook to backend
// Retains the existing note about the surrounding operation.
//                │
// Retains the existing note about the surrounding operation.
//                ▼
// Retains the existing note about handle razorpay webhook.
// handleRazorpayWebhook()
// Retains the existing note about the surrounding operation.
//                │
// Retains the existing note about verify webhook signature.
//                ├── Verify webhook signature
// Retains the existing note about mark payment paid.
//                ├── Mark Payment = PAID
// Retains the existing note about booking service confirm booking internal.
//                └── BookingService.confirmBookingInternal()
// Retains the existing note about the surrounding operation.
//                            │
// Retains the existing note about booking confirmed.
//                            ├── Booking → CONFIRMED
// Retains the existing note about showtime seat booked.
//                            └── ShowtimeSeat → BOOKED
