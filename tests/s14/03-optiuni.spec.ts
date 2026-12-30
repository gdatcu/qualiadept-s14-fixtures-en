import { test, expect } from '../fixtures/avansate';
import type { Priority } from '../pages/TaskTrackerPage';
import type { PriorityLabel } from '../fixtures/tracker';

const LABEL: Record<Priority, PriorityLabel> = {
  low: 'Scăzută',
  medium: 'Medie',
  high: 'Ridicată',
};

test.describe('3.3 the option from the project', () => {
  test('newTask uses the priority from the project', async ({
    tracker,
    newTask,
    defaultPriority,
    verify,
  }) => {
    // verify compares both data-priority and the displayed label
    await verify(newTask, {
      priority: LABEL[defaultPriority],
      completed: false,
    });
    await expect(tracker.rows).toHaveCount(6);
  });
});

test.describe('3.3 the option overridden with test.use', () => {
  test.use({ defaultPriority: 'high' });

  test('newTask becomes urgent in this describe', async ({
    newTask,
    defaultPriority,
    verify,
  }) => {
    expect(defaultPriority).toBe('high');
    await verify(newTask, { priority: 'Ridicată' });
  });
});

test.describe('Exercise 3.3 – low priority', () => {
  test.use({ defaultPriority: 'low' });

  test('newTask with low priority', async ({ newTask, verify }) => {
    await verify(newTask, { priority: 'Scăzută', completed: false });
  });

  test.describe('back to the value from the config', () => {
    test.use({ defaultPriority: undefined });

    test('newTask goes back to the project priority', async ({
      newTask,
      defaultPriority,
      verify,
    }) => {
      expect(defaultPriority).not.toBe('low');
      await verify(newTask, { priority: LABEL[defaultPriority] });
    });
  });
});
