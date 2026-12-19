# ReserveIt: Project and Architecture Guide

ReserveIt is a full-stack cinema ticketing application. Customers discover movies, choose a theatre and showtime, hold seats, and pay online. Theatre partners manage their venues and schedules, while administrators approve partners and manage platform data.

This guide explains the codebase, the main user and data flows, the persistence model, local setup, and current design boundaries. It documents the implementation as it exists today; it is not a claim that every component is production-hardened.

## Contents

- [Product capabilities](#product-capabilities)
- [Technology and repository layout](#technology-and-repository-layout)
- [Architecture](#architecture)
- [Local development](#local-development)
- [Roles and access](#roles-and-access)
- [Key user flows](#key-user-flows)
- [Database schema](#database-schema)
- [API surface](#api-surface)
- [Seat reservation and concurrency](#seat-reservation-and-concurrency)
- [Payments and webhooks](#payments-and-webhooks)
- [Configuration and deployment](#configuration-and-deployment)
- [Known limitations and next steps](#known-limitations-and-next-steps)

## Product capabilities

- Browse movies, theatre listings, showtimes, and seat availability.
- Register and authenticate customers and theatre partners.
- Manage partner approval and theatre operations.
- Configure screens and physical seats, and schedule showtimes.
- Hold seats for a short period while checkout is in progress.
- Create Razorpay orders, verify payment signatures, and receive payment webhooks.
- View bookings, cancel bookings, and expire abandoned pending holds.

## Technology and repository layout

| Area | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite, React Router |
| Backend | Express 5, TypeScript, Bun |
| Database access | Prisma 7 with the PostgreSQL adapter |
| Durable data | PostgreSQL |
| Short-lived coordination | Redis (`ioredis`) |
| Validation | Zod |
| Authentication | JWT bearer tokens |
| Payments | Razorpay |
| Workspace | Bun workspaces and Turborepo |

```text
apps/
  frontend/                 React application, pages, API clients, and route guards
  backend/                  Express routes, middleware, controllers, services, and webhooks
packages/
  db/                       Prisma schema, migrations, client setup, and seed scripts
  ui/                       Shared UI package
  eslint-config/            Shared lint configuration
  typescript-config/        Shared TypeScript configurations
docs/                       Project architecture, interview Q&A, and practice guide
```

The backend follows a layered request structure:

```text
HTTP request
  -> Express route
  -> middleware (authentication, role checks, rate limiting where configured)
  -> controller (HTTP parsing and response mapping)
  -> service (business rules and persistence)
  -> Prisma client
  -> PostgreSQL
```

Redis is accessed by booking-related services for short-lived seat locks. Payment services talk to Razorpay, and the webhook route receives asynchronous provider events.

## Architecture

```mermaid
flowchart LR
    Browser["React + TypeScript frontend"] -->|REST /api/v1| API["Express API"]
    API --> Middleware["Authentication / authorization / validation"]
    Middleware --> Controller["Controllers"]
    Controller --> Service["Business services"]
    Service --> Prisma["Prisma"]
    Prisma --> Postgres["PostgreSQL"]
    Service --> Redis["Redis seat locks"]
    Service --> Razorpay["Razorpay Orders API"]
    Razorpay -->|payment.captured webhook| API
    Expiry["Periodic expiry sweep"] --> Service
```

The frontend is a single-page application. API modules under `apps/frontend/src/api/` wrap calls to the backend; pages compose those calls into movie browsing, seat selection, booking, and account experiences. Protected frontend routes improve navigation UX, but authorization must still be enforced on the server.

The backend is organized by resource. Routes mount under `/api/v1`; controllers validate request input and translate service outcomes into HTTP responses; services hold domain logic and use the shared database client. The webhook router is mounted before JSON body parsing so it can verify Razorpay's signature against the original request bytes.

## Local development

### Prerequisites

- Bun 1.3.14 (the version declared in the repository's `devEngines`)
- Node.js 18 or newer, as declared by the root package manifest
- PostgreSQL
- Redis
- Razorpay test credentials to exercise checkout and webhooks

### Install and configure

From the repository root:

```bash
bun install
```

Configure environment variables in the locations consumed by the application. The backend loads `.env` through `dotenv/config`; Prisma commands also need access to `DATABASE_URL`.

Backend environment:

```dotenv
PORT=3000
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
REDIS_URL=redis://localhost:6379
JWT_SECRET=replace-with-a-long-random-secret
RAZORPAY_KEY_ID=your-test-key-id
RAZORPAY_KEY_SECRET=your-test-key-secret
RAZORPAY_WEBHOOK_SECRET=your-webhook-secret
FRONTEND_URL=http://localhost:5173
```

Frontend environment (`apps/frontend/.env.local`):

```dotenv
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

Never commit real credentials. Use Razorpay test-mode credentials in development.

### Prepare the database and seed sample data

Apply committed migrations:

```bash
bun run --cwd packages/db migrate:deploy
```

Generate Prisma Client if needed:

```bash
bun run --cwd packages/db generate
```

Optional seed scripts are available from the `@repo/db` package:

```bash
bun run --cwd packages/db seed:demo-cinema
bun run --cwd packages/db seed:movies
```

Review the seed scripts before running them against any database containing data you care about.

### Run the application

In separate terminals:

```bash
bun run --cwd apps/backend dev
```

```bash
bun run --cwd apps/frontend dev
```

The frontend normally listens on `http://localhost:5173`; the API uses `PORT` (commonly `3000`). The backend health check configured for deployment is the public movies endpoint at `/api/v1/movies`.

Useful root commands:

```bash
bun run build
bun run check-types
bun run lint
```

The root manifest does not currently define a test script.

## Roles and access

The `UserRole` enum has three values:

| Role | Intended responsibilities |
| --- | --- |
| `CUSTOMER` | Browse, hold seats, pay, and view or manage their own bookings |
| `CLIENT` | Operate approved theatre businesses, screens, and showtimes |
| `SYSTEM_ADMIN` | Manage platform data and review theatre partners |

A `Client` profile has its own approval lifecycle (`PENDING`, `APPROVED`, or `REJECTED`). A partner account is associated with a user; a client can manage multiple theatres.

The API authenticates bearer JWTs in middleware and checks ownership in services for customer booking/payment operations. Role middleware and client approval middleware are used on protected management routes. Client-side route guards are not a security boundary.

## Key user flows

### Theatre setup and programming

1. A user registers as a theatre partner.
2. The partner profile awaits administrator approval.
3. An approved client creates a theatre and configures screens.
4. Physical seat records are associated with a screen.
5. Movies are assigned to a theatre through `TheaterMovie`.
6. A client creates showtimes. The service derives the end time from movie duration (with a fallback) and generates a `ShowtimeSeat` inventory with per-seat prices.

### Customer booking

1. A customer discovers a movie and selects a showtime.
2. The frontend fetches that show's seat inventory.
3. The customer submits the showtime ID and selected physical seat IDs to `POST /api/v1/bookings/hold`.
4. The backend attempts Redis locks, checks the matching showtime inventory, then uses a PostgreSQL transaction to create a pending booking, lock seat inventory rows, and create booking-seat relations.
5. The frontend requests a payment order for that booking and launches checkout.
6. A verified callback or webhook confirms the booking and changes the inventory to `BOOKED`.
7. Pending bookings can be cancelled or expired, releasing inventory.

### Payment confirmation

The browser callback path validates a Razorpay HMAC signature and verifies that the booking belongs to the authenticated user. The webhook path verifies the signature using the raw request body and handles `payment.captured` events. Both paths resolve the payment record from the Razorpay order ID and run booking confirmation logic.

## Database schema

The Prisma schema at `packages/db/prisma/schema.prisma` is the canonical model definition. Migrations live in `packages/db/prisma/migrations/`.

```mermaid
erDiagram
    USER ||--o| CLIENT : has
    USER ||--o{ BOOKING : makes
    CLIENT ||--o{ THEATER : manages
    THEATER ||--o{ THEATER_MOVIE : offers
    MOVIE ||--o{ THEATER_MOVIE : assigned_to
    THEATER ||--o{ SCREEN : contains
    SCREEN ||--o{ SEAT : has
    SCREEN ||--o{ SHOWTIME : hosts
    MOVIE ||--o{ SHOWTIME : scheduled_for
    SHOWTIME ||--o{ SHOWTIME_SEAT : inventory
    SEAT ||--o{ SHOWTIME_SEAT : appears_as
    SHOWTIME ||--o{ BOOKING : receives
    BOOKING ||--o{ BOOKING_SEAT : contains
    SHOWTIME_SEAT ||--o| BOOKING_SEAT : reserved_by
    BOOKING ||--o| PAYMENT : paid_with
```

### Models

| Model | Purpose and important fields |
| --- | --- |
| `User` | Identity: unique email, password hash, name, optional phone, role. One optional client profile and many bookings. |
| `Client` | Partner business: unique `userId`, business name, approval status, optional approver/time/rejection reason. |
| `Movie` | Catalogue entry: name, description, cast array, director, trailer/poster/backdrop URLs, language, release date/status, optional duration. |
| `Theater` | Venue: location, amenities, active flag, owning `clientId`, screens, and movie assignments. |
| `TheaterMovie` | Many-to-many join assigning movies to theatres; unique `(theaterId, movieId)`. |
| `Screen` | Theatre room: name, type, seat count, theatre relation. Screen name is unique within its theatre. |
| `Seat` | Physical seat template for a screen: row, number, and type. `(screenId, row, number)` is unique. |
| `Showtime` | Scheduled movie on a screen: start/end time and base price. `(screenId, startTime)` is unique. |
| `ShowtimeSeat` | Per-showtime inventory and price for one physical seat. `(showtimeId, seatId)` is unique; status is `AVAILABLE`, `LOCKED`, or `BOOKED`. |
| `Booking` | Customer reservation for one showtime: status, total, expiry time, user, selected seats, and optional payment. |
| `BookingSeat` | Join from a booking to its showtime inventory. `showtimeSeatId` is unique, which provides a durable no-duplicate-seat constraint. |
| `Payment` | One payment record per booking: unique booking and Razorpay order IDs, optional payment ID, status, and amount. |

Enums capture roles, client approval, release status, screen and seat types, inventory status, booking status, and payment status. Models use CUID string IDs and Prisma-managed timestamps unless otherwise indicated.

### Important relationship and constraint choices

- A physical seat is reused across showtimes. Availability belongs to the `(showtimeId, seatId)` inventory row, not to the physical seat alone.
- The `TheaterMovie` and `BookingSeat` models make many-to-many and booking-to-seat relationships explicit.
- Unique constraints protect identity and inventory invariants at the database boundary, even if requests race.
- The schema's unique `(screenId, startTime)` constraint prevents identical starts. The service separately checks time-range overlap; this check is application-level.
- Some relations use cascading deletes. Production deletion/retention policy should be reviewed before operating on real booking data.

## API surface

All routes are mounted under `/api/v1`. The list below is a resource overview; inspect each router for exact methods, payloads, and middleware.

| Router/resource | Mounted path | Examples and responsibility |
| --- | --- | --- |
| Authentication | `/auth` | Registration, login, and identity |
| Movies | `/movies` | Catalogue discovery and movie management |
| Theatres | `/theaters` | Theatre and theatre/movie operations |
| Screens, showtimes, seats | Mixed paths under `/` | Screen configuration, schedules, and seat maps |
| Bookings | `/bookings` | Authenticated hold, own bookings, get, confirm, cancel |
| Clients | `/clients` | Partner profiles and approval operations |
| Payments | `/payments` | Create order for booking and verify payment |
| Webhooks | `/webhooks` | Razorpay receiver at `/razorpay` |

Key booking endpoints include `POST /bookings/hold`, `GET /bookings/me`, `GET /bookings/:id`, `POST /bookings/:id/confirm`, and `POST /bookings/:id/cancel`. Booking routes require authentication; the hold endpoint also has a rate limiter. Payment routes require authentication. The webhook endpoint is provider-authenticated by its HMAC signature rather than a user bearer token.

## Seat reservation and concurrency

The implementation uses more than one coordination boundary because Redis alone is not the durable record of a sale:

1. **Redis pre-check:** Each selected seat gets a key `seat-lock:<showtimeId>:<seatId>` using `SET` with `NX` and a 300-second expiry. This is a fast temporary exclusion.
2. **Inventory state:** The service verifies that the requested showtime-seat rows exist and remain `AVAILABLE`.
3. **Database transaction:** It creates a `PENDING` booking, conditionally changes each inventory row from `AVAILABLE` to `LOCKED`, and adds `BookingSeat` records. A lost conditional update aborts the transaction.
4. **Unique constraint:** `BookingSeat.showtimeSeatId` ensures one booking cannot claim the same showtime-seat row twice, including if application-level checks race.
5. **Expiry/cancellation/confirmation:** Seats become `AVAILABLE` after pending cancellation/expiry, or `BOOKED` after confirmation. Corresponding Redis keys are deleted when the service releases them.

The five-minute Redis TTL and `Booking.expiresAt` support short checkout holds. The API process runs a periodic sweep every minute to find expired pending bookings. This is a simple single-process background task, not a distributed job scheduler.

## Payments and webhooks

1. The authenticated customer requests an order for their pending booking.
2. The backend creates an order with Razorpay and stores/upserts a `Payment` record.
3. Razorpay Checkout returns order/payment/signature values to the browser.
4. The API compares the expected HMAC signature with the supplied signature using a timing-safe comparison, then checks payment ownership and confirmation state.
5. Razorpay can also call `/api/v1/webhooks/razorpay`. The route uses `express.raw()` before the JSON parser so the API can verify the HMAC over the original bytes.
6. The webhook handles `payment.captured` and updates payment and booking state.

Webhook delivery and browser callbacks can be repeated or arrive close together, so handlers should be designed to tolerate duplicate events. The current service has an already-confirmed branch, but distributed payment flows still need careful monitoring and reconciliation.

## Configuration and deployment

`render.yaml` describes a Docker-backed Render API with managed environment values for PostgreSQL, Redis, JWT, and Razorpay. The frontend includes Vercel configuration for SPA routing and API proxying. Review those deployment files before changing hostnames or origins.

| Variable | Used by | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Prisma/PostgreSQL | Database connection string |
| `REDIS_URL` | ioredis | Redis connection string |
| `JWT_SECRET` | Auth utilities | Keep private and rotate deliberately |
| `RAZORPAY_KEY_ID` | Payment order / frontend checkout response | Public key identifier, not the secret |
| `RAZORPAY_KEY_SECRET` | Payment service | Private; never expose to frontend |
| `RAZORPAY_WEBHOOK_SECRET` | Webhook handler | Must match provider configuration |
| `FRONTEND_URL` | CORS/deployment | Allowed frontend origin |
| `PORT` | Backend server | Hosting providers may set this automatically |
| `VITE_API_BASE_URL` | Frontend API client | Build-time frontend URL; never put secrets here |

Consult the root [README](../README.md) for deployment steps and current host configuration.

## Known limitations and next steps

These are useful discussion points and engineering follow-ups, not claims that the current application is unusable:

- **Redis is not the source of truth.** Its locks expire independently and Redis availability is required by the current hold path. Make the database's conditional writes and unique constraints the authoritative correctness boundary; define explicit behavior and monitoring for Redis outages.
- **The expiry sweep is process-local.** Multiple API replicas would each run it. Move expiry to a managed scheduler/queue or claim work atomically in PostgreSQL before scaling out.
- **Booking confirmation/expiry and cancellation deserve stronger atomic transitions.** Use conditional updates or row locks to prevent callbacks, expiry, and cancellation from racing through stale reads; define state-transition invariants in one place.
- **Payment reconciliation is limited.** Add provider event IDs/idempotency records, retry handling, refund workflows, and a reconciliation job for paid orders whose booking state did not update.
- **Cancellation currently does not implement a Razorpay refund.** A confirmed booking can be cancelled in booking state, but payment/refund policy must be explicitly implemented before treating cancellation as a refund.
- **Money uses floating-point `Float` fields.** Prefer integer minor units or a database decimal type, with explicit rounding and currency rules.
- **Showtime overlap validation is application-level.** Concurrent creates can both pass the overlap query. Enforce the invariant transactionally or in PostgreSQL if concurrent schedule editing is expected.
- **Observability and automated test coverage should grow.** Add structured logs, metrics for holds/payments/expiry, integration tests against PostgreSQL/Redis, and tests for races, replayed webhooks, and expiration boundaries.
- **Security hardening is needed before production use.** Review JWT expiry/rotation, input and ownership checks on every management route, rate limits, secrets, payment edge cases, and operational data-retention requirements.

## Related guides

- [Senior engineer interview Q&A](./INTERVIEW_QA.md)
- [Project interview practice workbook](./INTERVIEW_PRACTICE.md)
- [Root README and quick-start](../README.md)
