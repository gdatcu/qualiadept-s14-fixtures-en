import { test, expect } from '@playwright/test';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

// S14 starting point: this is how every S13 file began
test.describe('Task Tracker – S13 suite, with beforeEach', () => {
  let tracker: TaskTrackerPage;

  test.beforeEach(async ({ page }) => {
    tracker = new TaskTrackerPage(page);
    await tracker.goto();
    await expect(tracker.rows).toHaveCount(5);
  });

  test('starts with the 5 initial tasks', async () => {
    await expect(tracker.taskRow('delectus aut autem')).toBeVisible();
    await expect(tracker.taskRow('et porro tempora')).toBeVisible();
  });

  test('adds a high-priority task', async () => {
    const name = 'Before: urgent task from beforeEach';
    await tracker.addTask(name, 'high');

    await expect(tracker.taskRow(name)).toContainText('Ridicată');
    await expect(tracker.rows).toHaveCount(6);
    await expect(tracker.taskInput).toHaveValue('');
    await expect(tracker.saveButton).toBeDisabled();
  });

  test('completes an initial task', async () => {
    const title = tracker.taskTitle('delectus aut autem');
    await tracker.completeTask('delectus aut autem');

    await expect(title).toContainClass('completed');
  });

  test('deletes an initial task', async () => {
    await tracker.deleteTask('et porro tempora');

    await expect(tracker.taskRow('et porro tempora')).toHaveCount(0);
    await expect(tracker.rows).toHaveCount(4);
  });
});

// Second group: the same setup, copied a second time
test.describe('Task Tracker – second S13 group', () => {
  let tracker: TaskTrackerPage;

  test.beforeEach(async ({ page }) => {
    tracker = new TaskTrackerPage(page);
    await tracker.goto();
    await expect(tracker.rows).toHaveCount(5);
  });

  test('adds a low-priority task', async () => {
    const name = 'Before: low-priority task';
    await tracker.addTask(name, 'low');

    await expect(tracker.taskRow(name)).toContainText('Scăzută');
    await expect(tracker.rows).toHaveCount(6);
  });
});
