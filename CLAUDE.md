# Grade Gauge

Current version: **0.1.0** — see [CHANGELOG.md](CHANGELOG.md).

Related docs:

- [CHANGELOG.md](CHANGELOG.md) — versioned history (Keep a Changelog + SemVer).
- [ROADMAP.md](ROADMAP.md) — Now / Next / Later + deferred ideas.
- [TECH_DEBT.md](TECH_DEBT.md) — known debt, severity-tagged.
- [docs/decisions/](docs/decisions/README.md) — lightweight ADRs (one decision per file).

---

Student-focused grade tracking web app. Track academic performance across multiple courses with weighted categories, drop-lowest logic, custom letter-grade scales, and target-grade calculations. Single user, no auth.

## Tech stack

- **Frontend**: React 19 + TypeScript, Vite, Wouter (routing), Tailwind + shadcn/ui, Radix, @dnd-kit, React Query, Zod
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL via Drizzle ORM
- **Shared**: Zod schemas in `shared/`

## Layout

```
client/     React SPA (Vite builds to dist/public)
server/     Express app (esbuild bundles to dist/index.cjs)
  index.ts     entry + middleware
  routes.ts    /api REST routes
  storage.ts   Postgres access layer
  db.ts        Drizzle connection
  vite.ts      dev server middleware
  static.ts    prod static serving
shared/     Zod schemas + types (courses, categories, grades)
script/     build.ts (esbuild server + vite client)
```

## Data model

Three tables, cascading deletes:

| Table        | Key columns                                                           |
| ------------ | --------------------------------------------------------------------- |
| `courses`    | id, name, gradeScale (jsonb: `[{grade, min}]`), allowLetterGrades     |
| `categories` | id, courseId, name, weight, dropCount, useManualExclusion, orderIndex |
| `grades`     | id, categoryId, value, max, displayValue, excluded, orderIndex        |

## Data flow

Client holds local state for responsive UI → debounced auto-save (800ms) → `/api` → refresh from server to sync IDs on new items.

## API

```
GET    /api/courses            list
GET    /api/courses/:id        course + categories + grades
POST   /api/courses            create
PATCH  /api/courses/:id        update (name, gradeScale, allowLetterGrades)
DELETE /api/courses/:id

POST   /api/categories
PATCH  /api/categories/:id
DELETE /api/categories/:id

POST   /api/grades
PATCH  /api/grades/:id
DELETE /api/grades/:id
```

## Scripts

```
npm run dev           Express + Vite middleware (dev)
npm run dev:client    Vite only, port 5000
npm run build         Build client (Vite) + server (esbuild → dist/index.cjs)
npm run start         Node dist/index.cjs (prod)
npm run check         format check, lint, tsc and tests (run before you push)
npm run typecheck     tsc
npm test              Vitest
npm run db:push       Drizzle schema sync (needs DATABASE_URL)
```

## Running locally

1. `npm install`
2. Set `DATABASE_URL` to a Postgres connection string
3. `npm run db:push` to sync schema
4. `npm run dev`

Optional: set `PUBLIC_URL=https://your-domain` to have `vite-plugin-meta-images` rewrite og:image / twitter:image tags at build time (requires `client/public/opengraph.{png,jpg,jpeg}`).

## Grade calculation

Pure math in `client/src/lib/grade-math.ts`:

- Weighted category averages with normalization
- Drop lowest N grades (auto) or manual exclusion (per category toggle)
- Target grade calculator — required future scores for a desired letter grade

## UI notes

- Auto-dropped grades: amber background + TrendingDown icon
- Manually excluded: 50% opacity + line-through + EyeOff toggle
- Categories drag-reorderable via @dnd-kit, cubic-bezier(0.25, 0.8, 0.25, 1), 200ms
- Dark mode via CSS custom properties
