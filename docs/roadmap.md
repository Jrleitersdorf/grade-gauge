# Roadmap

## What it is for

Grade Gauge answers the question every student asks mid-term: where does my grade actually stand, and what do I need on the rest to end up where I want? It handles weighted categories, dropped grades, custom letter scales and scores typed in any format (`87`, `45/50`, `B+`). It is single user with no accounts, on purpose.

## Next goal

Make the numbers trustworthy before adding anything. That means fixing the grade maths bugs below and making a failed save visible instead of silent.

## Where it is headed

A small, dependable grade tracker for one student's term: per-course grades, a what-if calculator for any point in the term, and a term summary across courses. Still no accounts.

## Ideas, roughly in order

- **What-if calculator anywhere in the term.** The target calculator assumes one remaining block of weight. I want to list the remaining assignments with their weights and see what I need on each. Keep the percentage slider (see [decisions](decisions.md)).
- **GPA and term summary.** Combine courses, weighted by credits.
- **CSV export** per course and for the term summary. A plain download, nothing on the server.
- **Keyboard-first entry.** Tab and Enter through new grade rows without the mouse. New rows already get focus; the rest is missing.
- **Screenshot import, revisited.** It was built and then removed to drop the OpenAI key ([decisions](decisions.md)). Worth another look with a user-supplied key or local OCR.
- **Read-only share links** for a course (hashed id, no write access).
- **Syllabus import.** Paste a grading breakdown, get the categories filled in.
- **Offline support.** A service worker and local storage so it works on bad wifi in a lecture hall.
- **Grade history.** Snapshots over the term so I can see the grade move week to week.
- **Notes on a grade**, like "curved +5".
- **Multiple scales in one course**, like separate lab and lecture grades that combine.

Not doing: school-specific features (it works for any weighted scheme), a letter-grade target picker (curves make it unreliable, see [decisions](decisions.md)), and converting typed letters to numbers in the UI ([decisions](decisions.md)).

## Known issues

Grade maths. Each of these changes the numbers a user sees.

- A category counts as graded as soon as it has a grade row, even an empty one. Click + on an empty category and it counts at 0% with its full weight.
- A category whose drop count covers every grade also counts at 0% with its full weight. The row's highlighting keeps one grade, so the screen and the number disagree.
- The target calculator treats the target as points out of 100, so it is off when the category weights don't add up to 100.

Saving and the server.

- Auto-save never checks the response status, so a failed PATCH looks saved. The UI keeps its local state and drifts from the database.
- The PATCH routes pass the request body to storage without Zod validation.
- Route errors return a 500 without logging anything.
- The Express error handler rethrows after it responds, so a bad JSON body prints a stack trace.
- Deletes don't check the response status either. A refused delete still removes the row on screen, and it comes back on reload.
- Two auto-saves can overlap when one takes longer than 600ms, and the older one can finish last.
- Category weights and drop counts are integer columns, but the weight box takes decimals. A weight like `12.5` fails to save without a word and reverts on reload.
- A PATCH with an empty body returns a 500 instead of a 400.

Smaller things.

- `script/build.ts` bundles a hand-kept allowlist of server packages and leaves the rest external. A new server dependency that isn't on the list still builds, but `dist/` then needs `node_modules` at runtime.
- Category drag and drop has drifted out of step with its grades on delete or reorder before. Fixed a few times; it is still fragile.
- There is no `.env.example`. You have to read the code to learn about `DATABASE_URL`, `PORT` and `PUBLIC_URL`.
- No auth and no rate limiting on `/api`. Fine for one user on their own machine; both are needed before it is ever hosted for anyone else.

## Open questions

- When category weights don't add up to 100, should the target calculator scale them, or should the app warn and make me fix the weights?
- Should a drop count be allowed to drop every grade in a category? If not, cap it.

## First steps to continue

1. `npm ci`, start a local Postgres, set `DATABASE_URL`, then `npm run db:push` and `npm run dev`.
2. Write a failing test in `client/src/lib/grade-math.test.ts` for one of the grade maths bugs, then fix it in `grade-math.ts`.
3. Run `npm run check` before pushing.
