import { test, expect } from '../fixtures/date';
import type { Priority } from '../pages/TaskTrackerPage';

type TaskRow = { name: string; priority: Priority; label: string };

const tasks: TaskRow[] = [
  { name: 'Loop: CSV import', priority: 'high', label: 'Ridicată' },
  { name: 'Loop: status filter', priority: 'medium', label: 'Medie' },
  { name: 'Loop: automatic archiving', priority: 'low', label: 'Scăzută' },
];

for (const task of tasks) {
  test(`creates "${task.name}" (${task.label})`, async ({ tracker }) => {
    await tracker.addTask(task.name, task.priority);

    const row = tracker.taskRow(task.name);
    await expect(row).toBeVisible();
    await expect(row).toContainText(task.label);
    await expect(tracker.rows).toHaveCount(6);
  });
}

tasks.forEach(({ name, priority }) => {
  test(`completes "${name}" after creation`, async ({ tracker, verify }) => {
    await tracker.addTask(name, priority);
    await expect(tracker.taskRow(name)).toBeVisible();

    await tracker.completeTask(name);
    await verify(name, { completed: true });
  });
});
