# Architecture Decision Records

Lightweight ADRs in the [Thoughtworks LADR](https://www.thoughtworks.com/en-us/radar/techniques/lightweight-architecture-decision-records)
style. One decision per file, numbered monotonically. Never renumber, never
delete — when a decision is reversed, add a new ADR that supersedes it.

Each ADR has:

- **Status** — Proposed · Accepted · Superseded by #N · Deprecated
- **Context** — what forces were at play
- **Decision** — what we chose
- **Consequences** — what this means going forward

Keep each record to one or two screens. If it needs more, the decision
probably isn't one decision.

## Index

| #    | Title                                                                                                      | Status   |
| ---- | ---------------------------------------------------------------------------------------------------------- | -------- |
| 0001 | [Migrate off Replit onto plain Claude Code](0001-migrate-off-replit.md)                                    | Accepted |
| 0002 | [Target-grade calculator is a percentage slider, not letter-grade](0002-target-grade-percentage-slider.md) | Accepted |
| 0003 | [Store `displayValue` alongside the numeric grade value](0003-display-value-alongside-numeric.md)          | Accepted |
| 0004 | [Debounced auto-save instead of an explicit Save button](0004-debounced-auto-save.md)                      | Accepted |
| 0005 | [Remove the AI screenshot-to-grades import](0005-remove-ai-screenshot-import.md)                           | Accepted |
