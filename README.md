# Warmbox — Mailbox Order Manager

**Demo video:** not recorded yet. Use the [2–3 minute demo runbook](docs/demo-script.md) to record it.

Internal mailbox ordering tool built with Next.js App Router, strict TypeScript, PostgreSQL and Prisma. Customer accounts can create and track their own orders; admins can review all orders, inspect the audit trail and retry failed provisioning.

## Requirements

- Node.js 22.12 or later
- Docker Desktop / Docker Engine with Compose
- npm

## Run from a clean clone

1. Copy the environment template and set a private session secret of at least 32 characters.

   ```powershell
   Copy-Item .env.example .env
   ```

   macOS/Linux: `cp .env.example .env`.

2. Start PostgreSQL and install packages.

   ```sh
   docker compose up -d postgres
   npm ci
   ```

3. Generate Prisma Client, apply the checked-in migration, and seed demo accounts.

   ```sh
   npm run db:generate
   npm run db:deploy
   npm run db:seed
   ```

4. Start the web app in one terminal.

   ```sh
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

5. Start the worker in a second terminal when you want queued orders processed.

   ```sh
   npm run worker
   ```

The worker drains the currently pending queue and exits. Run it again after an admin retry or new customer order. Each provider call waits 1.5 seconds and has a 20% random failure chance.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Customer | `customer@warmbox.test` | `Customer123!` |
| Admin | `admin@warmbox.test` | `Admin123!` |

These are local demo credentials only. Do not use them in a deployed environment.

## Tests and checks

```sh
npm test                 # state machine unit tests
npm run test:integration # PostgreSQL order creation/idempotency test
npm run lint
npx tsc --noEmit
npm run build
```

The integration test uses the configured PostgreSQL database and removes its test user and orders when it finishes. Docker must be running first.

## Design notes

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the patterns and trade-offs, and [docs/AI_WORKLOG.md](docs/AI_WORKLOG.md) for the actual tool history and time spent.

## Known limitations

- Google and Microsoft are mock providers. No real mailbox is created.
- Failure probability is per mailbox call. Large orders are more likely to contain at least one failed mailbox; all mailboxes are attempted before the order is marked `FAILED`.
- A worker crash after claiming an order can leave it in `PROVISIONING`. There is no lease timeout or automated recovery job yet.
- Mailboxes are processed sequentially. A 50-mailbox order can take about 75 seconds.
- Sessions are signed 12-hour cookies. There is no password reset, rate limiting, invitation flow or user administration screen.
- The demo video and GitHub sharing are still outstanding. The video runbook is in [docs/demo-script.md](docs/demo-script.md); this workspace has no remote repository configured.
- The local Docker engine was not running during implementation, so the PostgreSQL migration and integration test could not be exercised here. Unit tests, lint, TypeScript and production build passed.
