# Claude Code instructions

## Project shape

- App Router files in `src/app` define the UI and HTTP boundary only.
- Put business rules in `src/server/domain` and `src/server/services`.
- Keep Prisma reads/writes in `src/server/repositories`; database client setup is `src/server/db.ts`.
- Keep provider implementations behind `MailboxProvider` and select them through `provider-registry.ts`.
- The worker is `src/server/worker/run.ts`. Claim orders with the repository's atomic `PENDING` compare-and-set; do not replace it with a read-then-write check.

## Rules for changes

- Keep TypeScript strict and validate untrusted input with Zod.
- Status changes must pass the state machine and write their audit event in the same database transaction.
- Preserve per-customer idempotency using the database unique key, including the concurrent insert case.
- Do not expose one customer's order to another customer.
- Add focused tests for domain rules and database behavior. Run `npm test`, `npm run test:integration`, `npm run lint`, `npx tsc --noEmit` and `npm run build` when the database is available.
- Make small commits with one topic per commit.

## Commands

- `npm run db:generate`
- `npm run db:migrate -- --name <description>`
- `npm run db:seed`
- `npm run worker`
- `npm run dev`
