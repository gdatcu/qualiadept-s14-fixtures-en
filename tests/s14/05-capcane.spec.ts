import { test, expect, type TaskData } from '../fixtures/date';
import type { PriorityLabel } from '../fixtures/tracker';
import type { Priority } from '../pages/TaskTrackerPage';
import smoke from '../data/tasks.json';

const LABEL: Record<Priority, PriorityLabel> = {
  low: 'Scăzută',
  medium: 'Medie',
  high: 'Ridicată',
};

const PRIORITIES: readonly Priority[] = ['low', 'medium', 'high'];

test('the tracker fixture hands over a fully loaded page', async ({
  tracker,
}) => {
  await expect(tracker.spinner).toBeHidden();
  await expect(tracker.rows).toHaveCount(5);
  await expect(tracker.taskInput).toBeEmpty();
  await expect(tracker.saveButton).toBeDisabled();
});

test('the report from the fixture stays open until the end', async ({
  report,
}) => {
  await expect(report.heading).toBeVisible();
  await expect(report.total).toHaveText('Total: 5');
  await expect(report.done).toHaveText('Finalizate: 0');
});

test.describe('5.2 unique titles from the data', () => {
  for (const task of smoke as TaskData[]) {
    test(`add "${task.name}" with the label ${task.label}`, async ({
      tracker,
      verify,
    }) => {
      await tracker.addTask(task.name, task.priority);

      await verify(task.name, { priority: LABEL[task.priority] });
      await expect(tracker.rows).toHaveCount(6);
    });
  }
});

const testWithCopy = test.extend<{ dataCopy: TaskData[] }>({
  dataCopy: async ({ data }, use) => {
    await use(structuredClone(data));
  },
});

testWithCopy('the data copy changes without touching the set', async ({
  data,
  dataCopy,
  uniqueName,
  tracker,
}) => {
  const extra: TaskData = {
    name: uniqueName('Extra'),
    priority: 'low',
    label: 'Scăzută',
  };
  dataCopy.push(extra);

  expect(dataCopy).toHaveLength(data.length + 1);
  expect(data).not.toContainEqual(extra);

  for (const row of dataCopy) {
    await test.step(`Add "${row.name}"`, async () => {
      await tracker.addTask(row.name, row.priority);
      await expect(tracker.taskRow(row.name)).toHaveCount(1);
    });
  }
  await expect(tracker.rows).toHaveCount(5 + dataCopy.length);
});

testWithCopy('remove a row from the copy, the set stays whole', async ({
  data,
  dataCopy,
}) => {
  const removed = dataCopy.splice(0, 1);

  expect(removed).toHaveLength(1);
  expect(dataCopy).toHaveLength(data.length - 1);
  expect(data[0]).toEqual(removed[0]);
});

test.describe('5.3 the data also passes the runtime check', () => {
  test('every row has a priority from the list', async ({ data }) => {
    for (const row of data) {
      expect(PRIORITIES, `Priority of "${row.name}"`).toContain(
        row.priority,
      );
    }
  });

  test('the label in the data matches the priority', async ({ data }) => {
    for (const row of data) {
      expect(row.label, `Label of "${row.name}"`).toBe(
        LABEL[row.priority],
      );
    }
  });
});

function isPriority(value: string): value is Priority {
  return PRIORITIES.some((p) => p === value);
}

test('the type guard validates the raw JSON data', async ({
  tracker,
}) => {
  for (const row of smoke) {
    expect(isPriority(row.priority), row.name).toBe(true);
    if (isPriority(row.priority)) {
      await tracker.addTask(row.name, row.priority);
      await expect(tracker.taskRow(row.name)).toHaveCount(1);
    }
  }
  await expect(tracker.rows).toHaveCount(5 + smoke.length);
});

test.describe('5.4 small, composed fixtures', () => {
  test('newTask and verify work on the same page', async ({
    newTask,
    verify,
    tracker,
    defaultPriority,
  }) => {
    await verify(newTask, {
      priority: LABEL[defaultPriority],
      completed: false,
    });
    await expect(tracker.rows).toHaveCount(6);
  });

  test('uniqueName uses the runId of the worker', async ({
    uniqueName,
    runId,
  }) => {
    const first = uniqueName('Pitfall');
    const second = uniqueName('Pitfall');

    expect(first).toContain(runId);
    expect(second).not.toBe(first);
  });

  test('tracker and app use the same open page', async ({
    tracker,
    app,
  }) => {
    await expect(tracker.rows).toHaveCount(5);
    await expect(app.reportLink).toHaveAttribute(
      'href',
      /total=5&finalizate=0/,
    );
  });
});

test('report after changes, from small fixtures', async ({
  tracker,
  app,
  uniqueName,
  verify,
}) => {
  const name = uniqueName('Report');
  await tracker.addTask(name, 'high');
  await verify(name, { priority: 'Ridicată' });

  await tracker.completeTask(name);
  await verify(name, { completed: true });

  const report = await app.openReport();
  await expect(report.total).toHaveText('Total: 6');
  await expect(report.done).toHaveText('Finalizate: 1');
  await report.close();
});
