import { test, expect } from '../fixtures/tracker';

test('tracker comes already open, with five tasks', async ({ tracker }) => {
  await expect(tracker.rows).toHaveCount(5);
  await expect(tracker.spinner).toBeHidden();
  await expect(tracker.saveButton).toBeDisabled();
});

test('test starts with the business action', async ({ tracker }) => {
  const name = `Urgent fixture ${Date.now()}`;
  await tracker.addTask(name, 'high');

  await expect(tracker.rows).toHaveCount(6);
  await expect(tracker.taskRow(name)).toContainText('Ridicată');
  await expect(tracker.prioritySelect).toHaveValue('medium');
});

test('each test gets a fresh tracker', async ({ tracker }) => {
  await expect(tracker.rows).toHaveCount(5);
  await expect(tracker.taskInput).toBeEmpty();
});

test('complete and delete only through tracker', async ({ tracker }) => {
  await tracker.completeTask('fugiat veniam minus');
  await expect(tracker.taskTitle('fugiat veniam minus'))
    .toContainClass('completed');

  await tracker.deleteTask('et porro tempora');
  await expect(tracker.taskRow('et porro tempora')).toHaveCount(0);
  await expect(tracker.rows).toHaveCount(4);
});

test('expect from fixtures checks the empty form', async ({ tracker }) => {
  await expect(tracker.taskInput).toBeEmpty();
  await expect(tracker.prioritySelect).toHaveValue('medium');
  await expect(tracker.errorMessage).toBeAttached();
  await expect(tracker.errorMessage).toBeHidden();
});

test('error appears when you clear the name field', async ({ tracker }) => {
  await tracker.taskInput.fill('Login');
  await expect(tracker.saveButton).toBeEnabled();

  await tracker.taskInput.fill('');
  await expect(tracker.errorMessage).toBeVisible();
  await expect(tracker.saveButton).toBeDisabled();
});

test('initial report shows five uncompleted tasks', async ({
  report,
}) => {
  await expect(report.heading).toBeVisible();
  await expect(report.total).toHaveText('Total: 5');
  await expect(report.done).toHaveText('Finalizate: 0');
});

test('tracker and app work on the same page', async ({ tracker, app }) => {
  const name = `Same page ${Date.now()}`;
  await tracker.addTask(name);

  await expect(app.taskRow(name)).toBeVisible();
  await expect(app.reportLink)
    .toHaveAttribute('href', 'raport.html?total=6&finalizate=0');
});

test('new report after adding and completing', async ({ app }) => {
  const name = `New report ${Date.now()}`;
  await app.addTask(name);
  await expect(app.rows).toHaveCount(6);
  await app.completeTask(name);
  await expect(app.reportLink)
    .toHaveAttribute('href', 'raport.html?total=6&finalizate=1');

  const newReport = await app.openReport();
  await expect(newReport.total).toHaveText('Total: 6');
  await expect(newReport.done).toHaveText('Finalizate: 1');
  await newReport.close();
});

test('report after deletion shows four tasks', async ({ app }) => {
  await app.deleteTask('et porro tempora');
  await expect(app.taskRow('et porro tempora')).toHaveCount(0);

  const newReport = await app.openReport();
  await expect(newReport.total).toHaveText('Total: 4');
  await expect(newReport.done).toHaveText('Finalizate: 0');
  await newReport.close();
});

test('verify confirms an initial uncompleted task', async ({
  verify,
}) => {
  await verify('quis ut nam facilis et officia qui', {
    priority: 'Medie',
    completed: false,
  });
});

test('verify after completing an initial task', async ({
  tracker,
  verify,
}) => {
  await tracker.completeTask('fugiat veniam minus');

  await verify('fugiat veniam minus', { completed: true });
  await verify('delectus aut autem', { completed: false });
});

test('verify on a low, uncompleted task', async ({
  tracker,
  verify,
}) => {
  const name = `Minor ${Date.now()}`;
  await tracker.addTask(name, 'low');
  await expect(tracker.rows).toHaveCount(6);

  await verify(name, { priority: 'Scăzută', completed: false });
});

const initialTest = test.extend<{ initialTask: string }>({
  initialTask: async ({ tracker }, use) => {
    const name = 'delectus aut autem';
    // Synchronisation, not a check: the row exists before the test
    await tracker.taskRow(name).waitFor();
    await use(name);
  },
});

initialTest('initialTask returns the first task in the list', async ({
  tracker,
  initialTask,
  verify,
}) => {
  await verify(initialTask, { priority: 'Medie', completed: false });

  await tracker.completeTask(initialTask);
  await verify(initialTask, { completed: true });
});

import type { GhidRapid } from '../pages/GhidRapid';

const guideTest = test.extend<{ guide: GhidRapid }>({
  guide: async ({ app }, use) => {
    await use(app.guide);
  },
});

guideTest('guide confirmed with the Am înțeles button', async ({ guide }) => {
  await expect(guide.heading).toBeVisible();
  await expect(guide.status).toBeHidden();

  await guide.acknowledge();
  await expect(guide.status).toHaveText('Ghid citit ✓');
  await expect(guide.ackButton).toBeDisabled();
});

import type { Priority } from '../pages/TaskTrackerPage';
import type { PriorityLabel } from '../fixtures/tracker';

const LABEL: Record<Priority, PriorityLabel> = {
  low: 'Scăzută',
  medium: 'Medie',
  high: 'Ridicată',
};

test('verify accepts all three labels', async ({
  tracker,
  verify,
}) => {
  const priorities: Priority[] = ['low', 'medium', 'high'];
  const stamp = Date.now();

  for (const [i, priority] of priorities.entries()) {
    const name = `Label ${priority} ${stamp}`;
    await tracker.addTask(name, priority);
    await expect(tracker.rows).toHaveCount(6 + i);
    await verify(name, { priority: LABEL[priority] });
  }

  await expect(tracker.rows).toHaveCount(8);
});

test.describe('The S13 suite rewritten on fixtures', () => {
  test('initial task checked without an imported helper', async ({
    tracker,
    verify,
  }) => {
    await expect(tracker.rows).toHaveCount(5);
    await verify('quis ut nam facilis et officia qui', {
      priority: 'Medie',
      completed: false,
    });
  });

  test('completed urgent task, checked through the fixture', async ({
    tracker,
    verify,
  }) => {
    const name = `Urgent ${Date.now()}`;
    await tracker.addTask(name, 'high');
    await expect(tracker.rows).toHaveCount(6);
    await tracker.completeTask(name);

    await verify(name, { priority: 'Ridicată', completed: true });
  });
});
