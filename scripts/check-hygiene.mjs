// S14 hygiene: Zero Raw Locators + fixtures – static check
// Usage: node scripts/check-hygiene.mjs [files...]
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const SPEC_DIRS = [
  'tests/task-tracker',
  'tests/s14',
  'tests/todomvc',
  'tests/saucedemo',
];
const FIXTURE_DIRS = ['tests/fixtures'];
const PAGE_DIRS = ['tests/pages'];
const EXCLUDED = ['tests/s14/01-'];

const TEST_RULES = [
  ['page.getBy', 'direct locator on the page'],
  ['page.goto', 'direct navigation, ask for the fixture'],
  ['.locator(', 'CSS/XPath locator in a test'],
  ['.nth(', 'fragile index'],
  ['waitForTimeout', 'fixed pause'],
  ['force: true', 'forced click'],
  ['expect(await', 'snapshot-style check'],
  ["from '@playwright/test'", 'import test and expect from the fixtures'],
  ['new TaskTrackerPage', 'setup in a test, ask for the tracker fixture'],
  ['new TaskTrackerApp', 'setup in a test, ask for the app fixture'],
  ['helpers/verifica-task', 'the S13 helper became the verify fixture'],
  ['readFileSync', 'import the data as JSON'],
];
const FIXTURE_RULES = [
  ['waitForTimeout', 'fixed pause in a fixture'],
  ['force: true', 'forced click in a fixture'],
  ['.locator(', 'locator in a fixture, move it to the class'],
  ['.nth(', 'fragile index in a fixture'],
  ['page.getBy', 'locator in a fixture, move it to the class'],
  ['test(', 'test defined in the fixtures file'],
  ['test.describe', 'test group in the fixtures file'],
];
const CLASS_RULES = [
  ['expect(', 'assertion in the page class'],
  ['test(', 'test defined in the page class'],
];

const normalize = (filePath) => filePath.replaceAll('\\', '/');

function listFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const filePath = join(dir, entry.name);
    return entry.isDirectory() ? listFiles(filePath) : [filePath];
  });
}

function defaults() {
  const tests = SPEC_DIRS.flatMap(listFiles)
    .filter((f) => f.endsWith('.spec.ts'));
  const fixtures = FIXTURE_DIRS.flatMap(listFiles)
    .filter((f) => f.endsWith('.ts'));
  const classes = PAGE_DIRS.flatMap(listFiles)
    .filter((f) => f.endsWith('.ts'));
  return [...tests, ...fixtures, ...classes]
    .map(normalize)
    .filter((f) => !EXCLUDED.some((e) => f.startsWith(e)));
}

const args = process.argv.slice(2).map(normalize);
const files = args.length > 0 ? args : defaults();
const isFixture = (f) =>
  f.includes('/fixtures/') || f.endsWith('fixtures.ts');
const isTest = (f) => f.endsWith('.spec.ts') && !f.includes('/pages/');

function rulesFor(file) {
  if (isFixture(file)) return FIXTURE_RULES;
  if (isTest(file)) return TEST_RULES;
  return CLASS_RULES;
}

let problems = 0;
for (const file of files) {
  const rules = rulesFor(file);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  lines.forEach((line, i) => {
    for (const [pattern, reason] of rules) {
      if (line.includes(pattern)) {
        problems++;
        console.log(`✗ ${file}:${i + 1}`);
        console.log(`  ${pattern} – ${reason}`);
      }
    }
  });
}

if (problems > 0) {
  const text = problems === 1 ? 'problem found' : 'problems found';
  console.log(`\n${problems} ${text}.`);
  process.exit(1);
}
console.log(`✓ Hygiene OK: ${files.length} files checked.`);
