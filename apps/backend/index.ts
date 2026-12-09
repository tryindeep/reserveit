// Imports the referenced dependencies for this module.
import "dotenv/config";
// Imports the referenced dependencies for this module.
import express from "express";
// Imports the referenced dependencies for this module.
import cors from "cors";
// Imports the referenced dependencies for this module.
import bodyParser from "body-parser";
// Imports the referenced dependencies for this module.
import { db } from "@repo/db";
// Imports the referenced dependencies for this module.
import { errorHandler } from "./utils/errorHandler";
// Declares app for use in the surrounding operation.
const app = express();

// Retains the existing note about webhook router first needs raw body must run before body parser json.
// Webhook router FIRST — needs raw body, must run before bodyParser.json()
// Imports the referenced dependencies for this module.
import { webhookRouter } from "./routes/webhook.routes";
// Performs the operation needed at this point in the request flow.
app.use("/api/v1/webhooks", webhookRouter);

// Declares allowed origins for use in the surrounding operation.
const allowedOrigins = [
  // Continues the surrounding argument list, collection, or expression.
  "http://localhost:5173",
  // Continues the surrounding argument list, collection, or expression.
  "http://127.0.0.1:5173",
  // Continues the surrounding argument list, collection, or expression.
  "https://reserveit.tridip.me",
  // Continues the surrounding argument list, collection, or expression.
  process.env.FRONTEND_URL,
// Completes a statement in the surrounding operation.
].filter((origin): origin is string => Boolean(origin));

// Performs the operation needed at this point in the request flow.
app.use(
  // Begins the block or object that implements the preceding declaration.
  cors({
    // Sets the origin field in the surrounding object or configuration.
    origin: allowedOrigins,
    // Sets the credentials field in the surrounding object or configuration.
    credentials: true,
  // Continues the surrounding argument list, collection, or expression.
  }),
// Closes the preceding block, collection, or call.
);

// Retains the existing note about configuring a body parser.
// configuring a body parser
// Performs the operation needed at this point in the request flow.
app.use(bodyParser.json());
// Performs the operation needed at this point in the request flow.
app.use(bodyParser.urlencoded({ extended: true }));

// Retains the existing note about routers.
// Routers
// Imports the referenced dependencies for this module.
import { movieRouter } from "./routes/movie.routes";
// Imports the referenced dependencies for this module.
import { theaterRouter } from "./routes/theater.routes";
// Imports the referenced dependencies for this module.
import { theaterMovieRouter } from "./routes/theaterMovie.routes";
// Imports the referenced dependencies for this module.
import { screenRouter } from "./routes/screen.routes";
// Imports the referenced dependencies for this module.
import { showtimeRouter } from "./routes/showtime.routes";
// Imports the referenced dependencies for this module.
import { seatRouter } from "./routes/seat.routes";
// Imports the referenced dependencies for this module.
import { bookingRouter } from "./routes/booking.routes";
// Retains the existing note about service.
//service
// Imports the referenced dependencies for this module.
import { BookingService } from "./services/booking.service";
// Imports the referenced dependencies for this module.
import { clientRouter } from "./routes/client.routes";
// Imports the referenced dependencies for this module.
import { paymentRouter } from "./routes/payment.routes";
// Imports the referenced dependencies for this module.
import { authRouter } from "./routes/auth.routes";

// Performs the operation needed at this point in the request flow.
app.use("/api/v1/auth", authRouter);

// Retains the existing note about versions of routes.
//versions of routes \\
// Retains the existing note about movie.
//movie
// Performs the operation needed at this point in the request flow.
app.use("/api/v1/movies", movieRouter);

// Retains the existing note about theater.
//theater
// Performs the operation needed at this point in the request flow.
app.use("/api/v1/theaters", theaterRouter);

// Retains the existing note about theater movie.
//theaterMovie
// Performs the operation needed at this point in the request flow.
app.use("/api/v1/theaters", theaterMovieRouter);

// Retains the existing note about screen.
//Screen
// Performs the operation needed at this point in the request flow.
app.use("/api/v1/", screenRouter);

// Retains the existing note about show time.
//ShowTime
// Performs the operation needed at this point in the request flow.
app.use("/api/v1/", showtimeRouter);

// Retains the existing note about seat.
// seat
// Performs the operation needed at this point in the request flow.
app.use("/api/v1", seatRouter);

// Retains the existing note about bookings.
// bookings
// Performs the operation needed at this point in the request flow.
app.use("/api/v1/bookings", bookingRouter);

// Retains the existing note about client.
//client
// Performs the operation needed at this point in the request flow.
app.use("/api/v1/clients", clientRouter);

// Retains the existing note about payment.
//payment
// Performs the operation needed at this point in the request flow.
app.use("/api/v1/payments", paymentRouter);

// Retains the existing note about sweep for abandoned holds every 60 seconds.
// Sweep for abandoned holds every 60 seconds
// Begins the block or object that implements the preceding declaration.
setInterval(async () => {
  // Begins the block or object that implements the preceding declaration.
  try {
    // Declares count for use in the surrounding operation.
    const count = await BookingService.expireStaleBookings();
    // Selects the control-flow path for the stated condition or case.
    if (count > 0) console.log(`Expired ${count} stale booking(s)`);
  // Begins the block or object that implements the preceding declaration.
  } catch (error) {
    // Performs the operation needed at this point in the request flow.
    console.error("Error while expiring stale bookings:", error);
  // Closes the preceding block, collection, or call.
  }
// Completes a statement in the surrounding operation.
}, 60_000);

// Retains the existing note about central error handler must come after all routes.
// Central error handler — MUST come after all routes
// Performs the operation needed at this point in the request flow.
app.use(errorHandler);

// Retains the existing note about linking with database.
// linking with Database
// Begins a callable operation for the surrounding feature.
async function main() {
  // Performs the operation needed at this point in the request flow.
  await db.$connect(); // fails fast if neon/pool is unreachable
  // Performs the operation needed at this point in the request flow.
  app.listen(process.env.PORT, () => {
    // Performs the operation needed at this point in the request flow.
    console.log(`Sever started on port ${process.env.PORT} !!`);
  // Closes the preceding block, collection, or call.
  });
// Closes the preceding block, collection, or call.
}
// Begins the block or object that implements the preceding declaration.
main().catch((e) => {
  // Performs the operation needed at this point in the request flow.
  console.error(e);
  // Completes a statement in the surrounding operation.
  process.exit(1);
// Closes the preceding block, collection, or call.
});

// Retains the existing note about graceful shutdown.
// graceful shutdown
// Begins the block or object that implements the preceding declaration.
process.on("SIGINT", async () => {
  // Performs the operation needed at this point in the request flow.
  await db.$disconnect();
  // Completes a statement in the surrounding operation.
  process.exit(0);
// Closes the preceding block, collection, or call.
});
// Begins the block or object that implements the preceding declaration.
process.on("SIGTERM", async () => {
  // Performs the operation needed at this point in the request flow.
  await db.$disconnect();
  // Completes a statement in the surrounding operation.
  process.exit(0);
// Closes the preceding block, collection, or call.
});

// Retains the existing note about what sigint and sigterm are.
// What SIGINT and SIGTERM are:

// Retains the existing note about sigint signal interrupt sent when you press ctrl c in the terminal to stop your running server manually.
// SIGINT ("signal interrupt") — sent when you press Ctrl+C in the terminal to stop your running server manually.
// Retains the existing note about sigterm signal terminate sent by process managers docker hosting platforms like railway render or kill commands when they want your app to shut down gracefully as opposed to sigkill which force kills with no chance to clean up.
// SIGTERM ("signal terminate") — sent by process managers, Docker, hosting platforms (like Railway/Render), or kill commands when they want your app to shut down gracefully (as opposed to SIGKILL, which force-kills with no chance to clean up).

// Retains the existing note about why you care about this for your prisma setup.
// Why you care about this for your Prisma setup:
// Retains the existing note about when your backend process dies if you don t close the prisma connection pool explicitly you can get.
// When your backend process dies, if you don't close the Prisma connection pool explicitly, you can get:

// Retains the existing note about connections lingering open on neon s side until they time out.
// Connections lingering open on Neon's side until they time out
// Retains the existing note about slightly slower restarts in dev bun s hot reload especially because prisma tries to reuse a pool that s in a weird state.
// Slightly slower restarts in dev (Bun's hot-reload especially) because Prisma tries to reuse a pool that's in a weird state
// Retains the existing note about in production if you re deploying with rolling restarts unclosed connections pile up until you hit neon s connection limit.
// In production, if you're deploying with rolling restarts, unclosed connections pile up until you hit Neon's connection limit.
