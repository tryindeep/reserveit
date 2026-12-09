# ReserveIt: Complete Code and Interview Explanation

This document explains ReserveIt from the first command to the final booking confirmation.
It is written as a teacher explaining a project to a student, interviewer, or future maintainer.

## 1. What ReserveIt Is

ReserveIt is a full-stack movie ticket booking platform.
It has three important actors:

1. A customer browses movies, chooses a showtime, holds seats, pays, and receives confirmation.
2. A theatre client manages theatres, screens, and showtimes after administrator approval.
3. A system administrator approves or rejects theatre clients and manages the movie catalog.

The main technical problem is seat correctness.
Two customers must not reserve the same seat for the same showtime.

## 2. Technology Stack

| Area | Technology |
|---|---|
| Package manager | Bun |
| Monorepo runner | Turborepo |
| Frontend | React 19, TypeScript, Vite, React Router, Zustand |
| API | Express 5, TypeScript |
| Validation | Zod |
| Authentication | JSON Web Tokens |
| Database | PostgreSQL |
| Database ORM | Prisma |
| Fast temporary coordination | Redis with ioredis |
| Payment provider | Razorpay |
| Deployment | Vercel frontend and Render backend |

The repository is divided into applications and shared packages:

```text
apps/backend/    Express API, authentication, booking logic, payments, webhooks
apps/frontend/   React customer and theatre management interface
packages/db/     Prisma schema, database client, migrations, and seed scripts
packages/ui/     Shared React UI components
```

## 3. Setup Commands

Run these commands from the repository root.

### 3.1 Install dependencies

```bash
bun install
```

This reads the workspace configuration in `package.json`, installs all dependencies, and uses `bun.lock`.

### 3.2 Generate and prepare the database

```bash
bunx prisma generate --schema packages/db/prisma/schema.prisma
bunx prisma migrate deploy --schema packages/db/prisma/schema.prisma
```

Use the development migration command while actively changing the schema:

```bash
bunx prisma migrate dev --schema packages/db/prisma/schema.prisma
```

### 3.3 Seed data

```bash
bun run --cwd packages/db prisma/seed.ts
```

This creates development data for the application.

### 3.4 Start the complete application

```bash
bun run dev
```

Turborepo starts the backend and frontend development tasks in the monorepo.

To start only the backend:

```bash
bun run --cwd apps/backend dev
```

To start only the frontend:

```bash
bun run --cwd apps/frontend dev
```

Default URLs:

```text
Frontend: http://localhost:5173
Backend:  http://localhost:3000
API:      http://localhost:3000/api/v1
```

### 3.5 Build and type-check

```bash
bun run build
bun run lint
bun run check-types
```

Build is the command to use for an overall production compilation check.

## 4. Environment Variables

The backend requires the following important environment variables:

```dotenv
PORT=3000
FRONTEND_URL=http://localhost:5173
DATABASE_URL=postgresql://user:password@host:5432/reserveit
REDIS_URL=redis://localhost:6379
JWT_SECRET=a-long-random-secret
RAZORPAY_KEY_ID=rzp_test_or_live_key
RAZORPAY_KEY_SECRET=razorpay_key_secret
RAZORPAY_WEBHOOK_SECRET=razorpay_webhook_secret
```

The frontend can use:

```dotenv
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

In production, Vercel can proxy `/api/v1/*` to the Render backend, so no payment secret needs to be exposed to the browser.

## 5. Reading the Code from Top to Bottom

The easiest way to understand the project is to follow one HTTP request.

### Step 1: Frontend entry

The browser first loads `apps/frontend/index.html`.
It contains the page shell and loads the JavaScript application.

`apps/frontend/src/main.tsx` mounts the React application:

1. It imports the main React stylesheet and application CSS.
2. It creates the React root.
3. It renders `<App />`.

`App.tsx` contains the application-level provider and router structure.
The route definitions are in `apps/frontend/src/routes/AppRouter.tsx`.

The frontend routes separate public pages from authenticated and role-protected pages.

### Step 2: Authentication state

`apps/frontend/src/store/authStore.ts` contains the Zustand authentication store.
It keeps the current user and token in frontend state.

`apps/frontend/src/api/client.ts` creates the shared Axios client.
It:

1. Reads `VITE_API_BASE_URL`.
2. Sends requests to `/api/v1` in development or through the configured production proxy.
3. Adds `Authorization: Bearer <token>` to protected requests.

When a user logs in, the frontend receives a JWT.
The frontend stores it and uses it for later API requests.

### Step 3: Backend startup

`apps/backend/index.ts` is the backend entry point.
Its execution order matters:

1. It loads environment variables with `dotenv/config`.
2. It creates the Express application.
3. It mounts the raw Razorpay webhook router before the general JSON parser.
4. It configures CORS.
5. It configures JSON and URL-encoded parsers.
6. It mounts route modules.
7. It starts the hold-expiration interval.
8. It mounts the central error handler.
9. It connects to PostgreSQL.
10. It listens on `process.env.PORT`.

The webhook must be mounted first because it needs the raw request body to verify Razorpay's HMAC signature.
Converting the body to JSON before verification would change the exact bytes and invalidate signature verification.

### Step 4: Request routing

Express routes connect an HTTP method and URL to middleware and a controller.

For example:

```text
POST /api/v1/bookings/hold
  -> authenticate middleware
  -> booking rate limiter
  -> BookingController.holdSeats
  -> BookingService.holdSeats
  -> Prisma transaction
  -> PostgreSQL
```

The backend is intentionally separated into layers:

```text
Route
  -> Middleware
  -> Controller
  -> Zod validation
  -> Service
  -> Prisma
  -> PostgreSQL
```

Responsibilities:

- Routes decide which handler runs.
- Middleware authenticates users and authorizes roles.
- Controllers handle the HTTP request and response.
- Services contain business rules.
- Prisma communicates with PostgreSQL.

This separation prevents database logic and HTTP logic from becoming mixed together.

### Step 5: Database models

`packages/db/prisma/schema.prisma` defines the data model.

Important models are:

- `User`: login identity and role.
- `Client`: theatre partner account and approval status.
- `Theater`: physical theatre location.
- `Screen`: auditorium inside a theatre.
- `Seat`: one physical seat in a screen.
- `Movie`: film catalog entry.
- `Showtime`: a movie scheduled on a particular screen and time.
- `ShowtimeSeat`: one row for a physical seat at one showtime.
- `Booking`: a customer's reservation.
- `BookingSeat`: the seats assigned to a booking.
- `Payment`: Razorpay order and payment information.

The `ShowtimeSeat` model is the key concurrency model.
It stores availability separately for every showtime:

```text
Screen Seat A1
  -> Tuesday 3 PM showtime seat A1
  -> Tuesday 7 PM showtime seat A1
```

The two showtimes can have different availability and price even though they use the same physical seat.

### Step 6: Frontend seat selection

`apps/frontend/src/pages/SeatPickerPage.tsx` is responsible for seat selection.

It:

1. Reads `showtimeId` from the URL.
2. Fetches the showtime and live seat map.
3. Lets the user select `SeatGrid` items.
4. Calculates the total from each selected seat's price.
5. Sends a hold request:

```typescript
holdSeats(showtimeId, selectedSeatIds);
```

`apps/frontend/src/api/bookings.ts` sends this as:

```text
POST /api/v1/bookings/hold
{
  "showtimeId": "...",
  "seatIds": ["...", "..."]
}
```

The frontend does not have final authority.
The backend repeats validation and performs the real lock.

## 6. Architecture

### 6.1 High-level architecture

```text
React/Vite frontend
        |
        | HTTPS REST, JWT bearer token
        v
Express API
  Routes
  Middleware
  Controllers
  Zod validation
  Services
        |
        +----------------------+
        |                      |
        v                      v
  Prisma/PostgreSQL         Redis
  Permanent state           Temporary hold locks
                                     |
                                     v
                              Razorpay
                                     |
                                     | payment.captured webhook
                                     v
                              Express webhook handler
```

### 6.2 Permanent state and temporary coordination

PostgreSQL stores the real application state:

- Bookings
- BookingSeat records
- ShowtimeSeat status
- Payments
- User accounts
- Theatre management data

Redis stores temporary coordination state:

- Seat lock keys
- A rate-limit counter per user and endpoint

The hold key format is:

```text
seat-lock:<showtimeId>:<seatId>
```

Redis entries expire after 300 seconds.
The database has the same five-minute hold deadline in `Booking.expiresAt`.

### 6.3 Layered architecture

The project follows a layered architecture:

```text
Browser
  -> React page
  -> Axios API module
  -> Express route
  -> Authentication middleware
  -> Authorization middleware
  -> Controller
  -> Zod validator
  -> Service
  -> Prisma
  -> PostgreSQL
```

Business logic stays in services, not React components or Express controllers.

## 7. Why Redis Is Used

Redis is used for two purposes in this project.

### 7.1 Fast seat-lock pre-check

Before the API performs the database transaction, it tries to create an independent Redis lock for every selected seat:

```text
SET seat-lock:<showtimeId>:<seatId> <userId> NX EX 300
```

Important Redis options:

- `NX`: set the key only when it does not already exist.
- `EX 300`: expire the key after 300 seconds.
- The key value is the user ID.

If Redis rejects a key because it already exists, another request has claimed that seat and ReserveIt returns `SEAT_ALREADY_TAKEN`.

Redis provides a fast, short-lived coordination signal, reducing the number of database transactions needed for obvious seat conflicts.

### 7.2 Rate limiting

`apps/backend/middlewares/rateLimiter.ts` uses Redis to count requests.

The hold route uses:

```text
rateLimiter(5, 60)
```

This means at most five hold requests per 60-second window per user or IP address.
The Redis key is based on the endpoint and identifier.

### 7.3 What Redis does not guarantee alone

Redis is not the final source of truth.
Redis can fail, restart, or lose data.
That is why PostgreSQL transaction logic is also used.

A database lock is permanent until the database state changes or the hold expires.
Redis only accelerates conflict detection and expires keys automatically.

The final correctness rule is:

> No seat is confirmed unless PostgreSQL has also stored it as `LOCKED` or `BOOKED` in a valid transaction.

## 8. Webhooks

A webhook is a server-to-server HTTP notification.
Instead of making the browser report that payment succeeded, Razorpay sends an event to the ReserveIt API.

In this project, Razorpay is configured to send:

```text
POST /api/v1/webhooks/razorpay
event: payment.captured
```

### 8.1 Why webhooks are needed

The browser may close after checkout.
The network may drop while the frontend is waiting.
The user may refresh or lose connectivity.

A webhook gives Razorpay a server-side way to notify the backend that the payment was captured.

ReserveIt also supports browser-side Razorpay signature verification.
The webhook and browser callback are complementary confirmation paths.

### 8.2 Raw-body verification

The webhook route uses:

```typescript
express.raw({ type: "application/json" })
```

The backend receives the exact request bytes.
It reads `x-razorpay-signature` and calculates:

```text
HMAC_SHA256(rawBody, RAZORPAY_WEBHOOK_SECRET)
```

The calculated value is compared with Razorpay's signature using `crypto.timingSafeEqual`.
This prevents timing attacks and verifies that the payload:

1. Came from a party knowing the webhook secret.
2. Was not altered after signing.

### 8.3 Webhook confirmation flow

The webhook handler:

1. Verifies the signature.
2. Parses the JSON event.
3. Checks that `event.event === "payment.captured"`.
4. Reads `payment.order_id` and `payment.id`.
5. Finds the matching database `Payment` by Razorpay order ID.
6. Calls `PaymentService.confirmFromWebhook`.
7. Confirms the booking if it is still pending.
8. Updates the payment status to `PAID`.
9. Returns HTTP 200 to Razorpay.

HTTP 200 tells Razorpay that the event was handled.
It is important not to return 200 for invalid or failed event processing, because Razorpay may retry or display that delivery as successful.

### 8.4 Idempotency

Razorpay can deliver the same event more than once.
ReserveIt handles this partly through the following rule:

- If a booking is already `CONFIRMED`, confirmation is treated as already complete.
- The payment record is still updated with its Razorpay payment ID.
- It does not confirm the same booking twice.

A stronger production design would store webhook event IDs and process each event exactly once in a dedicated table or Redis idempotency key.

## 9. Protecting Against Double Booking

Double booking is prevented with three matching layers.

### 9.1 Redis lock pre-check

ReserveIt creates Redis lock keys using `SET NX EX`.
The first request succeeds.
Later requests receive no key and stop quickly.

This is a soft pre-check, not the final authority.

### 9.2 PostgreSQL atomic update

The database is the final source of truth.
The hold service executes a Prisma transaction.

For every selected seat it runs:

```typescript
tx.showtimeSeat.updateMany({
  where: {
    id: seat.id,
    status: "AVAILABLE",
  },
  data: {
    status: "LOCKED",
  },
});
```

The `WHERE status = "AVAILABLE"` condition is atomic.
Only one concurrent request can change a particular seat from `AVAILABLE` to `LOCKED`.

If the update count is zero:

1. The code throws `RACE_LOST`.
2. The transaction rolls back.
3. The temporary booking row is not retained.
4. Redis locks are released.
5. The API returns `SEAT_ALREADY_TAKEN`.

If two users request the same seat simultaneously:

```text
Request A: Redis key created, database update succeeds
Request B: Redis key rejected or database update count is zero
Result: only Request A creates a hold
```

### 9.3 Database unique constraint

`BookingSeat.showtimeSeatId` is unique:

```prisma
showtimeSeatId String @unique
```

The database can never have two independent `BookingSeat` rows pointing to the same `ShowtimeSeat`.

Together, Redis, PostgreSQL transactions, conditional updates, and the unique constraint make seat allocation strongly protected.

### 9.4 Payment confirmation defense

Payment confirmation has additional checks:

- The booking must exist.
- The browser callback user must own the booking.
- The booking must still be pending.
- The booking must not be expired.
- The booking status is changed to confirmed in a transaction.
- The related `ShowtimeSeat` rows are changed to `BOOKED`.
- Repeated callback/webhook requests recognize an already confirmed booking.

## 10. Complete Booking Flow

### 10.1 Movie discovery

1. The customer browses movies.
2. The frontend calls the public movies API.
3. The customer opens a movie.
4. The frontend loads theatres and showtimes.
5. The customer chooses a showtime.

### 10.2 Seat map

1. The seat picker calls `GET /showtimes/:id/seats`.
2. The backend loads `ShowtimeSeat` rows.
3. The frontend displays available, selected, and unavailable seats.
4. The customer selects one or more seats.
5. The frontend calculates the total using each seat's showtime price.

### 10.3 Hold request

1. The frontend sends `POST /api/v1/bookings/hold`.
2. The authenticate middleware verifies the JWT.
3. Zod validates `showtimeId` and `seatIds`.
4. The booking service verifies that the showtime exists.
5. It verifies that every requested seat belongs to the showtime.
6. It acquires Redis locks.
7. It starts a PostgreSQL transaction.
8. It creates a `PENDING` booking.
9. It atomically changes selected seats from `AVAILABLE` to `LOCKED`.
10. It creates `BookingSeat` rows.
11. It sets `expiresAt` to five minutes in the future.
12. It commits the transaction.

The frontend receives the booking ID and opens the confirmation/payment page.

### 10.4 Payment order creation

1. The booking confirmation page loads the booking.
2. The frontend calls `POST /api/v1/payments/bookings/:id/create-order`.
3. The backend verifies that the user owns the booking.
4. The backend verifies that the booking is pending.
5. The backend creates a Razorpay order.
6. The amount is converted to paise by multiplying by 100.
7. A `Payment` row is created or updated with status `CREATED`.
8. The frontend loads Razorpay Checkout.

### 10.5 Checkout

1. Razorpay opens its secure payment window.
2. The customer completes or cancels payment.
3. Razorpay returns an order ID, payment ID, and signature.

### 10.6 Browser signature verification

1. The frontend sends all three Razorpay values to `/api/v1/payments/verify`.
2. The backend reconstructs the signature with HMAC-SHA256:

```text
SHA256_HMAC(RAZORPAY_KEY_SECRET, orderId + "|" + paymentId)
```

3. It verifies the signature using `timingSafeEqual`.
4. It loads the payment and booking.
5. It confirms the booking.
6. It changes the booking to `CONFIRMED`.
7. It changes its seats to `BOOKED`.
8. It updates the payment to `PAID`.
9. It releases the Redis lock keys.

### 10.7 Razorpay webhook

If Razorpay's webhook arrives:

1. It independently verifies the webhook signature.
2. It finds the payment by Razorpay order ID.
3. It confirms or recognizes the booking.
4. It updates the payment state.

The browser callback and webhook may arrive at nearly the same time.
They are designed to converge on the same final state.

### 10.8 Expiry

Every 60 seconds, `index.ts` calls:

```typescript
BookingService.expireStaleBookings();
```

This:

1. Finds pending bookings with `expiresAt` before now.
2. Changes their seats back to `AVAILABLE`.
3. Releases Redis seat keys.
4. Changes the booking status to `EXPIRED`.

The confirmation service also checks `expiresAt` directly.
This prevents a stale browser callback from confirming a hold after its deadline.

### 10.9 Cancellation

When a pending or confirmed booking is cancelled:

1. The API verifies that the user owns the booking.
2. The API changes related seats back to `AVAILABLE`.
3. Redis keys are released.
4. The booking status becomes `CANCELLED`.

The current project does not implement a refund-provider workflow for confirmed paid cancellations.

## 11. Authentication and Authorization

### 11.1 Authentication

`authenticate.ts` reads:

```text
Authorization: Bearer <JWT>
```

It verifies the token and stores:

```typescript
req.user = {
  userId,
  role,
};
```

The protected route can then access `req.user`.

### 11.2 JWT contents

The JWT contains identity and role information.
The backend does not store a server-side session for every JWT.

This is stateless and horizontally scalable, but a stolen JWT remains usable until expiry.

### 11.3 Role authorization

The `authorize` middleware checks whether `req.user.role` is allowed to call a route.

Examples:

- System admin: movie management and client approval.
- Client: theatre, screen, and showtime management.
- Customer: booking and payment operations.

### 11.4 Theatre approval

The `requireApprovedClient` middleware separately checks the client's approval status.

A user can have the `CLIENT` role but still be blocked until the account is `APPROVED`.

### 11.5 Ownership authorization

Role checks are not enough.
A theatre client must also own the theatre or screen being modified.

Services and controllers should always verify that a resource belongs to the current client.
This prevents route-level authorization from being bypassed with another entity ID.

## 12. Why the Architecture is Useful

### 12.1 Separation of concerns

The frontend controls presentation.
Controllers control HTTP.
Services control business rules.
Prisma controls database operations.
Redis controls temporary coordination.

A change in response formatting can be isolated to controllers.
A change in booking rules can be isolated to the booking service.

### 12.2 Testability

Services do not use `req` or `res`.
They can be tested directly with database fixtures.

Controllers can be tested with mocked services.
Frontend API functions can be tested separately from React pages.

### 12.3 Clear state transitions

The states are explicit:

```text
Seat:
AVAILABLE -> LOCKED -> BOOKED
AVAILABLE <- LOCKED
AVAILABLE <- BOOKED cancellation

Booking:
PENDING -> CONFIRMED
PENDING -> EXPIRED
PENDING -> CANCELLED
CONFIRMED -> CANCELLED
```

## 13. What Can Be Improved

This section is especially useful in interviews because it shows engineering judgment.

### 13.1 Atomic hold as a database-only operation

The Redis pre-check and PostgreSQL update currently use separate state systems.
A Redis restart can create a temporary mismatch, so PostgreSQL must remain authoritative.

For a more robust version:

- Treat Redis only as a cache of active locks.
- Use PostgreSQL conditional updates and the unique `ShowtimeSeat` constraint as final correctness.
- Optionally execute the Redis operation and database operation in a queue with retries.

### 13.2 Redis lock ownership and renewal

The hold key currently has a fixed 300-second expiry.
A stronger implementation would:

- Store a unique ownership token, not just user ID.
- Use a Lua script or a Redis library helper for atomic release.
- Verify ownership before deleting a key.
- Add hold-renewal only for active checkout.

This prevents one user's cleanup from deleting another user's lock accidentally.

### 13.3 Payment state safety

Improve the payment flow by:

- Verifying webhook event IDs for duplicate delivery.
- Using a payment event table.
- Enforcing an exact amount match.
- Enforcing an exact currency match.
- Recording payment timestamps.
- Confirming payment before changing the booking seat state.
- Adding a refund state machine.

### 13.4 Transaction around payment and booking

The current payment confirmation updates the booking and seats in one transaction, then updates the payment in a later operation.

A better version would update:

- Booking status
- ShowtimeSeat status
- Payment status
- Webhook event state

in one database transaction whenever possible.

### 13.5 Distributed hold-expiry job

The current expiry sweep uses `setInterval` inside one API process.

For production:

- Use a dedicated job scheduler or worker.
- Use a distributed queue.
- Prevent every API instance from running duplicate sweeps.
- Add metrics and job retry handling.
- Add advisory database locks or a row claim mechanism.

The expiry path can still use a direct database transaction to avoid inconsistent seat and booking states.

### 13.6 Idempotency for every important mutation

Add idempotency keys to:

- Hold request
- Payment callback
- Webhook event
- Booking cancellation
- Refund request

This ensures retries do not create duplicate rows or duplicate state transitions.

### 13.7 Performance and caching

Add Redis caching for:

- Movie lists
- Theatre lists
- Showtimes
- Public seat maps

Use cache invalidation after:

- Seat hold
- Seat confirmation
- Seat release
- Showtime creation
- Theatre or movie updates

PostgreSQL read replicas can serve heavy browse traffic while writes remain on the primary.

### 13.8 Security improvements

Recommended improvements:

- Keep access JWTs short-lived.
- Add refresh tokens with revocation.
- Add a Redis or database denylist if immediate logout is required.
- Store refresh tokens hashed.
- Add strict CORS handling.
- Use CSP and security headers.
- Protect all payment and booking routes with rate limits.
- Rotate webhook and JWT secrets.
- Never log secrets or full authorization headers.
- Validate Razorpay amount and currency against the stored booking.

### 13.9 Observability

Add:

- Structured logs with request IDs.
- Correlation IDs shared by frontend, API, webhook, and worker.
- Metrics for holds, failures, holds expired, payment confirmations, webhook retries, and Redis latency.
- Alerts for high double-seat conflict rates and repeated payment failures.
- Distributed tracing.

### 13.10 Testing

At minimum add:

- Unit tests for services.
- Integration tests for PostgreSQL and Redis.
- Webhook signature tests.
- JWT middleware tests.
- Role and ownership tests.
- Concurrency tests with multiple requests.
- Expiry tests.
- Duplicate webhook tests.
- Frontend route and payment tests.

Most importantly, test 100 simultaneous hold requests for the same one-seat showtime.
Exactly one must succeed.

### 13.11 Data and domain improvements

Possible future features:

- Waitlists
- Ticket QR codes
- Theatre entry scan validation
- Refund tracking
- Partial cancellation
- Promotions and coupons
- Tax and convenience fee breakdown
- Seat categories and accessibility seats
- Soft deletes
- Audit history
- Booking receipts
- Notifications through email or SMS

## 14. Interview Questions and Solutions

### Question 1: How does your project prevent double booking?

**Answer:**

I store each seat at a showtime as a separate `ShowtimeSeat`.
It has statuses `AVAILABLE`, `LOCKED`, and `BOOKED`.

During hold, Redis performs a fast `NX EX` lock check.
Then PostgreSQL runs a transaction that updates each seat only where status is `AVAILABLE`.
Only one concurrent transaction can acquire a seat.
If `updateMany.count` is zero, the transaction rolls back and the API returns `SEAT_ALREADY_TAKEN`.
`BookingSeat.showtimeSeatId` also has a unique constraint.

The database is the source of truth.
Redis is an optimization and coordination aid, not the final authority.

### Question 2: Why did you use Redis if PostgreSQL can update atomically?

**Answer:**

Redis provides a fast pre-check and naturally expires temporary hold keys.
It keeps most obvious conflicts out of PostgreSQL and implements rate limiting.

PostgreSQL handles final correctness because Redis can fail or lose data.
The database conditional update and transaction remain authoritative.

### Question 3: What is optimistic concurrency control?

**Answer:**

Optimistic concurrency control does not hold a long database lock across the complete user checkout.
Instead, it assumes conflicts are possible but rare.
The code reads a seat and later updates it with a condition:

```sql
UPDATE ShowtimeSeat
SET status = 'LOCKED'
WHERE id = ? AND status = 'AVAILABLE';
```

If another transaction changed it first, the update affects zero rows.
ReserveIt throws `RACE_LOST` and rolls back the complete transaction.

### Question 4: Why use a transaction during booking?

**Answer:**

The hold needs to create several related records consistently:

1. A pending `Booking`.
2. One or more `BookingSeat` rows.
3. Seat status changes.

A database transaction commits all changes together or rolls all of them back.
This prevents a booking row from existing with no seats or seats becoming locked with no booking.

### Question 5: Why does one physical seat need a separate ShowtimeSeat row?

**Answer:**

Availability belongs to the seat and showtime pair, not just the physical seat.
Seat A1 can be available for the 3 PM show and already booked for the 7 PM show.

`ShowtimeSeat` stores the showtime, seat, price, and availability together.
This allows each showtime to use its own price and status.

### Question 6: What happens if a booking is never paid?

**Answer:**

The booking gets `expiresAt = now + 5 minutes`.
The API runs an expiry sweep every 60 seconds.

The sweep:

1. Finds expired pending bookings.
2. Changes attached seats to `AVAILABLE`.
3. Releases Redis keys.
4. Changes bookings to `EXPIRED`.

`confirmBooking` also checks expiry directly so the hold cannot be confirmed late.

### Question 7: How do Redis hold expiry and database expiry stay consistent?

**Answer:**

Both use a five-minute concept.
Redis keys use `EX 300`.
Database bookings store `expiresAt`.

Database `expiresAt` is authoritative for payment confirmation.
Redis expiry is a fast lock cleanup mechanism.
The background sweep reconciles database state and Redis state.

### Question 8: How do browser payment verification and webhooks interact?

**Answer:**

The browser callback performs HMAC verification of Razorpay's checkout response.
The Razorpay webhook independently verifies a server-signed event payload.

Both can call the same internal payment confirmation logic.
The logic tolerates an already confirmed booking and updates the payment record.
This makes duplicate callback or webhook delivery safe.

### Question 9: What is HMAC and why is it used for webhooks?

**Answer:**

HMAC uses a secret key with a cryptographic hash algorithm.
ReserveIt calculates HMAC-SHA256 of the exact raw webhook body and compares it with `x-razorpay-signature`.

This proves that:

- Razorpay knows the webhook secret.
- The payload was not modified.

ReserveIt uses `timingSafeEqual` so the comparison is resistant to timing attacks.

### Question 10: What does HTTP 200 mean in a webhook?

**Answer:**

HTTP 200 means the webhook was accepted and handled.
Razorpay should not retry a successful delivery.

Invalid signatures should be HTTP 400.
Unexpected backend failures should be HTTP 500 so Razorpay can retry.

### Question 11: What happens if the webhook and browser callback confirm simultaneously?

**Answer:**

Only one path should perform the pending-to-confirmed database transition.
The other path sees that the booking is already confirmed or that the payment is already paid.
The payment record is updated without repeating the booking seat transition.

For a stronger system, add a unique webhook event ID and process events in an idempotency table.

### Question 12: How would you scale the system?

**Answer:**

I would:

1. Use read replicas for movies, theatres, showtimes, and seat maps.
2. Keep booking writes on the primary PostgreSQL database.
3. Use Redis caching for public reads.
4. Use dedicated workers for expiry and notification jobs.
5. Add database indexes for frequent filters.
6. Add idempotency for all payment and hold operations.
7. Measure API, database, Redis, and webhook latency.
8. Use multiple API instances behind a load balancer.

For a multi-database or sharded design, Redis locks and queue workers become more important because database transactions cannot guarantee cross-shard correctness.

### Question 13: How would you test the double-booking prevention?

**Answer:**

Create one showtime with one available seat.
Send 100 concurrent hold requests from 100 users.
Then verify:

- Exactly one request succeeds.
- Exactly one booking is created.
- Exactly one `BookingSeat` row is created.
- The `ShowtimeSeat` ends as `LOCKED`.
- The remaining 99 requests receive `SEAT_ALREADY_TAKEN`.

Then complete payment for the winner and verify the seat becomes `BOOKED`.

### Question 14: What is the difference between authentication and authorization?

**Answer:**

Authentication answers: "Who is this user?"
The JWT middleware verifies identity.

Authorization answers: "What is this user allowed to do?"
Role middleware checks whether the user is a customer, client, or system admin.
The approval middleware additionally verifies that a client account is approved.
Ownership checks verify that the user owns the resource.

### Question 15: Why is Zod useful?

**Answer:**

Zod validates request data at the HTTP boundary before it reaches services.
It checks types and required fields.
It prevents malformed input from becoming database operations.

The service still checks ownership and business state because validation alone does not prove authorization.

### Question 16: What are the main consistency risks?

**Answer:**

The main risks are:

- Redis and PostgreSQL falling out of sync.
- Payment callbacks arriving before or after webhook delivery.
- Expiry running while payment confirmation is starting.
- Duplicate webhooks.
- Redis losing keys after a crash.
- Multiple API instances running expiry sweeps.

PostgreSQL must remain the source of truth.
The booking service should use transactions and status checks to reconcile events.

### Question 17: Why does `updateMany` not update an expired hold immediately?

**Answer:**

The five-minute hold is represented by `Booking.expiresAt`.
The seat status is `LOCKED`, but the sweep explicitly finds expired pending bookings.
It changes both:

- `ShowtimeSeat.status = AVAILABLE`
- `Booking.status = EXPIRED`

There is no separate Redis state stored on the `ShowtimeSeat`; Redis keys are temporary coordination data.

### Question 18: What would you change first in a second version?

**Answer:**

The first changes would be:

1. Add a dedicated payment/webhook event state machine.
2. Add idempotency keys.
3. Add Redis atomic Lua scripts or a tested distributed-lock helper.
4. Move expiry to a dedicated worker.
5. Add concurrency, webhook, cancellation, and expiry integration tests.
6. Store audit logs for important state transitions.
7. Add refresh-token authentication and revocation.

These changes improve correctness before adding features.

### Question 19: How would you explain the project in 60 seconds?

**Answer:**

ReserveIt is a React and Express movie booking platform.
The React app selects movies, showtimes, and seats.
The Express backend uses JWT authentication, Zod validation, Prisma, PostgreSQL, Redis, and Razorpay.

The core feature is concurrency-safe booking.
A hold creates a pending booking and locks seats for five minutes.
Redis provides a fast lock pre-check and rate limiting.
PostgreSQL conditional updates and a unique booking-seat constraint provide final protection against double booking.
Razorpay callbacks and signed webhooks confirm payments and update the booking, while a background expiry job releases unpaid holds.

## 15. Final Command Reference

Install dependencies:

```bash
bun install
```

Generate the Prisma client:

```bash
bunx prisma generate --schema packages/db/prisma/schema.prisma
```

Apply migrations:

```bash
bunx prisma migrate deploy --schema packages/db/prisma/schema.prisma
```

Run development migration:

```bash
bunx prisma migrate dev --schema packages/db/prisma/schema.prisma
```

Start development:

```bash
bun run dev
```

Build:

```bash
bun run build
```

Lint:

```bash
bun run lint
```

Type-check:

```bash
bun run check-types
```

Start backend separately:

```bash
bun run --cwd apps/backend dev
```

Start frontend separately:

```bash
bun run --cwd apps/frontend dev
```
