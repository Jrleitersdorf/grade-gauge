# Grade Gauge

A grade tracker for one student's term. You set up each course as weighted categories, type scores the way they show up on the syllabus or the gradebook (`87`, `81%`, `45/50`, `B+`), and it keeps a running weighted average, drops the lowest grades if the class does, and tells you what you need on the rest to hit a target.

![A course with four weighted categories, one dropped homework grade, and an 88.8% B+ average](docs/screenshot.png)

## Run it

You need Node 22 and Postgres. On macOS with Homebrew:

```bash
brew install node@22 postgresql@17
export PATH="$(brew --prefix node@22)/bin:$PATH"   # node@22 is keg-only
brew services start postgresql@17
createdb grade_gauge

npm ci
export DATABASE_URL=postgres://localhost/grade_gauge
npm run db:push     # create the tables
PORT=5050 npm run dev
```

Then open http://localhost:5050. Set `PORT` because the default, 5000, is taken by AirPlay Receiver on macOS. For a production build, `npm run build` and then `npm run start` with the same two variables.

`npm run check` runs the formatter check, the linter, the type checker and the tests. CI runs the same command on every PR.

## What it does

- Courses, each with categories that carry a weight. The course card shows the weighted average and the letter it maps to; the header shows the average across courses.
- Scores in any common format. What you typed stays on screen, and the number behind it is what goes into the maths.
- Drop the lowest N grades in a category, or pick which ones to leave out by hand.
- A custom letter scale per course, and a switch to reject letter input for classes that only use numbers.
- "What do I need?": drag a slider to the percentage you're aiming for and it shows the score you need on the remaining weight. It is a percentage, not a letter, because curves move the letter lines.
- Drag to reorder categories. Light or dark theme, following your system setting.

Everything saves on its own. Adds and deletes go to the server right away; edits are sent 600ms after you stop typing.

## How it works

The client is React 19 with Vite and Tailwind. It keeps all courses in state and does every calculation in the browser, in `client/src/lib/grade-math.ts`, a file of pure functions with Vitest tests next to it. The server is a small Express API over three Postgres tables (courses, categories, grades) through Drizzle. The table definitions and their Zod schemas live in `shared/` so both sides use the same types. In development one Express process serves the API and the Vite dev server on the same port.

There are no accounts. It's meant to run for one person, on your own machine.

## Layout

```
client/src/pages/          the calculator page: state, loading, API calls, auto-save
client/src/components/     course card, category row, grade input, scale settings, target slider
client/src/lib/            grade maths and its tests
server/                    Express app, routes, Postgres access
shared/schema.ts           tables and validation shared by client and server
script/build.ts            production build
docs/                      roadmap and design decisions
```

## Status

It works and I use it, but a few grade maths edge cases still give wrong numbers (an empty grade slot counts as 0%, for one). Those and what's next are in the [roadmap](docs/roadmap.md). Why it's built the way it is: [decisions](docs/decisions.md). Notes for coding agents are in [AGENTS.md](AGENTS.md).

## License

`package.json` says MIT, but there is no LICENSE file yet.
