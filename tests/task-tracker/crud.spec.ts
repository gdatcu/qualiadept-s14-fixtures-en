import { test, expect } from '../fixtures';

test.describe('Task Tracker – CRUD on fixtures', () => {
  test('completes an initial task and verifies it', async ({
    tracker,
    verify,
  }) => {
    await tracker.completeTask('et porro tempora');

    await verify('et porro tempora', {
      priority: 'Medie',
      completed: true,
    });
  });

  test('the task prepared by the fixture can be completed', async ({
    tracker,
    newTask,
    verify,
  }) => {
    await expect(tracker.rows).toHaveCount(6);
    await tracker.completeTask(newTask);

    await verify(newTask, { completed: true });
  });

  test('deletes a task created with a unique name', async ({
    tracker,
    uniqueName,
    verify,
  }) => {
    const name = uniqueName('To delete');
    await tracker.addTask(name, 'low');
    await verify(name, { priority: 'Scăzută' });

    await tracker.deleteTask(name);
    await expect(tracker.taskRow(name)).toHaveCount(0);
    await expect(tracker.rows).toHaveCount(5);
  });
});
