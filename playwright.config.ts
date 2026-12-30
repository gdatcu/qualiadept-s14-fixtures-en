import { defineConfig, devices } from '@playwright/test';
import type { S14Options } from './tests/fixtures/date';

const BASE_URL =
  process.env.BASE_URL ?? 'https://tasktracker.qualiadept.eu';
const local = /localhost|127\.0\.0\.1/.test(BASE_URL);

// The common settings for the Task Tracker projects
const taskTracker = {
  baseURL: BASE_URL,
  testIdAttribute: 'data-testid',
};
const chrome = devices['Desktop Chrome'];

export default defineConfig<S14Options>({
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    actionTimeout: 10_000,
    trace: 'retain-on-failure',
  },
  // The local copy (task-tracker/) starts only when BASE_URL is localhost
  webServer: local
    ? {
        command: 'npx serve task-tracker -l 3000',
        url: 'http://localhost:3000',
        reuseExistingServer: !process.env.CI,
      }
    : undefined,
  projects: [
    {
      name: 'task-tracker-chromium',
      testDir: './tests/task-tracker',
      use: { ...chrome, ...taskTracker },
    },
    {
      name: 'task-tracker-firefox',
      testDir: './tests/task-tracker',
      use: { ...devices['Desktop Firefox'], ...taskTracker },
    },
    {
      name: 'task-tracker-webkit',
      testDir: './tests/task-tracker',
      use: { ...devices['Desktop Safari'], ...taskTracker },
    },
    {
      // The chapter examples, with the default option values
      name: 's14-exemple',
      testDir: './tests/s14',
      use: { ...chrome, ...taskTracker },
    },
    {
      // The same ch. 3 tests, with another default priority
      name: 's14-prioritate-mare',
      testDir: './tests/s14',
      testMatch: /03-.*\.spec\.ts/,
      use: { ...chrome, ...taskTracker, defaultPriority: 'high' },
    },
    {
      // The ch. 4 and 7 tests, on the regression set
      name: 's14-regresie',
      testDir: './tests/s14',
      testMatch: /0[47]-.*\.spec\.ts/,
      use: { ...chrome, ...taskTracker, dataSet: 'regression' },
    },
    {
      name: 'todomvc',
      testDir: './tests/todomvc',
      use: {
        ...chrome,
        baseURL: 'https://demo.playwright.dev/todomvc/',
      },
    },
    {
      name: 'saucedemo',
      testDir: './tests/saucedemo',
      use: {
        ...chrome,
        baseURL: 'https://www.saucedemo.com',
        testIdAttribute: 'data-test',
      },
    },
    {
      name: 'tema',
      testDir: './tests/tema',
      default: false,
      use: { ...chrome, ...taskTracker },
    },
  ],
});
