# ReserveIt: Senior Software Engineer Interview Q&A

Use these as truthful talking points, not memorized claims. Distinguish what the repository implements today from what you would change for a high-traffic production service.

## 1. Project introduction

### Q: What is ReserveIt?

**Answer:** ReserveIt is a full-stack cinema ticket reservation platform. Customers discover movies and showtimes, select seats, hold inventory while paying, and track bookings. Theatre partners manage venues and schedules, while administrators approve partners. The central engineering problem is ensuring that concurrent customers cannot successfully buy the same seat for the same showtime.

### Q: What did you build?

**Answer:** The repository contains a React/TypeScript frontend and an Express/TypeScript API in a Bun monorepo. The API is split into route, middleware, controller, service, and persistence layers. Prisma models PostgreSQL data; Redis holds short-lived seat locks; Razorpay handles payment orders and callbacks/webhooks. The schema covers users, partner clients, theatres, movies, screens, physical seats, showtimes, per-showtime seat inventory, bookings, and payments.

Personalize this answer before an interview: be precise about which parts you personally designed, implemented, tested, and deployed.

### Q: Why did you choose this system design?

**Answer:** The design matches the problem's consistency boundaries. PostgreSQL stores durable business state and enforces uniqueness. Redis provides fast, expiring coordination during a short seat-selection window, but is not treated as the permanent booking record. The API separates HTTP concerns from business rules, which makes the reservation lifecycle easier to reason about. A payment provider integration keeps card/payment processing out of the application. This is intentionally a modular monolith rather than a set of microservices: the current scale and team size do not justify distributed deployment complexity.

### Q: Why a cinema booking system for a project?

**Answer:** It combines ordinary product workflows with a meaningful distributed-systems problem: two users may attempt to reserve the same inventory at the same time. It also provides concrete ways to discuss relational modeling, concurrency, expirations, payment-provider callbacks, authentication, and trade-offs.

## 2. Architecture and technology choices

### Q: Why PostgreSQL?

**Answer:** Booking, inventory, and payment data are relational and need durable constraints and transactions. PostgreSQL supports foreign keys, unique constraints, transactions, and expressive queries. It is the authoritative store for confirmed business state.

### Q: Why Redis if PostgreSQL already has locks and transactions?

**Answer:** Redis provides a quick, short-lived pre-check and naturally expiring lock for a checkout hold. It can reduce avoidable database contention. It does not replace database correctness: the service still changes inventory conditionally in a database transaction, and a unique `BookingSeat.showtimeSeatId` constraint is a final guard against duplicate claims. For a scaled system I would measure whether Redis adds enough value over a database-only conditional update and document outage behavior.

### Q: Why use a layered architecture?

**Answer:** Routes define the HTTP surface, middleware handles cross-cutting authentication/authorization, controllers parse and map HTTP requests, services implement domain rules, and Prisma handles persistence. This separation limits HTTP details leaking into business logic and makes service behavior easier to test. I would avoid adding layers that only forward arguments without a clear responsibility.

### Q: Why a modular monolith instead of microservices?

**Answer:** Booking, inventory, and payment state need coordinated updates. A modular monolith provides clean internal boundaries while keeping deployment and transaction behavior straightforward. Microservices would introduce network failures, distributed transactions or sagas, operational overhead, and more difficult local development. I would split services only when team ownership, scaling, or independent release needs justify those costs.

### Q: Why Prisma?

**Answer:** Prisma gives a typed client based on the schema, models relations clearly, and keeps migrations close to application data changes. It speeds up development while leaving PostgreSQL constraints and transactions available. I would still inspect generated SQL for high-volume paths and use explicit SQL when the ORM obscures a needed locking or performance pattern.

### Q: Why JWT bearer authentication?

**Answer:** The API validates bearer tokens in authentication middleware and attaches the user identity and role to the request. This is stateless and works naturally for an API. Token storage, expiry, refresh, revocation, and XSS/CSRF trade-offs still need an explicit security policy; authentication middleware alone is not a complete auth design.

### Q: Why include Zod?

**Answer:** Request payloads can be validated at the boundary, before service logic uses them. This turns malformed input into an explicit client error and keeps types aligned with runtime checks. Validation is not a substitute for authorization or database constraints.

## 3. Data modeling

### Q: Why separate `Seat` and `ShowtimeSeat`?

**Answer:** `Seat` represents a physical location on a screen. `ShowtimeSeat` represents that seat's inventory state and price for a particular showing. The same physical seat can be available for one showtime and booked for another. This also lets the application price seats differently by type for each showtime.

### Q: Why have `BookingSeat` as a separate model?

**Answer:** A booking can contain multiple seats, and a seat inventory row can be claimed by at most one booking. The join model represents that relationship and stores the unique `showtimeSeatId` constraint. The database, not just an application-level availability check, can then reject duplicate claims.

### Q: Why `TheaterMovie`?

**Answer:** A movie can be programmed at many theatres, and each theatre can offer many movies. `TheaterMovie` represents that many-to-many relationship and has a unique `(theaterId, movieId)` pair.

### Q: What constraints matter most?

**Answer:** Unique user email; unique screen name per theatre; unique physical row/number per screen; unique seat inventory per showtime and physical seat; unique `BookingSeat.showtimeSeatId`; unique payment per booking and Razorpay order ID. These constraints protect invariants even when concurrent requests race.

### Q: What is the distinction between booking status and seat status?

**Answer:** Booking status describes the customer's reservation lifecycle (`PENDING`, `CONFIRMED`, `CANCELLED`, `EXPIRED`). Showtime-seat status describes inventory (`AVAILABLE`, `LOCKED`, `BOOKED`). They are related but separate state machines; operations must update both consistently.

## 4. Concurrency and booking

### Q: Walk me through holding seats.

**Answer:** The customer submits a showtime ID and seat IDs. The service checks that the showtime exists, attempts an expiring Redis `SET NX` lock for each seat, fetches the relevant `ShowtimeSeat` rows, and rejects missing or unavailable inventory. It then uses a PostgreSQL transaction to create a pending booking, conditionally update each inventory row from `AVAILABLE` to `LOCKED`, and create the booking-seat links. If a conditional update or unique constraint loses a race, the transaction rolls back and the acquired Redis locks are removed.

### Q: What prevents two customers from buying the same seat?

**Answer:** Redis reduces contention but is not the final guarantee. The service conditionally changes the database row only while it is `AVAILABLE`, in a transaction. The unique constraint on `BookingSeat.showtimeSeatId` is another durable guard. A robust answer is that correctness is anchored in PostgreSQL constraints and state transitions, not solely in Redis.

### Q: What happens when a customer abandons checkout?

**Answer:** A pending booking has an `expiresAt` timestamp, and the Redis lock has a 300-second TTL. A periodic backend task queries expired pending bookings, returns their seat inventory to `AVAILABLE`, deletes Redis keys, and marks bookings `EXPIRED`. The task currently runs in each API process; before horizontal scaling I would replace it with a single scheduler or an atomic distributed claim mechanism.

### Q: Is the Redis lock acquired atomically for a group of seats?

**Answer:** No. Each seat key is acquired separately with an atomic `SET NX EX`; the group is not one atomic Redis operation. The service releases already-acquired keys if a later key fails. A future design could use a Lua script or another coordination primitive for all-or-nothing group acquisition, while retaining the PostgreSQL transaction as the durable correctness boundary.

### Q: What if Redis is unavailable?

**Answer:** The current hold path depends on Redis and will fail rather than silently pretending to hold seats. The system needs explicit error handling, alerting, and a documented degraded mode. A database-only conditional-update path could preserve correctness during Redis outages, though contention and load characteristics would change.

### Q: Can two showtimes overlap on the same screen?

**Answer:** The service checks the requested time range against existing showtimes on that screen and derives the end time from movie duration, using a default when duration is absent. The schema uniquely constrains `(screenId, startTime)`, but that does not prevent every interval overlap. Since the overlap query is not itself a concurrency-safe exclusion constraint, concurrent schedule creation remains a gap to address.

### Q: How would you load-test the double-booking invariant?

**Answer:** Seed one showtime-seat row as available, start many concurrent authenticated hold requests for that same row, and assert that at most one request succeeds and the database ends with no more than one booking-seat relation for it. Repeat with multiple seats, partial lock acquisition, Redis failure, database conflicts, and expiry boundaries. Run against real PostgreSQL and Redis in integration tests rather than relying only on mocks.

## 5. Payment design

### Q: Why use both a browser callback and webhook?

**Answer:** The browser callback gives immediate feedback to the user, but the client is not a trusted authority. The backend validates the callback HMAC and checks ownership. The webhook is a server-to-server notification from Razorpay and can complete the flow even if the browser closes or its response is lost. Both paths should be safe under retries and races.

### Q: Why does the webhook route need the raw body?

**Answer:** The provider signature is computed over the exact request bytes. Parsing JSON and serializing it again can change whitespace or byte representation. The webhook router is mounted before the JSON parser and uses `express.raw()` so the service verifies the original bytes.

### Q: How are signatures compared?

**Answer:** The service computes an HMAC-SHA256 digest, checks that the supplied and expected buffers have the same length, then compares them with `crypto.timingSafeEqual`. The webhook uses its own configured webhook secret; the checkout signature uses the Razorpay key secret.

### Q: Is the payment flow fully idempotent?

**Answer:** The code handles an already-confirmed booking in the payment confirmation helper and allows the browser callback and webhook to converge in the common case. I would not claim full distributed idempotency: there is no durable provider-event inbox or reconciliation job, and state transitions should use conditional database updates to make duplicate and concurrent events rigorously safe.

### Q: What happens if Razorpay captures payment but the API crashes before confirming the booking?

**Answer:** The webhook can be retried by the provider, but the system should not rely on an unbounded retry assumption. I would persist provider event IDs for deduplication, make state transitions atomic, record processing results, alert on failures, and run a reconciliation job against provider orders/payments. This is an important recovery path.

### Q: Does cancelling a confirmed booking refund the customer?

**Answer:** No refund workflow is implemented by the current booking cancellation path. It updates booking and seat state but does not call Razorpay's refund API or apply a refund policy. In production, cancellation eligibility, inventory release timing, refund request idempotency, and payment status changes must be designed together.

## 6. Reliability, security, and scale

### Q: What are the main drawbacks of the current design?

**Answer:** The expiry loop is process-local, so every API replica would run its own sweep. Some booking/payment state transitions rely on read-then-write logic and need stronger conditional updates to avoid races. Payment reconciliation and refunds are missing. Money is stored as floating-point values. Showtime overlap validation is not fully concurrency-safe. Redis availability is required for holding. Observability and automated integration tests should be expanded. I would prioritize correctness and reconciliation before adding more infrastructure.

### Q: How would you scale the API horizontally?

**Answer:** Keep API instances stateless, externalize session/coordination state, use a managed PostgreSQL connection strategy and Redis, and move expiry work to a distributed-safe scheduler or queue. Add rate limiting across instances rather than process-local counters. Measure database connection use and contention before adding replicas.

### Q: What bottlenecks do you expect?

**Answer:** A hot showtime can create contention on seat inventory and database connections; large seat-map reads and catalogue queries can become expensive; Redis and PostgreSQL connection limits matter; and a per-seat update loop creates multiple writes per hold. I would benchmark realistic concurrency, inspect query plans, add indexes based on measured access patterns, use bulk conditional operations where safe, and apply backpressure.

### Q: How would you improve observability?

**Answer:** Add structured logs with request, booking, order, and webhook event identifiers; metrics for hold success/conflict, expiry lag, webhook processing, payment-to-booking mismatch, and database/Redis errors; and traces across API, provider, and database calls. Avoid logging tokens, payment secrets, or unnecessary personal data.

### Q: What security checks matter?

**Answer:** Validate every request; authenticate protected routes; check ownership on booking/payment operations; authorize roles and partner ownership server-side; protect secrets; verify payment and webhook signatures; rate-limit sensitive endpoints; configure CORS narrowly; and review token expiry, refresh, revocation, password hashing, and audit logging. Frontend route protection must never be treated as server authorization.

### Q: What would you test first?

**Answer:** Seat-hold invariants under concurrent requests, stale/expired holds, ownership and role denials, payment signature failures, duplicate/replayed webhooks, webhook/callback races, and the complete hold-to-payment flow. I would use unit tests for pure validation/state logic and integration tests using actual PostgreSQL/Redis semantics for critical concurrency guarantees.

## 7. Trade-offs and roadmap

### Q: Why not store seat availability only in Redis?

**Answer:** Redis is excellent for temporary coordination, but a paid booking needs durable, relational state, auditability, foreign keys, and transactions. Redis keys can expire or be evicted and should not be the only source of truth for a sale.

### Q: Why not store only a booking row and infer its seats?

**Answer:** The inventory row represents a specific seat at a specific showtime and can be conditionally updated. The explicit `BookingSeat` relation makes the seat assignment queryable and adds a unique database constraint that prevents multiple bookings from referencing the same inventory row.

### Q: What would you change first before a production launch?

**Answer:** I would make all state transitions conditional and transactional; add idempotent payment-event persistence and reconciliation; implement refund policy and workflows; switch amounts to integer minor units/decimal; make expiry distributed-safe; enforce schedule overlap under concurrency; and add integration tests, structured observability, and operational alerts. Then I would load-test the system and review secrets, deployment health checks, and recovery procedures.

### Q: What is the most important design principle in the project?

**Answer:** Use the right authority for each kind of state. Redis is a temporary optimization for seat holds; PostgreSQL constraints and transactions protect durable inventory and bookings; Razorpay is authoritative for payment capture, with signed callbacks and webhooks informing the application. The application must reconcile these boundaries when failures occur.

## A concise project pitch

> ReserveIt is a cinema ticketing platform built as a TypeScript monorepo with a React client and an Express API. Its main design challenge is concurrent seat reservation. The backend uses expiring Redis locks as a fast pre-check, while PostgreSQL transactions, conditional inventory updates, and unique constraints protect durable booking correctness. Razorpay handles checkout, with both a signed client callback and a raw-body-verified webhook. I chose a modular monolith because it keeps the critical booking flow understandable and transactional at this project's scale. The next steps I would prioritize are atomic state transitions, payment reconciliation/refunds, distributed expiry processing, integer money, and concurrency-focused integration tests.

## References in this repository

- [Project and architecture guide](./README.md)
- [Interview practice workbook](./INTERVIEW_PRACTICE.md)
- [Booking service](../apps/backend/services/booking.service.ts)
- [Payment service](../apps/backend/services/payment.service.ts)
- [Prisma schema](../packages/db/prisma/schema.prisma)
