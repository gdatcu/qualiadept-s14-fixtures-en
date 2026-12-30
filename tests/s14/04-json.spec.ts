import { test, expect } from '../fixtures/date';
import type { Priority } from '../pages/TaskTrackerPage';
import tasks from '../data/tasks.json';

interface TaskData {
  name: string;
  priority: Priority;
  label: string;
}

const taskData = tasks as TaskData[];

test.describe('Task Tracker – tasks from tasks.json', () => {
  for (const task of taskData) {
    test(`creates the task "${task.name}"`, async ({ tracker }) => {
      await tracker.addTask(task.name, task.priority);

      const row = tracker.taskRow(task.name);
      await expect(row).toBeVisible();
      await expect(row).toContainText(task.label);
      await expect(tracker.rows).toHaveCount(6);
    });
  }
});

import regression from '../data/regresie.json';

const urgent = (regression as TaskData[]).filter(
  (task) => task.priority === 'high',
);

test.describe('Task Tracker – regression, high priority only', () => {
  for (const task of urgent) {
    test(`urgent regression: "${task.name}"`, async ({ tracker }) => {
      await tracker.addTask(task.name, task.priority);

      const row = tracker.taskRow(task.name);
      await expect(row).toBeVisible();
      await expect(row).toContainText(task.label);
      await expect(tracker.rows).toHaveCount(6);
    });
  }
});
