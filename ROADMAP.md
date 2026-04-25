# Roadmap

A lightweight Now / Next / Later plan. Items here are intent, not commitment.
When something ships, move it to [CHANGELOG.md](CHANGELOG.md). When something is decided against,
move it to [§ Deferred / won't do](#deferred--wont-do) with a one-line reason.

## Now — current focus

- Repo setup: conventions, docs, CI baseline ([0.1.0](CHANGELOG.md#010--2026-04-24)).
- Work through the [TECH_DEBT.md](TECH_DEBT.md) shortlist before adding features.

## Next — on deck

- **What-if calculator, anywhere in the term.** Today target-grade math assumes a single remaining final. Extend it so the user can ask "given these remaining assignments at these weights, what do I need on each?" — keep the percentage-slider UX ([ADR 0002](docs/decisions/0002-target-grade-percentage-slider.md)).
- **GPA / term summary view.** Aggregate across courses, weighted by credits.
- **CSV export** per course and for the term summary — plain download, no server cost.
- **Keyboard-first entry.** Tab/Enter through new grade rows without touching the mouse; partial support exists (auto-focus on add), make it comprehensive.

## Later — ideas not yet prioritized

- **Screenshot → grades import, revisited.** Removed in [ADR 0005](docs/decisions/0005-remove-ai-screenshot-import.md) to drop the API-key dependency. Worth revisiting once there's a clear UX for user-provided keys or a local OCR option.
- **Shareable read-only course links** (hashed ID, no auth, no write).
- **Multiple grading scales per course** — e.g. separate lab/lecture grades that combine.
- **Syllabus import** — paste a grading breakdown, get categories pre-filled.
- **Offline / PWA** — service worker + local persistence so the app works on a flaky connection during class.
- **Historical snapshots.** Capture a grade state at a point in time so the student can see how their grade has moved week over week.
- **Per-grade comments/notes** (e.g. "curved +5", "dropped this one manually because sick").
- **Multi-user / auth.** Currently single-user by design (see [ADR 0001](docs/decisions/0001-migrate-off-replit.md)). Would require non-trivial rework of the data model.

## Deferred / won't do

- **NYU-specific features** — explicitly generalized early on; the app works for any grading scheme with weights.
- **Fixed letter-grade target calculator** — replaced by a percentage slider since class curves make fixed A/B/C thresholds unreliable ([ADR 0002](docs/decisions/0002-target-grade-percentage-slider.md)).
- **AI screenshot import (for now)** — removed to drop the OpenAI API-key dependency ([ADR 0005](docs/decisions/0005-remove-ai-screenshot-import.md)).
- **Auto-conversion of letter grades to numbers in the UI** — the number is stored internally for math, but the UI preserves whatever the user typed ([ADR 0003](docs/decisions/0003-display-value-alongside-numeric.md)).
