import { test, expect } from '../fixtures/date';
import type { Priority } from '../pages/TaskTrackerPage';
import type { PriorityLabel } from '../fixtures/tracker';
import tasks from '../data/tasks.json';

interface VerifiedRow {
  name: string;
  priority: Priority;
  label: PriorityLabel;
}

const rows = tasks as VerifiedRow[];

for (const task of rows) {
  test(`checks the priority for "${task.name}"`, async ({
    tracker,
    verify,
  }) => {
    await tracker.addTask(task.name, task.priority);
    await verify(task.name, {
      priority: task.label,
      completed: false,
    });
    await expect(tracker.rows).toHaveCount(6);
  });
}

import negative from '../data/negative.json';

for (const row of negative) {
  test(`recovery after the case: ${row.testCase}`, async ({ tracker }) => {
    const name = `Recovery after "${row.testCase}"`;
    await tracker.taskInput.fill('Temporary text');
    await tracker.taskInput.fill(row.value);
    await expect(tracker.errorMessage).toBeVisible();

    await tracker.addTask(name, 'low');
    await expect(tracker.errorMessage).toBeHidden();
    await expect(tracker.taskRow(name)).toContainText('Scăzută');
    await expect(tracker.rows).toHaveCount(6);
  });
}

import regression from '../data/regresie.json';

const LABEL: Record<Priority, PriorityLabel> = {
  low: 'Scăzută',
  medium: 'Medie',
  high: 'Ridicată',
};

test('smoke and regression data are consistent', async () => {
  const all = [...tasks, ...regression] as VerifiedRow[];
  const names = all.map((task) => task.name);

  expect(new Set(names).size, 'Names must be unique').toBe(
    names.length,
  );
  for (const task of all) {
    expect(LABEL[task.priority], task.name).toBe(task.label);
  }
});
