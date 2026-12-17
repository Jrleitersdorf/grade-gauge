# ADR 0002 — Target-grade calculator is a percentage slider, not letter-grade

**Status:** Accepted — 2025-12 (pre-migration), ratified 2026-04-24

## Context

The first version of the "what do I need on my final?" feature took a
**letter grade** as input ("what do I need for an A?") and used the
course's A/B/C thresholds to back out a required percentage.

In practice that broke for two reasons:

1. Many classes curve, so "90% = A" or "85% = A" isn't actually fixed.
2. Different courses use different boundaries, so the same letter means
   different things across a user's term.

## Decision

The target-grade control is a **percentage slider** from the user's
current grade up to `100%` (what they'd land on if they got 100% on the
final). The user slides to a target and the app shows the required
score on remaining weight.

Letter-grade thresholds are still stored on the course — they're used
for display/coloring and for translating typed letter grades into
numeric values for math (see [ADR 0003](0003-display-value-alongside-numeric.md)). They are _not_ the
interface to the target calculator.

## Consequences

- The UX is one slider, one number — no need to maintain a per-course
  letter input.
- Correct under curves: the student moves the slider to whatever they
  think the professor will set A at.
- When we extend the target calculator beyond a single remaining final
  (see [the roadmap](../roadmap.md)), the slider metaphor generalizes cleanly —
  it's still "target final grade, given X remaining work."
