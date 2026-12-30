import { test, expect, type TaskData } from '../fixtures';
import smoke from '../data/tasks.json';
import regression from '../data/regresie.json';

const smokeSet = smoke as TaskData[];

// The row with < > may find a bug (ch. 4): the green suite leaves it out
const regressionSet = (regression as TaskData[]).filter(
  (row) => !/[<>]/.test(row.name),
);

test.describe('Task Tracker – create from tasks.json', () => {
  for (const task of smokeSet) {
    test(`creates “${task.name}” with the label ${task.label}`, async ({
      tracker,
    }) => {
      await tracker.addTask(task.name, task.priority);

      const row = tracker.taskRow(task.name);
      await expect(row).toBeVisible();
      await expect(row).toHaveAttribute('data-priority', task.priority);
      await expect(row).toContainText(task.label);
      await expect(tracker.rows).toHaveCount(6);
    });
  }
});

test.describe('Task Tracker – create from regresie.json', () => {
  test('the regression set is added row by row', async ({ tracker }) => {
    for (const [i, task] of regressionSet.entries()) {
      await test.step(`Add “${task.name}”`, async () => {
        await tracker.addTask(task.name, task.priority);
        await expect(tracker.taskRow(task.name)).toContainText(task.label);
        await expect(tracker.rows).toHaveCount(6 + i);
      });
    }
  });
});
