import { test as base, expect } from '@playwright/test';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

// For demonstration only: fixtures defined in the file.
// In Chapter 2 we move them to tests/fixtures/tracker.ts.
type DemoFixtures = {
  stage: string;
  tracker: TaskTrackerPage;
  unrequested: string;
};

const test = base.extend<DemoFixtures>({
  stage: async ({}, use, testInfo) => {
    console.log(`[stage] setup for "${testInfo.title}"`);
    await use('S14');
    console.log('[stage] teardown');
  },

  tracker: async ({ page, stage }, use, testInfo) => {
    console.log(`[tracker] setup (stage ${stage})`);
    const tracker = new TaskTrackerPage(page);
    await tracker.goto();
    console.log('[tracker] await use – the test starts');
    await use(tracker);
    console.log(`[tracker] teardown – status ${testInfo.status}`);
  },

  unrequested: async ({}, use) => {
    console.log('[unrequested] this message appears in no run');
    await use('unused');
  },
});

test.describe('Built-in Playwright fixtures', () => {
  test('page belongs to the given context', async ({ context, page }) => {
    expect(page.context()).toBe(context);
    expect(context.pages()).toHaveLength(1);
    expect(context.pages()).toContain(page);
  });

  test('request reads the main page', async ({ request }) => {
    const response = await request.get('/');
    expect(response.status()).toBe(200);
  });

  test('browserName and baseURL come from config', async ({
    browserName,
    baseURL,
  }) => {
    console.log(`[demo] ${browserName} → ${baseURL}`);
    expect(['chromium', 'firefox', 'webkit']).toContain(browserName);
    expect(baseURL).toMatch(/^https?:\/\//);
  });
});

test('browser is shared, the context is per test', async ({
  browser,
  context,
}) => {
  expect(context.browser()).toBe(browser);
  expect(browser.contexts()).toContain(context);
});

const ISOLATION_NAME = 'Lifecycle: task added only in test 1';

test.describe('Lifecycle and isolation', () => {
  test('test 1 adds a task', async ({ tracker }) => {
    console.log('[test] body of test 1');
    await tracker.addTask(ISOLATION_NAME);

    await expect(tracker.taskRow(ISOLATION_NAME)).toBeVisible();
    await expect(tracker.rows).toHaveCount(6);
  });

  test('test 2 gets a new page', async ({ tracker }) => {
    console.log('[test] body of test 2');

    await expect(tracker.taskRow(ISOLATION_NAME)).toHaveCount(0);
    await expect(tracker.rows).toHaveCount(5);
  });
});

test('requests only stage, without a page', async ({ stage }) => {
  console.log('[test] body of the test without a page');
  expect(stage).toBe('S14');
});

test('teardown runs even when the test fails', async ({ tracker }) => {
  test.fail();
  console.log('[test] I deliberately check a wrong count');
  await expect(tracker.rows).toHaveCount(4);
});

test('fixture: adds a high-priority task', async ({
  tracker,
}) => {
  const name = 'Lifecycle: urgent task from the fixture';
  await tracker.addTask(name, 'high');

  await expect(tracker.taskRow(name)).toContainText('Ridicată');
  await expect(tracker.rows).toHaveCount(6);
  await expect(tracker.taskInput).toHaveValue('');
  await expect(tracker.saveButton).toBeDisabled();
});

test('completes one of two new tasks', async ({ tracker }) => {
  const first = 'Lifecycle: first new task';
  const second = 'Lifecycle: second new task';

  // These steps are the scenario, so they stay in the test
  await tracker.addTask(first, 'low');
  // Salvează is enabled again only after the server answers
  await expect(tracker.taskRow(first)).toBeVisible();
  await tracker.addTask(second, 'high');
  await tracker.completeTask(first);

  await expect(tracker.rows).toHaveCount(7);
  await expect(tracker.taskTitle(first)).toContainClass('completed');
  await expect(tracker.taskTitle(second)).not.toContainClass(
    'completed',
  );
});

test.describe('Isolation after completion', () => {
  test('isolation: complete delectus aut autem', async ({ tracker }) => {
    await tracker.completeTask('delectus aut autem');

    await expect(tracker.taskTitle('delectus aut autem')).toContainClass(
      'completed',
    );
  });

  test('isolation: delectus aut autem unchecked', async ({ tracker }) => {
    const title = tracker.taskTitle('delectus aut autem');

    await expect(title).not.toContainClass('completed');
  });
});

test('request: the main page is HTML', async ({ request }) => {
  const response = await request.get('/');
  const headers = response.headers();

  expect(response.status()).toBe(200);
  expect(headers['content-type']).toContain('text/html');
});

const orderTest = test.extend<{ foundation: string; layer: string }>({
  foundation: async ({}, use) => {
    console.log('[foundation] setup');
    await use('foundation');
    console.log('[foundation] teardown');
  },

  layer: async ({ foundation }, use) => {
    console.log(`[layer] setup on top of ${foundation}`);
    await use('layer');
    console.log('[layer] teardown');
  },
});

orderTest('order: foundation before layer', async ({ layer }) => {
  console.log(`[test] using ${layer}`);
  expect(layer).toBe('layer');
});
