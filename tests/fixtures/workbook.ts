import { test as base } from './date';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

export { expect } from './date';

type WorkbookFixtures = {
  trackerWb: TaskTrackerPage;
  invalidName: (value: string) => Promise<void>;
};

export const test = base.extend<WorkbookFixtures>({
  // The M14 homework shape: setup, await use, no teardown
  trackerWb: async ({ page }, use) => {
    const tracker = new TaskTrackerPage(page);
    await tracker.goto();
    await use(tracker);
  },

  // Function fixture, like verify: the test only calls it
  invalidName: async ({ tracker }, use) => {
    await use(async (value) => {
      await base.step(`Type the invalid name "${value}"`, async () => {
        await tracker.taskInput.fill('Temporary text');
        await tracker.taskInput.fill(value);
      });
    });
  },
});
