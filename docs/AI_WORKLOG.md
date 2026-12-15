# AI worklog

## Tool constraint and actual usage

The task brief specified Claude Code as the only AI coding tool. The initial planning call to `claude` failed with `OAuth session expired and could not be refreshed`. After that, the user explicitly asked Codex to finish the task, so Codex produced the implementation. This is an honest record, but it does **not** satisfy the original Claude-only constraint. No Claude-generated code or Claude review is claimed here.

## Key prompts and steering

1. User supplied the full Mailbox Order Manager task, including stack, status flow, worker guarantees, screens, tests and submission criteria.
2. The planning prompt sent to the Claude CLI asked it to inspect the environment and propose a prioritized architecture and commit plan before editing. It returned only the OAuth authentication failure.
3. User steering after the auth block: “just make this for me please. finish the task for me”. That authorized proceeding with Codex while documenting the tool deviation.

There were no Claude coding prompts because Claude Code never authenticated. The requested 3–5 Claude prompt record is therefore unavailable; this section records only real interaction.

## Review findings and corrections

- The create-next-app template enabled Next.js 16 cache components. The first production build showed authenticated pages and API handlers were being prerendered even though they read cookies and live data. I checked the installed Next.js documentation and disabled that template option; the production build then passed.
- The first dependency selection had high and critical npm advisories in Prisma 6 and Vitest 3. I moved to Prisma 7 with its PostgreSQL adapter and updated Vitest to 5.1.2. Prisma's Effect dependency still triggered one advisory, so I pinned the compatible patched `effect@3.22.1` through npm overrides; `npm audit` then reported zero vulnerabilities.
- The Docker CLI is present, but the Docker engine pipe is missing and `psql` is not installed. PostgreSQL integration tests and actual migrations could not be run in this environment. The checked-in integration test is ready for a running Compose database.

These were findings during this Codex implementation. They are **not** represented as Claude Code mistakes. Claude produced no answer to be reviewed, so the task's requirement to describe two Claude mistakes cannot be truthfully fulfilled.

## What I changed during review

- Kept status transitions in the domain/service layer and made the database update plus audit insert atomic.
- Used a unique idempotency constraint and handled concurrent duplicate inserts by loading the winner's order.
- Used an atomic `PENDING` compare-and-set for worker claims; reset mailbox results and timestamps inside the admin retry transaction.
- Changed the scaffold's authenticated route rendering after the first build exposed the Next.js 16 prerender conflict.
- Added an explicit Prisma PostgreSQL driver adapter after moving to Prisma 7.
- Did not create or attach a demo video, and did not push to GitHub because there is no remote or sharing destination configured.

## Time by phase

Approximate elapsed working time for this Codex session (not the task's 3–4 hour budget):

| Phase | Time |
| --- | ---: |
| Read brief, check CLI/runtime, attempt Claude planning | 3 min |
| Scaffold, dependencies and initial commits | 5 min |
| Schema, services, API, provider strategies and worker | 11 min |
| Customer and admin UI | 8 min |
| Tests, build fixes, dependency audit and documentation | 13 min |
| **Total** | **40 min** |

Phase values are rounded from terminal activity and sum to the approximate session total. The Claude CLI authentication block occurred before implementation.
