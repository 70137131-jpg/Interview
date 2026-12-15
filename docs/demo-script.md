# Demo recording runbook (2–3 minutes)

The recording is not included in this workspace yet. Use this sequence once Docker is running, migrations and seed are applied, and both the app and worker are available.

1. **0:00–0:20 — Customer view.** Sign in as `customer@warmbox.test`. Open **New order**, create a one-mailbox Google order, and show it appears as `PENDING`.
2. **0:20–0:50 — Provisioning.** Create several one-mailbox orders before running the worker. In a terminal, run `npm run worker`; return to the customer list and show at least one `ACTIVE` and one `FAILED` result. If the random outcomes do not include both, create a few more one-mailbox orders and rerun.
3. **0:50–1:20 — Detail and audit.** Open an order and show the per-mailbox result and the `PENDING → PROVISIONING → ACTIVE/FAILED` timeline.
4. **1:20–1:50 — Admin retry.** Sign out, sign in as `admin@warmbox.test`, filter to failed orders, open the failure and use **Retry**. Show the order returning to `PENDING` and the admin retry audit row.
5. **1:50–2:30 — Retry and tests.** Run `npm run worker` again, refresh the order, then show `npm test` passing. Mention that provider calls are mocks with randomized failures.

Keep passwords out of any recording that will be shared publicly, or change the seeded demo credentials first.
