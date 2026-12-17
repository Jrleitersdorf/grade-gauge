# AGENTS.md

Grade Gauge is a single-user grade tracker: React client, Express API, Postgres. It works; the [roadmap](docs/roadmap.md) lists known bugs and what is next, and [decisions](docs/decisions.md) says why things are the way they are.

## Commands

```
npm ci
npm run check         format check, lint, typecheck, tests. Run before you say you're done.
npm run dev           Express with Vite middleware on PORT (default 5000). Needs DATABASE_URL.
npm run dev:client    Vite only on port 5000, no API
npm run build         client to dist/public, server to dist/index.cjs
npm run start         run the build
npm run db:push       sync the Drizzle schema to DATABASE_URL
npm run format        Prettier, write
```

On macOS port 5000 is taken by AirPlay Receiver, so set `PORT`. Postgres can be Homebrew `postgresql@17`; start it with `LC_ALL=en_US.UTF-8` or it refuses to start. `PUBLIC_URL` is optional: at build time it makes the og:image tags absolute.

## Layout

```
client/src/pages/GradeCalculator.tsx   page state, loading, all API calls, auto-save
client/src/components/calculator/      course card, category row, grade input, scale settings, target slider
client/src/components/ui/              shadcn components, only the ones in use
client/src/lib/grade-math.ts           pure grade maths, tested in grade-math.test.ts
server/routes.ts                       /api routes
server/storage.ts                      Postgres access through Drizzle
shared/schema.ts                       Drizzle tables and Zod insert schemas, shared by both sides
script/build.ts                        Vite build, then esbuild bundles the server
```

Aliases: `@/` is `client/src/`, `@shared/` is `shared/`.

## How it works

- Three tables: `courses` to `categories` to `grades`, cascading deletes. `courses.gradeScale` is jsonb `[{grade, min}]`.
- The client keeps every course in React state. Adds and deletes call the API at once, so new rows get their server id. Value edits are batched and PATCHed 600ms after the last change (`debouncedSave`), one PATCH per course, category and grade.
- A grade stores `value` (number for maths), `max` (for `45/50`) and `displayValue` (exactly what the user typed). Render `displayValue`; compute with `value`. Letters become numbers using the course scale at save time.
- `null` value means not entered yet and must not count. `0` counts.
- All maths lives in `grade-math.ts` as pure functions. Keep it that way; components only call it.

## API

```
GET    /api/courses            list
GET    /api/courses/:id        course with categories and grades
POST   /api/courses
PATCH  /api/courses/:id
DELETE /api/courses/:id
POST, PATCH /:id, DELETE /:id  for /api/categories and /api/grades
```

## Conventions

- TypeScript strict. Prettier and ESLint with default configs; the pre-commit hook runs them on staged files.
- Tests are Vitest, beside the code as `*.test.ts`. Change grade maths only with a test.
- Don't pin known bugs in tests. The ones in the roadmap change user-visible numbers and wait for a decision.
- A new server runtime dependency must be added to the allowlist in `script/build.ts`, or `dist/` will need `node_modules`.
- Single user, no auth, on purpose. Don't add accounts.
