# ReserveIt: Project Interview Practice Workbook

This workbook helps you explain the project clearly and defend its design under follow-up questions. Practice in your own words and be honest about which features you personally implemented.

## Before the interview

Be able to open and explain these files without relying on notes:

- `apps/backend/services/booking.service.ts` — the reservation lifecycle and seat coordination
- `apps/backend/services/payment.service.ts` — order creation and confirmation
- `apps/backend/webhooks/razorpay.webhook.ts` — raw-body signature verification
- `packages/db/prisma/schema.prisma` — persistent model and constraints
- `apps/backend/index.ts` — middleware, route mounting, expiry sweep, startup
- `apps/frontend/src/pages/SeatPickerPage.tsx` and `BookingConfirmationPage.tsx` — customer checkout UI

If you are asked about implementation details, describe what the code does today and then separately explain how you would improve it.

## 30-second pitch

Practice until you can say something like:

> ReserveIt is a full-stack cinema booking application. Customers browse movies and showtimes, select seats, hold them during checkout, and pay through Razorpay. The key engineering challenge is preventing two customers from booking the same seat. I use Redis for short-lived locks, while PostgreSQL transactions, conditional inventory updates, and unique constraints protect durable state. The API is a TypeScript modular monolith with a React frontend. I chose that architecture to keep booking behavior understandable and transactional without introducing unnecessary microservice complexity.

Replace "I use" with the accurate description of your contribution. Do not claim ownership of features you did not build.

## Two-minute architecture explanation

Use this sequence:

1. **Client:** React pages use typed API modules to call the backend.
2. **Request boundary:** Express routes apply authentication, authorization, rate limits, and input validation where configured.
3. **Business logic:** Controllers map requests to services; services own booking, theatre, showtime, and payment rules.
4. **Persistence:** Prisma models PostgreSQL entities and enforces relational and uniqueness constraints.
5. **Coordination:** Redis keys provide expiring per-showtime-seat locks during checkout.
6. **External payment:** Razorpay creates payment orders; the backend verifies checkout signatures and receives signed webhooks.
7. **Recovery:** A periodic job expires abandoned pending holds and releases inventory.
8. **Trade-off:** This is a modular monolith; expiry, payment reconciliation, and race-safe state transitions need hardening before multiple replicas and real production traffic.

## Whiteboard exercise: a seat reservation

Draw this flow from memory:

```text
Customer selects seats
        |
        v
POST /api/v1/bookings/hold
        |
        +--> validate request and authenticate user
        +--> acquire per-seat Redis SET NX EX locks
        +--> read ShowtimeSeat inventory; reject missing/unavailable seats
        +--> PostgreSQL transaction:
        |       create PENDING booking with expiresAt
        |       conditional AVAILABLE -> LOCKED updates
        |       create BookingSeat relations
        +--> on race/error: rollback and release acquired Redis keys
        |
        v
Create Razorpay order for pending booking
        |
        +--> checkout signature callback --> verify HMAC + user ownership
        +--> payment.captured webhook -----> verify raw-body HMAC
        |
        v
Confirm booking; mark seats BOOKED; mark payment PAID
        |
        +--> cancellation / expiry: release seats and Redis keys
```

Explain that each Redis `SET NX EX` is atomic for one key, not for the entire seat group. PostgreSQL remains the durable correctness boundary.

## Five-minute self-mock

Answer aloud without reading. Aim for 45–90 seconds per prompt.

### Warm-up

1. What user problem does ReserveIt solve?
2. Which parts of the stack did you choose and why?
3. What did you personally implement?
4. What is the main invariant the booking system must preserve?

### Deep dive

5. Walk through a seat hold from HTTP request to database commit.
6. What happens if two customers request the same seat at the same time?
7. Why are both `Seat` and `ShowtimeSeat` tables needed?
8. What does `BookingSeat.showtimeSeatId` being unique protect?
9. Why does the webhook need the raw body?
10. What if the webhook is delivered twice or the callback races with it?
11. What happens after a customer abandons checkout?
12. What happens if Redis is down during a hold?

### Trade-offs and critique

13. Why did you choose a modular monolith rather than microservices?
14. What is the weakest part of the current concurrency design?
15. Can two concurrent showtime creates overlap on one screen?
16. Does cancellation refund a captured payment?
17. How would you scale expiry processing to several API replicas?
18. What would you do first before opening the system to substantial production traffic?

### Wrap-up

19. What did you learn from building this project?
20. What would you redesign if you started again?

After each answer, check: Did I describe the current implementation? Did I name the invariant? Did I mention failure handling? Did I separate today's behavior from my proposed improvement?

## Answer frameworks

### For a system-design question: "Why this design?"

Use **requirement → choice → guarantee → trade-off**:

- Requirement: prevent duplicate sales while a customer pays.
- Choice: short TTL locks in Redis plus transactional inventory state in PostgreSQL.
- Guarantee: conditional state updates and unique constraints protect the durable invariant.
- Trade-off: two coordination systems add operational complexity; Redis is not atomic across the whole seat group, and recovery behavior needs monitoring.

### For a failure question: "What if X fails?"

Use **failure point → persisted state → user impact → recovery → improvement**. For example, if payment capture succeeds but the API fails, explain webhook retry, current processing, missing durable reconciliation, and how an idempotent event inbox/reconciliation job would close the gap.

### For a limitation question

Do not defend every decision. State the limitation, its impact, and a prioritized fix:

> The expiry task runs in each API process, so multiple replicas could do duplicate work. Before horizontal scaling, I would move it to a scheduler or queue and atomically claim expired bookings in the database. I would test that expiry cannot race payment confirmation.

### For a behavioral question

Use **context → responsibility → action → measurable result → learning**. Be specific about your own role. Do not invent traffic volumes, latency improvements, or team ownership.

## Senior-level follow-up prompts

Use these to go deeper after the basic mock:

- How would you make booking state transitions atomic under payment, cancellation, and expiry races?
- Would a PostgreSQL-only conditional update be enough? Under what load would Redis be justified?
- How would you atomically reserve multiple seats or compensate for partial Redis acquisition?
- What consistency model should the seat map use? How stale can availability be before a hold attempt?
- How would you design payment event deduplication and reconciliation?
- How would you represent money and currency safely?
- How would you enforce non-overlapping showtimes under concurrent writes?
- What indexes would you add after inspecting real query plans?
- How would you deploy database migrations without downtime?
- How would you handle Redis failover and connection exhaustion?
- Which metrics and alerts would tell you bookings are being lost or seats are stuck?
- How would you design refund and cancellation rules so seat release and money movement remain consistent?

For each follow-up, explain the invariant first. Then state the simplest viable approach, failure modes, and why the added complexity is justified.

## Practice scorecard

Score each area from 1 to 5 after a mock interview:

| Area | 1 | 3 | 5 |
| --- | --- | --- | --- |
| Clarity | Hard to follow | Understandable with prompts | Concise, structured, and easy to follow |
| Accuracy | Mixes assumptions with facts | Mostly accurate | Distinguishes implementation from proposals |
| Technical depth | Names technologies only | Explains core flow | Explains invariants, races, and failure recovery |
| Trade-offs | Claims there are none | Names a drawback | Quantifies impact and prioritizes a pragmatic fix |
| Ownership | Vague "we built" answers | Some specifics | Clearly states personal contribution and learning |

Pick the lowest-scoring area and repeat the mock. A strong answer does not need to claim the system is perfect; it shows that you understand its boundaries and can improve it safely.

## Final checklist

- Explain the customer journey and booking lifecycle without opening the code.
- Name PostgreSQL as the durable source of booking state and Redis as temporary coordination.
- Explain the unique constraint and why application checks alone are insufficient.
- Explain webhook raw-body signature verification.
- Acknowledge the process-local expiry task, payment/refund gaps, floating-point money, and concurrent schedule-overlap risk.
- Describe realistic tests for concurrent holds, expiry, and replayed payment events.
- Keep personal contribution and project impact factual.

For detailed model descriptions and implementation-specific Q&A, see the [project architecture guide](./README.md) and [senior engineer interview Q&A](./INTERVIEW_QA.md).
