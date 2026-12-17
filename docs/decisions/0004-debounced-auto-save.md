# ADR 0004 — Debounced auto-save, no explicit Save button

**Status:** Accepted — 2025-12 (pre-migration), ratified 2026-04-24

## Context

Early versions kept everything in local React state and never
persisted. A page reload threw the user's work away. The alternatives
considered:

1. Explicit **Save** button.
2. Save on every keystroke.
3. Debounced auto-save.

(1) breaks the "just type and move on" feel the app is going for — the
user is mid-study, not filling out a form.

(2) hammers the DB and creates a write for every intermediate state,
including obviously-wrong ones ("9" before "95").

## Decision

Auto-save with an **800ms debounce**. The client holds the source of
truth for UI responsiveness; after 800ms of quiet, the diff is posted to
`/api/*`. On the server's reply, the client refreshes from the server
so that newly-created items get their real IDs (rather than temporary
client-side ones).

## Consequences

- Users never lose work to a forgotten save click.
- Typing feels instant — UI state leads, persistence catches up.
- **Trade-off:** the refresh-to-reconcile-IDs step introduces a race
  window. An edit that lands during the refresh can be overwritten by
  the stale server snapshot. Logged in [the roadmap](../roadmap.md); the fix is a
  monotonic version/stamp per row and a merge-on-refresh, but it has
  not bitten users hard enough yet to justify the complexity.
- Offline behaviour is undefined — edits accumulate in local state and
  will either flush when the network returns or be lost on reload. Out
  of scope until we build PWA/offline (see [the roadmap](../roadmap.md)).
