# Changelog

All notable changes to Grade Gauge are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project uses [Semantic Versioning](https://semver.org/).

While the project is on `0.y.z`, it is under active development and minor
versions may include breaking changes.

## [Unreleased]

### Changed

- `ROADMAP.md` and `TECH_DEBT.md` merged into `docs/roadmap.md`, with the known bugs listed there.
- The five ADRs in `docs/decisions/` merged into one table in `docs/decisions.md`.
- `CLAUDE.md` moved to `AGENTS.md` and checked against the code (auto-save waits 600ms, not 800ms); `CLAUDE.md` now just imports it.

### Added

- `README.md` with a screenshot and macOS setup steps.
- A Grade Gauge favicon in place of the Replit logo left over from the template.

## [0.1.0] — 2026-04-24

First tracked release. Migrated off Replit onto plain Claude Code, cleaned
up Replit-specific plugins and unused dependencies, and set up repo
conventions (changelog, roadmap, tech-debt, ADRs).

### Added

- `CLAUDE.md` describing stack, layout, data model, and run instructions.
- `CHANGELOG.md`, `ROADMAP.md`, `TECH_DEBT.md`, and `docs/decisions/` (ADRs).
- GitHub remote: https://github.com/Jrleitersdorf/grade-gauge.
- Generic `PUBLIC_URL`-based OpenGraph image rewriting in `vite-plugin-meta-images.ts`.

### Changed

- `package.json` name `rest-express` → `grade-gauge`, version → `0.1.0`.
- `script/build.ts` bundling allowlist trimmed to actually-used server deps.

### Removed

- Replit config: `.replit`, `replit.md`, `generated-icon.png`.
- Dev dependencies: `@replit/vite-plugin-cartographer`, `@replit/vite-plugin-dev-banner`, `@replit/vite-plugin-runtime-error-modal`.
- Unused runtime deps: `passport`, `passport-local`, `express-session`, `connect-pg-simple`, `memorystore`, `openai` (plus their `@types/*`).
- Replit domain branches in `vite-plugin-meta-images.ts` and Replit URLs in `client/index.html`.

### Pre-migration history

Shipped on Replit before this changelog started; kept here so nothing is lost.

- Core grade tracker: courses → weighted categories → grades. Accepts `87`, `87%`, `45/50`, and letter grades.
- Target-grade calculator as a **percentage slider** (not letter grade), because many classes curve (see [decisions](docs/decisions.md)).
- Per-category drop-lowest: toggle between auto-drop-N and manual exclusion.
- Visual indicators for dropped grades (amber + TrendingDown for auto, 50% opacity + line-through for manual).
- Drag-and-drop category reordering via `@dnd-kit`, cubic-bezier(0.25, 0.8, 0.25, 1) @ 200ms.
- Dark/light mode via CSS custom properties; mobile + tablet responsive layout.
- Auto-save with 800ms debounce to Postgres; server refresh to reconcile IDs on new items ([decisions](docs/decisions.md)).
- Grade value column stored as `real` (not `integer`) so decimals like `9.5/10` persist.
- `displayValue` stored alongside numeric value so typed `A` stays visible as `A` while calculations use the threshold ([decisions](docs/decisions.md)).
- Per-course `allowLetterGrades` toggle; rejects letter input with red highlight when off.
- Experimental AI screenshot-to-grade import was built then removed ([decisions](docs/decisions.md)).

[Unreleased]: https://github.com/Jrleitersdorf/grade-gauge/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/Jrleitersdorf/grade-gauge/releases/tag/v0.1.0
