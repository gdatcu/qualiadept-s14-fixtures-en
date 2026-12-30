import { test, expect, type TaskData } from '../fixtures/date';

// The row with < and > stays for the local investigation (4.11, Ex. 3)
const withoutHtml = (task: TaskData) => !/[<>]/.test(task.name);

test('creates the tasks from the current data set', async ({
  tracker,
  data,
  dataSet,
}) => {
  const rows = data.filter(withoutHtml);

  for (const task of rows) {
    await test.step(`${dataSet}: ${task.name}`, async () => {
      await tracker.addTask(task.name, task.priority);

      const row = tracker.taskRow(task.name);
      await expect(row).toBeVisible();
      await expect(row).toContainText(task.label);
    });
  }

  await expect(tracker.rows).toHaveCount(5 + rows.length);
});

test('completes the current set and checks the report', async ({
  tracker,
  app,
  data,
  verify,
}) => {
  const rows = data.filter(withoutHtml);

  for (const task of rows) {
    await test.step(`completing "${task.name}"`, async () => {
      await tracker.addTask(task.name, task.priority);
      await expect(tracker.taskRow(task.name)).toBeVisible();
      await tracker.completeTask(task.name);
      await verify(task.name, { completed: true });
    });
  }

  const report = await app.openReport();
  await expect(report.total).toHaveText(`Total: ${5 + rows.length}`);
  await expect(report.done).toHaveText(`Finalizate: ${rows.length}`);
  await report.close();
});
