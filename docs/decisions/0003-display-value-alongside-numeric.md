# ADR 0003 — Store `displayValue` alongside the numeric grade value

**Status:** Accepted — 2025-12 (pre-migration), ratified 2026-04-24

## Context

A grade input accepts multiple formats:

- Raw percent: `87`, `87%`
- Score out of max: `45/50`, `9.5/10`
- Letter grade: `A`, `B+`

Original schema stored only a numeric value. Two problems followed:

1. If a user typed `A`, the UI converted it to a number (e.g. `93`) and
   displayed `93`. That's wrong — the user wanted to see `A`.
2. The `value` column was `integer`, so `9.5/10` silently rounded and
   didn't round-trip through a page reload.

## Decision

Each grade row stores:

- `value: real` — the numeric percentage used by `grade-math.ts`.
- `max: real` — the out-of denominator when the input was `X/Y`.
- `displayValue: text` — whatever the user typed, preserved verbatim.

When computing averages, use `value`. When rendering the input or
reading a row back after a reload, use `displayValue`. For letter-grade
input, `value` is derived from the course's letter-grade thresholds at
save time; `displayValue` stays as the typed letter.

The per-course `allowLetterGrades` toggle gates whether letter input
is accepted at all; when off, letter input is flagged in red and
rejected.

## Consequences

- What the user types is what they see. No surprising auto-conversion.
- Decimal grades persist correctly.
- The schema has a small redundancy (`value` is sometimes derivable from
  `displayValue` + course thresholds). Worth it for faithful rendering.
- Any change to letter-grade thresholds **does not retroactively update
  stored `value`s** for existing grades — they were fixed at save time.
  That's a tradeoff we accept: grades don't shift under the user's feet
  when they edit thresholds.
