# Architecture

## Layers

`src/app` contains App Router pages and route handlers. Handlers authenticate, parse HTTP input and call services. Pages render data and compose small UI components. Business rules live in `src/server/domain` and `src/server/services`; persistence lives in `src/server/repositories`; Prisma setup lives in `src/server/db.ts`.

## Patterns used

| Pattern | Where it lives | Why it fits | Alternative rejected |
| --- | --- | --- | --- |
| State machine | `src/server/domain/order-state.ts`, called by `order-service.ts` | One explicit transition table prevents handlers or UI from inventing status changes. The repository uses compare-and-set updates so a concurrent transition cannot overwrite a newer state. | Scattered `if` statements in route handlers, which are easy to make inconsistent. |
| Service and repository layers | `src/server/services/*`, `src/server/repositories/order-repository.ts` | Services coordinate authorization-aware use cases and state rules; repositories own Prisma queries and transactions. Routes stay small and UI does not write to the database. | Direct Prisma calls in components or handlers, which couple transport code to business rules and make tests harder to isolate. |
| Strategy | `src/server/providers/provider.ts`, provider implementations and `provider-registry.ts` | Google and Microsoft mocks satisfy one mailbox provisioning interface and can be replaced independently. | A provider `switch` inside the worker, which would grow as integrations are added. |
| Queue and worker | PostgreSQL `Order` rows plus `src/server/worker/run.ts` | The pending status is a durable small queue. `updateMany where status=PENDING` claims each order atomically; the status update and audit event share a transaction. Two workers may see the same candidate, but only one can change it to `PROVISIONING`. | Redis/BullMQ would add another service and deployment step for this small task. A PostgreSQL queue keeps the demo to one stateful dependency. |
| Idempotency key | Unique `(userId, idempotencyKey)` constraint in `prisma/schema.prisma`, checked by `order-service.ts` | A repeated request returns the existing order. The unique constraint handles simultaneous requests that race past the initial lookup. | In-memory key tracking, which is lost on restart and cannot coordinate multiple app instances. |
| Transactional audit log | `transitionIfCurrent` and order creation in `order-repository.ts` | A status write and its audit row commit or roll back together, so the timeline cannot silently miss a successful transition. | Best-effort logging after the update, which can leave an untraceable status change if logging fails. |

## Status flow

```text
PENDING → PROVISIONING → ACTIVE
                       ↘ FAILED → PENDING (admin retry)
```

New order creation writes the initial `PENDING` audit entry. The worker claims orders with a conditional SQL update. The service checks every requested transition against the state machine, and the repository records the transition in the same transaction. A concurrent transition that loses the compare-and-set returns a conflict.

## Worker failure boundary

Provider failures are recorded per mailbox. The worker attempts the remaining mailboxes, then moves the order to `FAILED` if any call failed. A process crash after the claim leaves `PROVISIONING`; this version intentionally has no lease expiry or recovery transition, so the demo does not risk silently provisioning the same order twice.

## Authentication

Seeded users are checked with bcrypt hashes. A short-lived signed JWT is held in an HttpOnly, SameSite=Lax cookie, with `Secure` enabled in production. Route and page helpers enforce roles and customer order ownership. This is a demo login flow, not a full identity system.
