# Physics@Rosmini

A single-page app for NCEA physics revision: React, strict TypeScript, MUI, React Router and MDX. The old static site is kept in `legacy/` as the migration reference. Do not edit it.

## Commands

- `npm run dev`: dev server.
- `npm run typecheck`: `tsc --noEmit`.
- `npm test`: Vitest, once (never watch mode).
- `npm run build`: typecheck, then Vite build into `dist/`. It also copies `index.html` to `404.html` for GitHub Pages deep links. Then `scripts/prerender.ts` opens every page linked from the home page in Chromium and saves it as `<route>.html` with its title, description and text, plus `sitemap.xml`, so search engines can read each page. A link to a page that does not exist fails the build. Needs `npx playwright install chromium` once.
- `npm run preview`: serve `dist/` at `/PhysicsAtRosmini/`.
- `npm run test:e2e`: Playwright against the built app on port 4173. Run `npm run build` first. The whole suite is slow, so locally run only the specs and labs a change touches (`npx playwright test e2e/labs.spec.ts -g "/y13/waves"`). Every pull request runs all of it in CI, split across four machines.
- `node scripts/make-code-fixtures.mjs`: rebuild `src/progress/fixtures/legacy-codes.json` from `legacy/assets/progress.js`.

There is no lint script: typescript-eslint does not support the installed TypeScript yet.

## Layout

- `src/app/`: router, root layout (theme, page views), error pages, analytics.
- `src/labs/`: `catalog.ts` lists every lab and the saved keys it owns. `LabDefinition.ts` is the shape a lab provides. A lab lives in `src/labs/<year>-<slug>/`.
- `src/components/layout/`: the lab frame (header, rail, tabs, search).
- `src/components/content/`: building blocks for lesson text and the MDX provider.
- `src/simulation/`: `SimulationCanvas`, drawing helpers, number formatting, controls.
- `src/progress/`: saved data. `storage.ts` is the only code that touches `localStorage`.
- `src/theme/`: MUI theme and the session-only light and dark choice.
- `src/pages/`: Home, My progress, Teacher.
- `mdxOptions.ts`: MDX settings shared by the build and the tests.
- `lessonSearchText.ts`: makes the readable lesson text behind `.mdx?search` imports.
- `e2e/`: Playwright tests. Use `test` and `newVisit` from `e2e/fixtures.ts`, which block every other site. Never call `browser.newContext()` in a test: a production build sends real analytics.
- `.agents/skills/live-debug/`: how to check a running copy of the app by eye.
- `.github/workflows/pages.yml`: tests every pull request, and deploys `main` to GitHub Pages.

## Rules

- Saved work must survive. Never change a `localStorage` key, a value shape or a progress code format. `src/progress/fixtures/legacy-codes.json` holds codes made by the old site and the tests must keep reading them.
- All reading and writing of saved data goes through `src/progress/storage.ts` (`usePersistentState` in components). Changing several keys at once (loading a progress code) uses `replaceAll`, which restores every old value if one write fails.
- A bad formula must fail the build. Do not catch KaTeX errors.
- No suppressions (`@ts-expect-error`, `eslint-disable`, `.skip`) and no weakened checks.
- Plain ASCII punctuation in code, comments and docs.

## Add a lab

1. Add a folder `src/labs/<year>-<slug>/` with `index.ts` default-exporting a `LabDefinition`: topics, views, `snapshot()` (same fields as `SiteLab.snapshot()` in the old site) and `loadSearchSources()`. Build the search sources with `import.meta.glob('./views/**/*.mdx', { query: '?search', import: 'default' })`: each `.mdx?search` import is the readable text of that view, made at build time, so the text stays out of the first download. Search finds words, headings, table cells, formulas (as plain text) and text inside components. It does not find text in component props (such as a figure caption) or in quiz and checklist data kept in TypeScript.
2. Create each view with `lazy(() => import('./views/<topic>/<view>.mdx'))` at module level.
3. Give the lab's entry in `src/labs/catalog.ts` a `load: () => import('./<folder>')`. Keep its `ownsKey` rule: it decides which saved keys go into progress codes. Add every key the lab saves, and a row for it in `src/labs/catalog.test.ts`.
4. Keep existing topic and view ids so saved state still matches them. Old `.html` and hash links are not supported.

## Add a view

Write `<view>.mdx` and add a `LabView` to its topic. Leave the number out of its title: tabs and search add it from the tab order (`src/labs/viewNumber.ts`). Year 12 headings start with `Phase <number> ·`, and a test checks them, so update them when the order changes. Lesson text uses the components provided by `MdxProvider` (see `src/components/content/MdxProvider.tsx`), so no imports are needed in MDX. Quiz and checklist data stay in TypeScript beside the view. Strings in that data may hold `$...$` maths. Markdown tables work (GFM) and scroll sideways on narrow screens. A link starting with one `/` opens an app page through the router, so write it without the base path.

## Add a simulation

Use `SimulationCanvas` with a `height` of `{ wide, narrow }` (CSS reserves it, and it switches at one container width, `NARROW_WIDTH_PX`) or `{ aspectRatio }` (width / height, so the height follows the width), `onDraw` (draw from state held in a ref), `onAdvance` (physics step, animated sims only) and `onReadout` (copy values into React state, at most ten times a second, and once more when the simulation stops). Draw with the helpers in `src/simulation/drawing.ts` and the colours in `palette.ts`. A static drawing passes no `onAdvance`. Test anything with its own rules (see `SimulationCanvas.test.tsx` for how to fake the browser).

## Shared lab parts

A lab keeps its data and passes it into these. Import them from their path in MDX.

- `src/components/content/KeyTerms.tsx`, `KeyTerms({ groups })`, `TermGroup = { title, to, linkText, terms: { name, meaning }[] }`: filterable glossary.
- `src/components/content/PracticeQuiz.tsx`, `PracticeQuiz({ storageKey, size, createQuestions })`: fresh random quiz set that saves the best score (`parseBestScore` in `src/progress/bestScore.ts`).
- `src/components/content/TopicFooter.tsx`, `TopicFooter({ ratingsKey, statements, tip, topic, view })`, `statements = { id, text }[]`: topic checklist and exam tip.
- `src/components/content/ExamQuestion.tsx`, `ExamQuestion({ title, subject })` and `Level`: a framed exam question and its mark level.
- `src/components/content/ExamSet.tsx`, `ExamSet({ questions, topics, topicNames, lastKey, historyKey })`: timed or single exam questions with self-marking; types and helpers in `examPractice.ts`.
- `src/components/content/CeoBuilder.tsx`, `CeoBuilder({ questions, storageKey })`: sort model-answer sentences into C, E, O; saves the best mark per question.
- `src/components/content/SpotMistake.tsx`, `SpotMistake({ questions, storageKey })`: click the wrong sentence of a student answer; saves the best first-time count.
- `src/components/content/Misconceptions.tsx`, `Misconceptions`: "Common misconceptions" panel, bulleted list inside.
- `src/components/content/LabFigure.tsx`, `LabFigure` (same props as `Figure`): SVG figure with the drawing classes.
- `src/simulation/SimLegend.tsx`, `SimLegend({ items: { color, label }[] })`: colour key under a canvas.
- `src/simulation/SegmentedControl.tsx`, `SegmentedControl({ label, value, options: [value, label][], onChange })`: one-choice switch for a setting inside one simulation.
- `src/simulation/SimTabs.tsx`, `SimTabs({ label, value, options, onChange, children })`: tabs that swap one whole simulation for another in the same space.
- `src/simulation/grip.ts`, `drawGrip(context, x, y)`: drag handle on a canvas.
- `src/simulation/random.ts`: `gauss`, `poisson` and the `Random` type for seeded tests.
- `src/simulation/texNumber.ts`: `texNumber(value, figures?)` to TeX, `parseQuantity(text)`.
- `src/simulation/format.ts`: `fmt`, `eng`, `fixed(value, places)`, `sci(value, figures?)`.
- `src/labs/searchSources.ts`, `loadSearchTexts(sources)`: the `topic/view` record for `loadSearchSources`, from the lab's own `import.meta.glob<string>`.
- `src/progress/ratings.ts`, `summarizeRatings(ratings, statements)` returns `{ conf, get, not, total, weak }` for `snapshot()`.

## Tests

Vitest with jsdom. Name each test for the behaviour it protects. `src/test/` has the shared setup, a fake lab and browser fakes.
