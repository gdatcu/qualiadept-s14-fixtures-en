import { test, expect } from '../fixtures/avansate';
import type { Priority } from '../pages/TaskTrackerPage';
import type { PriorityLabel } from '../fixtures/tracker';

// Used from 3.4: the label displayed for the defaultPriority option
const LABEL: Record<Priority, PriorityLabel> = {
  low: 'Scăzută',
  medium: 'Medie',
  high: 'Ridicată',
};

test.describe('3.1 runId per worker, uniqueName per test', () => {
  test('runId has the form w<index>-<time>', async ({ runId }) => {
    expect(runId).toMatch(/^w\d+-[0-9a-z]+$/);
    console.log(`runId: ${runId}`);
  });

  test('uniqueName adds runId and a counter', async ({
    runId,
    uniqueName,
  }) => {
    expect(uniqueName('Export')).toBe(`Export ${runId}-1`);
    expect(uniqueName('Export')).toBe(`Export ${runId}-2`);
    expect(uniqueName('Import')).toBe(`Import ${runId}-3`);
    console.log(`runId: ${runId}`);
  });

  test('two tasks with unique names in the same test', async ({
    tracker,
    uniqueName,
    verify,
  }) => {
    const first = uniqueName('Export');
    const second = uniqueName('Import');

    await tracker.addTask(first);
    await expect(tracker.taskRow(first)).toBeVisible();
    await tracker.addTask(second, 'high');
    await expect(tracker.taskRow(second)).toBeVisible();

    await verify(first, { priority: 'Medie' });
    await verify(second, { priority: 'Ridicată' });
    await expect(tracker.rows).toHaveCount(7);
  });
});

test('deleting a task with a unique name', async ({
  tracker,
  uniqueName,
}) => {
  const first = uniqueName('Report');
  const second = uniqueName('Report');

  await tracker.addTask(first);
  await expect(tracker.taskRow(first)).toBeVisible();
  await tracker.addTask(second);
  await expect(tracker.taskRow(second)).toBeVisible();

  await tracker.deleteTask(first);
  await expect(tracker.taskRow(first)).toHaveCount(0);
  await expect(tracker.taskRow(second)).toHaveCount(1);
  await expect(tracker.rows).toHaveCount(6);
});

test.describe('3.2 consoleErrors, automatic fixture', () => {
  test('Task Tracker loads without console errors', async ({
    tracker,
    consoleErrors,
  }) => {
    await expect(tracker.rows).toHaveCount(5);
    expect(consoleErrors, 'Console errors').toEqual([]);
  });

  test('the fixture catches a console.error', async ({
    page,
    consoleErrors,
  }) => {
    const message = page.waitForEvent('console');
    await page.evaluate(() => console.error('S14 demo error'));
    await message;

    expect(consoleErrors).toContain('S14 demo error');
  });
});

test('the fixture catches an uncaught exception', async ({
  page,
  consoleErrors,
}) => {
  const error = page.waitForEvent('pageerror');
  await page.evaluate(() => {
    setTimeout(() => {
      throw new Error('S14 demo exception');
    }, 0);
  });
  await error;

  expect(consoleErrors).toContain('S14 demo exception');
});

test.describe('3.4 box, title and timeout in the report', () => {
  test('newTask appears in the report with its title', async ({
    newTask,
    defaultPriority,
    verify,
  }) => {
    await verify(newTask, {
      priority: LABEL[defaultPriority],
      completed: false,
    });
  });
});

const testUrgent = test.extend<{ urgentTask: string }>({
  urgentTask: [
    async ({ tracker, uniqueName }, use) => {
      const name = uniqueName('Urgent');
      await tracker.addTask(name, 'high');
      await tracker.taskRow(name).waitFor();
      await use(name);
    },
    { title: 'urgent task prepared', box: 'self' },
  ],
});

testUrgent('urgentTask has the high priority', async ({
  urgentTask,
  verify,
}) => {
  await verify(urgentTask, { priority: 'Ridicată' });
});

type WorkerCounter = { value: number };

const testGlobal = test.extend<
  { globalName: (prefix: string) => string },
  { workerCounter: WorkerCounter }
>({
  workerCounter: [
    async ({}, use) => {
      await use({ value: 0 });
    },
    { scope: 'worker' },
  ],

  globalName: async ({ runId, workerCounter }, use) => {
    await use((prefix) => {
      workerCounter.value += 1;
      return `${prefix} ${runId}-${workerCounter.value}`;
    });
  },
});

testGlobal('globalName has the form prefix runId-number', async ({
  globalName,
  runId,
}) => {
  const name = globalName('Global');
  expect(name).toContain(`Global ${runId}-`);
  console.log(name);
});

testGlobal('globalName does not repeat in the same test', async ({
  globalName,
}) => {
  const first = globalName('Global');
  const second = globalName('Global');
  expect(second).not.toBe(first);
  console.log(first, second);
});

test('the report counts the completed newTask', async ({
  app,
  tracker,
  newTask,
  verify,
}) => {
  await tracker.completeTask(newTask);
  await verify(newTask, { completed: true });

  const report = await app.openReport();
  await expect(report.total).toHaveText('Total: 6');
  await expect(report.done).toHaveText('Finalizate: 1');
  await report.close();
});
