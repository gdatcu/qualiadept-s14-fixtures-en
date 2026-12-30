# QualiAdept QA Automation Bootcamp – Session 14: Custom Fixtures & Data-Driven

Versiunea în română: https://github.com/gdatcu/qualiadept-s14-fixtures

Repository of Session 14 (Module 6 – Premium Architecture & Scalability): the S13 suite moved onto
**fixtures** and **data**. The tests no longer have a `beforeEach` copied into every file: they ask by name
for `{ tracker }`, `{ app }`, `{ report }` or `{ verify }`, and the data comes from typed JSON files.
The fixture chain: `tracker.ts` → `avansate.ts` (worker, `auto`, options) → `date.ts` (data sets)
→ `index.ts` (the single import point of the suites).

Application under test: **Task Tracker** at <https://tasktracker.qualiadept.eu> (main page v1.2).
The identical local copy is in `task-tracker/` (`BASE_URL=http://localhost:3000`).
The application texts stay in Romanian (`Salvează`, `Șterge`, `Raport`…): the tests assert the real app.

## Quick start

```bash
git clone https://github.com/gdatcu/qualiadept-s14-fixtures-en.git
cd qualiadept-s14-fixtures-en
npm install
npx playwright install
npm run check:hygiene
npm run typecheck
npm run test:tracker
```

Requirements: Node.js 22, 24 or 26, `@playwright/test` 1.66 and TypeScript 7.1 (from `package.json`).
Run commands at hand: [CHEATSHEET.md](CHEATSHEET.md).

## What it contains

| Folder / file | Content |
|---|---|
| `tests/pages/` | The page classes from S13, unchanged: `TaskTrackerPage`, `TaskTrackerApp`, `RaportPage`, `GhidRapid`, `todomvc/`, `saucedemo/` |
| `tests/fixtures/` | `tracker.ts` (tracker, app, report, verify), `avansate.ts` (runId, uniqueName, newTask, consoleErrors, defaultPriority), `date.ts` (dataSet, data), `index.ts`, `todomvc.ts`, `saucedemo.ts`, `workbook.ts` |
| `tests/data/` | The test data: `tasks.json` (smoke), `regresie.json`, `negative.json`, `tasks.csv`, `todos.json`, `utilizatori.json` |
| `tests/s14/` | The examples and solutions from chapters 1–5 and 7 of the material |
| `tests/task-tracker/` | Suite A – Task Tracker on fixtures and data, on Chromium, Firefox and WebKit |
| `tests/todomvc/` | Suite B – TodoMVC (public practice application), the `todoPage` fixture |
| `tests/saucedemo/` | Suite C – SauceDemo (demo shop, `data-test`), the logged-in user as a fixture |
| `tests/tema/` | The homework starter (Module 14 on certify.qualiadept.eu) – **no solution** |
| `scripts/check-hygiene.mjs` | S14 hygiene: tests import from the fixtures, no setup and no locators in tests, no `expect` in classes |
| `task-tracker/` | The local copy of the application (with `ghid.html` and `raport.html`) |

## Projects and scripts

| Command | What it does |
|---|---|
| `npm test` | The default projects: Suite A × 3 browsers, `s14-exemple`, `s14-prioritate-mare`, `s14-regresie`, TodoMVC, SauceDemo |
| `npm run test:tracker` | Suite A only (`task-tracker-*`) |
| `npm run test:exemple` | The examples from the material, with the default option values |
| `npm run test:optiuni` | The same examples with another option: `defaultPriority: 'high'` (ch. 3) and `dataSet: 'regression'` (ch. 4 and 7) |
| `npm run test:todomvc` | Suite B only |
| `npm run test:saucedemo` | Suite C only |
| `npm run test:tema` | The homework starter (the `tema` project, excluded from `npm test`) |
| `npm run check:hygiene` | The hygiene check on `tests/` (without `tests/s14/01-*`) |
| `npm run typecheck` | Type checking (`tsc --noEmit`, with `resolveJsonModule`) |
| `npm run report` | The HTML report |

## Homework M14

The starter is in `tests/tema/` (`TaskTrackerPage.ts`, `fixtures.ts`, `tasks.json` and
`task-tracker-data.spec.ts`), identical to the platform Workspace (its comments stay in Romanian, exactly as
on the platform). On the platform the four files sit in the same folder, so the imports use `./`. The rules
are checked on the whole text of the files, comments included: delete the TODOs before you Submit.

The public sites (TodoMVC, SauceDemo) can change without notice; the tests on them are not part of the team's CI.
