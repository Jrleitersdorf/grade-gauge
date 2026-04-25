# ADR 0001 — Migrate off Replit onto plain Claude Code

**Status:** Accepted — 2026-04-24

## Context

Grade Gauge was built inside Replit over several months. That left the
repo entangled with Replit-specific infrastructure: `@replit/*` Vite
plugins, a `.replit` config file, a `replit.md` overview, Replit-specific
env vars (`REPL_ID`, `REPLIT_DEV_DOMAIN`, `REPLIT_INTERNAL_APP_DOMAIN`)
in `vite-plugin-meta-images.ts`, and a `passport` / `express-session` /
`openai` stack that had been imported for features that were later
removed.

Moving to plain Claude Code + a standard Node/Vite/Express toolchain
makes the project portable (any host), testable locally without Replit,
and simpler to reason about.

## Decision

1. Remove `.replit`, `replit.md`, the Replit-generated icon, and all
   `@replit/*` plugins.
2. Rewrite `vite-plugin-meta-images.ts` to read a generic `PUBLIC_URL`
   env var instead of Replit domain env vars.
3. Strip unused runtime deps that never wired up: `passport`,
   `passport-local`, `express-session`, `connect-pg-simple`,
   `memorystore`, `openai`, and their `@types/*`.
4. Keep single-user, no-auth posture. The `passport` / `express-session`
   deps were never actually installed into the Express app, so removing
   them is a cleanup, not a behaviour change.
5. Set up a new GitHub repo at `Jrleitersdorf/grade-gauge` (private) and
   push from the migration branch.

## Consequences

- Project now runs with the standard flow: `npm install`, set
  `DATABASE_URL`, `npm run dev`.
- Lost: Replit's runtime error modal and cartographer dev niceties —
  Vite's own error overlay is sufficient.
- Any future auth layer has to be designed deliberately, not grandfathered
  in from leftover `passport` scaffolding.
- Replaceable OpenGraph image rendering (via `PUBLIC_URL`) now works on
  any host, not only Replit deployments.
