# ADR 0005 — Remove the AI screenshot-to-grades import

**Status:** Accepted — 2026-01 (pre-migration), ratified 2026-04-24

## Context

An experimental feature let the user upload a screenshot of their
grades (e.g. from a Brightspace page) and used an LLM to parse the
numbers out, then present them for manual assignment into categories.
It worked, but it pulled `openai` into the stack and required an API
key — either hard-coded (unacceptable) or user-supplied (no good UX
built for it yet).

## Decision

Remove the feature and the `openai` dependency. Keep the idea parked
in [the roadmap](../roadmap.md) as something to revisit if and when there's a
clear UX for user-provided keys — or once local/on-device OCR is a
real option.

## Consequences

- Bundle shrinks; no API-key management concerns.
- Re-introducing the feature means re-adding `openai` (or a
  replacement), plus new UI for key entry / consent.
- Users who want bulk entry have to type grades in. Categories + the
  auto-focus-on-new-grade flow make this tolerable for now.
