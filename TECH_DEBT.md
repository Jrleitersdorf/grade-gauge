# Tech Debt

Known issues, rough edges, and "good enough for now" shortcuts. Each item
should say what the problem is, *why* it matters (or why it's low-priority),
and a rough fix direction. Tick items off or move them to [CHANGELOG.md](CHANGELOG.md) when
addressed.

Severity: **🔴 high** (blocks reliability/correctness) · **🟡 medium** (fix opportunistically) · **🟢 low** (nice-to-have)

## Correctness & data

- 🔴 **No automated test suite.** Grade math (weighted averages, drop-lowest, target calculation) is the whole product — it should have unit tests in `client/src/lib/grade-math.ts`. Manual testing via Replit preview got us here but doesn't scale. Add Vitest + a small suite covering the happy path and the historically buggy cases (decimals, letter grades, empty fields, drop-lowest with N ≥ grades.length).
- 🔴 **Debounced auto-save can drop writes on rapid edits.** The 800ms debounce ([ADR 0004](docs/decisions/0004-debounced-auto-save.md)) + server-refresh-to-sync-IDs flow can race: a second edit arriving during the refresh can be overwritten by the stale server snapshot. Needs a monotonic version/stamp, optimistic merge, or a single-flight save queue.
- 🟡 **Empty-string vs 0 grade handling.** Fixed once already — keep an eye on it. Empty grades should not affect the average; `0` should. Guard in `grade-math.ts` and in the input component.
- 🟡 **No server-side validation errors surfaced to the UI.** If a PATCH fails (e.g. Zod rejects a payload), the UI silently keeps its local state and drifts. Need to bubble API errors into a toast + revert local state.

## Architecture

- 🟡 **`script/build.ts` allowlist is a hand-maintained list of server-side deps.** It silently filters out anything it doesn't recognize, which means adding a new runtime server dep without updating the allowlist will produce a broken build. Either generate from `package.json` by marking server-only deps, or inline the whole server into the bundle.
- 🟡 **Shared Zod schemas live in `shared/` but client and server import them through separate paths.** Low risk today, but any schema drift is silent. Keep shared types *only* in `shared/` — don't redefine in `client` or `server`.
- 🟢 **`recharts` is installed but not used.** Leftover from an earlier UI direction. Either delete or actually ship a grade-trend chart.
- 🟢 **`/not-found` route** exists with no real entry point. Either remove or add a clear 404 for unknown paths.

## UX

- 🟡 **Drag-reorder animation sync.** Categories and their child grades occasionally move out of step on delete or reorder — fixed multiple times, but the whole layered-motion setup is brittle. Consider a single Framer Motion `LayoutGroup` at the course level.
- 🟢 **OpenGraph image is build-time only.** `vite-plugin-meta-images.ts` reads `PUBLIC_URL` at build. Good enough, but a dynamic server-rendered `<meta>` would let share previews work across environments without a rebuild.
- 🟢 **Favicon / icon assets.** `generated-icon.png` was a Replit placeholder and was removed. Replace with a proper Grade Gauge icon set.

## DevX

- 🟡 **No CI.** A GitHub Action that runs `npm run check` (tsc) and (once tests exist) `vitest` on every PR would catch regressions before merge.
- 🟢 **No linter / formatter.** Adopt Prettier + a minimal ESLint config; lint in CI.
- 🟢 **No `.env.example`.** Running the app requires `DATABASE_URL` (and optionally `PUBLIC_URL`); new contributors have to read source to find that out.

## Security / Ops

- 🟢 **Single-user by design.** There is no auth layer. If this ever grows into multi-user territory, it's a ground-up change — flag it now so it doesn't get bolted on.
- 🟢 **No rate limiting on `/api`.** Fine while single-user; add before any public multi-user deployment.
