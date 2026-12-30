import { test as base } from './tracker';
import type { Priority } from '../pages/TaskTrackerPage';

export { expect } from './tracker';

export type AdvancedOptions = {
  defaultPriority: Priority;
};

type AdvancedFixtures = {
  uniqueName: (prefix: string) => string;
  newTask: string;
  consoleErrors: string[];
};

type WorkerFixtures = {
  runId: string;
};

export const test = base.extend<
  AdvancedOptions & AdvancedFixtures,
  WorkerFixtures
>({
  defaultPriority: ['medium', { option: true }],

  runId: [
    async ({}, use, workerInfo) => {
      const id = Date.now().toString(36);
      await use(`w${workerInfo.workerIndex}-${id}`);
    },
    { scope: 'worker' },
  ],

  uniqueName: async ({ runId }, use) => {
    let counter = 0;
    await use((prefix) => `${prefix} ${runId}-${++counter}`);
  },

  newTask: [
    async ({ tracker, uniqueName, defaultPriority }, use) => {
      const name = uniqueName('Task');
      await tracker.addTask(name, defaultPriority);
      await tracker.taskRow(name).waitFor();
      await use(name);
    },
    { title: 'new task with the default priority' },
  ],

  consoleErrors: [
    async ({ page }, use, testInfo) => {
      const errors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });
      page.on('pageerror', (error) => errors.push(error.message));
      await use(errors);
      if (errors.length > 0) {
        await testInfo.attach('console-errors.txt', {
          body: errors.join('\n'),
          contentType: 'text/plain',
        });
      }
    },
    { auto: true, box: true },
  ],
});
