# Playwright Cheatsheet – run commands

*QualiAdept QA Automation Bootcamp · updated for S14 (Custom Fixtures & Data-Driven) · Playwright 1.66*

> **🧭 How to use this sheet**
>
> Run every command from the project folder (`qualiadept-s14-fixtures-en` or your own project). Replace whatever is between `< >` with your own value. You can see the full list of options at any time with `npx playwright test --help` or in the [official documentation](https://playwright.dev/docs/test-cli).

## 1. First time on a new computer

**Installation (once per project)**

```bash
node -v                              # Node.js 22 or newer
npm install                          # the dependencies from package.json
npx playwright install               # the browsers: Chromium, Firefox, WebKit
npx playwright install chromium      # Chromium only (faster)
npx playwright --version             # which Playwright version you have
```

## 2. The scripts in the session repo

| Command | What it runs |
|---|---|
| `npm test` | All default projects (Task Tracker × 3 browsers, the examples with the three option variants, TodoMVC, SauceDemo) |
| `npm run test:tracker` | Only the Task Tracker suite, on Chromium, Firefox and WebKit |
| `npm run test:exemple` | The examples from the course material (`tests/s14`), with the default option values |
| `npm run test:optiuni` | The same examples with `defaultPriority: 'high'` (ch. 3) and `dataSet: 'regression'` (ch. 4 and 7) |
| `npm run test:todomvc` / `test:saucedemo` | Only the suite for that public site |
| `npm run test:tema` | The homework starter (the `tema` project, excluded from `npm test`) |
| `npm run test:ui` | UI mode (graphical interface, re-runs on save) |
| `npm run report` | Opens the latest HTML report |
| `npm run check:hygiene` | S14 hygiene: tests import from the fixtures, no setup and no locators in tests, no `expect` in classes |
| `npm run typecheck` | Checks the types (`tsc --noEmit`); Playwright runs the tests even with type errors |

The options below also work with the scripts if you put them after `--`: `npm test -- --headed` or `npm run test:tracker -- -g "adds"`.

## 3. WHAT I run: selecting tests

Every command starts with `npx playwright test`; the table shows only what you add after it.

| npx playwright test … | Effect |
|---|---|
| *(nothing)* | All tests, all projects |
| `tests/s14/` | One folder |
| `02-fixtures` | The files whose name contains the text |
| `tests/s14/02-fixtures.spec.ts:15` | Only the test on line 15 |
| `-g "Salvează"` | The tests whose title contains the text (regex) |
| `-g "@smoke"` | The tests with the `@smoke` tag |
| `-G "@lent"` | All tests **except** the ones that match |
| `--project=task-tracker-chromium` | A single project (browser / device) |
| `--project="task-tracker-*"` | Several projects, with a wildcard |
| `--last-failed` | Only the tests that failed in the previous run |
| `--only-changed` | Only the files that are modified and not committed (Git) |
| `--list` | Lists the tests without running them (shows the titles generated from data) |

## 4. HOW I run: visible, debugging, repeating

| Command | Effect |
|---|---|
| `--headed` | You see the browser (by default it runs hidden) |
| `--ui` | UI mode: you pick the tests and see the steps and the DOM at each step |
| `--debug` | Playwright Inspector, step by step (implies `--headed`, 1 worker, no timeout) |
| `--workers=1` | No parallelism: one test after another |
| `-x` | Stops at the first failed test |
| `--repeat-each=10` | Runs each test 10 times (hunting for flaky tests) |
| `--retries=2` | Retries failed tests at most 2 times |
| `--fail-on-flaky-tests` | Fails the run if a test passes only on a retry |
| `--timeout=60000` | A 60 s timeout per test, for this run only |
| `--reporter=line` | Another console report: `list`, `line`, `dot`, `html`… |
| `--trace=on` | Forces the trace for every test, without touching the config |

**Common combinations**

```bash
npx playwright test --project=task-tracker-chromium --headed -x
npx playwright test tests/s14/04-json.spec.ts --project=s14-exemple --debug
npx playwright test -g "delete" --repeat-each=5 --workers=1
npx playwright test --last-failed --trace=on
```

## 5. AFTER the run: report and trace

**Reports and evidence**

```bash
npx playwright show-report                          # the HTML report (playwright-report/)
npx playwright show-trace test-results/<folder>/trace.zip
npx playwright show-trace                           # opens the viewer, then you load the file
```

The screenshots, videos and traces of failed tests are in `test-results/<test-name>/`. You can also open a trace at [trace.playwright.dev](https://trace.playwright.dev), directly in the browser.

## 6. Screenshot, video and trace: quick switch-on

| Option (in `use`) | Values | Recommended |
|---|---|---|
| `screenshot` | `'off'`, `'on'`, `'only-on-failure'` | `'only-on-failure'` |
| `video` | `'off'`, `'on'`, `'retain-on-failure'`, `'on-first-retry'` | `'retain-on-failure'` |
| `trace` | `'off'`, `'on'`, `'on-first-retry'`, `'retain-on-failure'`… | `'on-first-retry'` |

Screenshot and video have no command-line option. The trick: tie them once to an environment variable, then switch them on whenever you want, without editing the config again.

**playwright.config.ts (use fragment)**

```ts
use: {
  screenshot: process.env.SCREENSHOT === 'on' ? 'on' : 'only-on-failure',
  video: process.env.VIDEO === 'on' ? 'on' : 'retain-on-failure',
  trace: 'on-first-retry',
},
```

**Switching on video and screenshots for one run**

```bash
# PowerShell (Windows)
$env:VIDEO="on"; $env:SCREENSHOT="on"
npx playwright test --project=task-tracker-chromium
Remove-Item Env:VIDEO, Env:SCREENSHOT
# bash (macOS / Linux / Git Bash)
VIDEO=on SCREENSHOT=on npx playwright test --project=task-tracker-chromium
```

For a single test file only, write at its top: `test.use({ video: 'on', screenshot: 'on' });`

## 7. Only on a specific browser or device

A **project** in the config = a browser or an emulated device. You add the project once, then pick it with `--project`.

**playwright.config.ts (projects fragment)**

```ts
projects: [
  { name: 'task-tracker-chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'Mobile Chrome', use: { ...devices['Pixel 7'] } },
  { name: 'Mobile Safari', use: { ...devices['iPhone 15'] } },   // uses WebKit
],
```

**Running on a device**

```bash
# quotes, because the name has a space
npx playwright test --project="Mobile Safari"
# every project whose name starts with Mobile, with the browser visible
npx playwright test --project="Mobile*" --headed
# the list of available devices
node -e "console.log(Object.keys(require('@playwright/test').devices))"
# record a test directly on an emulated phone
npx playwright codegen --device="iPhone 15" https://tasktracker.qualiadept.eu
```

For a single file you change only what you need, for example `test.use({ viewport: { width: 375, height: 667 }, locale: 'ro-RO' });`. For a complete phone (user agent, touch, WebKit) use a project.

## 8. The target environment and environment variables

| Variable | PowerShell | bash |
|---|---|---|
| `BASE_URL` (the local app) | `$env:BASE_URL="http://localhost:3000"` | `BASE_URL=http://localhost:3000` |
| `CI` (simulates the CI server) | `$env:CI="true"` | `CI=true` |
| `PWDEBUG` (Inspector) | `$env:PWDEBUG="1"` | `PWDEBUG=1` |

In bash you put the variable right before the command (`BASE_URL=http://localhost:3000 npx playwright test`) and it applies only to that command. In PowerShell you set it separately and it stays active until you close the terminal; you remove it with `Remove-Item Env:BASE_URL`.

## 9. Problem → command

| Situation | What you run |
|---|---|
| "Executable doesn't exist" | `npx playwright install` |
| `TypeError: Cannot read properties of undefined` at `new …Page(page)` | The 1.65 pitfall (`useDefineForClassFields`): locators are created in the constructor; check with `npm run typecheck` |
| `check:hygiene` exits with code 1 | Move the locator into the page class and the setup into a fixture, and import `test`, `expect` from the fixtures |
| A test from a loop is missing or you get "duplicate test title" | The title in the `for…of` must contain the row data (e.g. `` `adds "${task.name}"` ``) |
| I want to see how many tests the JSON generates | `--list --project=s14-exemple tests/s14/04-json.spec.ts` |
| The code after `use()` does not run the way I expect | Check `await use(...)`; you can see the order of the phases with `--workers=1` and logs |
| `Cannot find module '../data/tasks.json'` on `typecheck` | `"resolveJsonModule": true` in `tsconfig.json` |
| I want to see what the test does | `--headed` or `--ui` |
| A test fails and I don't understand why | `--debug`, then `show-report` → the test's trace |
| It fails only sometimes | `--repeat-each=10 --workers=1` |
| I fixed it and want to re-run only what failed | `--last-failed` |
| The run takes too long | `--project=<a single project>` or a single file |
| `net::ERR_CONNECTION_REFUSED` on localhost | The local app isn't running or `BASE_URL` is still set |
| "test.only is not allowed" | `CI` is set and a `test.only` was left in the code |
