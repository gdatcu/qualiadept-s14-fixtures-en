import { test, expect } from '../fixtures';

test.describe('Task Tracker – smoke on fixtures', () => {
  test('the list starts with the 5 initial tasks', async ({
    tracker,
  }) => {
    await expect(tracker.spinner).toBeHidden();
    await expect(tracker.rows).toHaveCount(5);
  });

  test('the first initial task is Medie and unchecked', async ({
    verify,
  }) => {
    await verify('delectus aut autem', {
      priority: 'Medie',
      completed: false,
    });
  });

  test('the form starts empty, with the Medie priority', async ({
    tracker,
  }) => {
    await expect(tracker.taskInput).toHaveValue('');
    await expect(tracker.prioritySelect).toHaveValue('medium');
    await expect(tracker.saveButton).toBeDisabled();
  });
});
