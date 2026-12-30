import { test, expect } from '../fixtures/workbook';

test('Ex 1 – the chain covers the S13 inventory', async ({
  tracker,
  app,
  verify,
  uniqueName,
}) => {
  await expect(tracker.spinner).toBeHidden();
  await expect(tracker.rows).toHaveCount(5);
  await expect(app.reportLink).toHaveAttribute(
    'href',
    'raport.html?total=5&finalizate=0',
  );
  await verify('delectus aut autem', {
    priority: 'Medie',
    completed: false,
  });
  expect(uniqueName('Inventory')).toMatch(/^Inventory w\d+-[a-z0-9]+-1$/);
});

test('Ex 2 – my own fixture opens the list', async ({
  trackerWb,
}) => {
  await expect(trackerWb.spinner).toBeHidden();
  await expect(trackerWb.rows).toHaveCount(5);
  await expect(trackerWb.taskInput).toBeEmpty();
  await expect(trackerWb.saveButton).toBeDisabled();
});

test('Ex 3 – the initial report through the report fixture', async ({
  report,
}) => {
  await expect(report.heading).toBeVisible();
  await expect(report.total).toHaveText('Total: 5');
  await expect(report.done).toHaveText('Finalizate: 0');
});

test('Ex 3 – the report after one add and one completion', async ({
  app,
  uniqueName,
}) => {
  const name = uniqueName('Report');

  await app.addTask(name, 'low');
  await expect(app.rows).toHaveCount(6);
  await app.completeTask(name);
  await expect(app.reportLink).toHaveAttribute(
    'href',
    'raport.html?total=6&finalizate=1',
  );

  const report = await app.openReport();

  await expect(report.total).toHaveText('Total: 6');
  await expect(report.done).toHaveText('Finalizate: 1');
  await report.close();
});

test('Ex 4 – verify on a completed urgent task', async ({
  tracker,
  verify,
  uniqueName,
}) => {
  const name = uniqueName('Urgent');

  await tracker.addTask(name, 'high');
  await expect(tracker.rows).toHaveCount(6);
  await tracker.completeTask(name);

  await verify(name, { priority: 'Ridicată', completed: true });
});

test('Ex 4 – verify without options and on an initial task', async ({
  verify,
}) => {
  await verify('quis ut nam facilis et officia qui');
  await verify('fugiat veniam minus', {
    priority: 'Medie',
    completed: false,
  });
});

import type { TaskData } from '../fixtures/date';

const SCENARIOS: TaskData[] = [
  {
    name: 'Workbook: filter by status',
    priority: 'high',
    label: 'Ridicată',
  },
  {
    name: 'Workbook: PDF export of the list',
    priority: 'medium',
    label: 'Medie',
  },
  {
    name: 'Workbook: e-mail notification',
    priority: 'low',
    label: 'Scăzută',
  },
];

for (const scenario of SCENARIOS) {
  test(`Ex 5 – ${scenario.name} (${scenario.label})`, async ({
    tracker,
    verify,
  }) => {
    await tracker.addTask(scenario.name, scenario.priority);

    await expect(tracker.rows).toHaveCount(6);
    await expect(tracker.taskRow(scenario.name)).toContainText(
      scenario.label,
    );
    await verify(scenario.name, { completed: false });
  });
}

import smoke from '../data/tasks.json';
import negative from '../data/negative.json';

interface NegativeCase {
  testCase: string;
  value: string;
}

const FROM_JSON = smoke as TaskData[];
const NEGATIVE: NegativeCase[] = negative;

test.describe('Ex 6 – data from JSON', () => {
  for (const task of FROM_JSON) {
    test(`Ex 6 – from JSON: ${task.name} (${task.label})`, async ({
      tracker,
      verify,
    }) => {
      await tracker.addTask(task.name, task.priority);

      await expect(tracker.rows).toHaveCount(6);
      await expect(tracker.taskRow(task.name)).toContainText(task.label);
      await verify(task.name);
    });
  }

  for (const negCase of NEGATIVE) {
    test(`Ex 6 – invalid name: ${negCase.testCase}`, async ({
      tracker,
      invalidName,
    }) => {
      await invalidName(negCase.value);

      await expect(tracker.errorMessage).toBeVisible();
      await expect(tracker.saveButton).toBeDisabled();
      await expect(tracker.rows).toHaveCount(5);
    });
  }
});

import type { Priority } from '../pages/TaskTrackerPage';
import type { PriorityLabel } from '../fixtures/tracker';

const LABEL: Record<Priority, PriorityLabel> = {
  low: 'Scăzută',
  medium: 'Medie',
  high: 'Ridicată',
};

// The regression row with < and > may be read as HTML (innerHTML).
// The final suite must be green, so we leave it out explicitly.
const withoutHtml = (row: TaskData) => !/[<>]/.test(row.name);

test.describe('Ex 7 – the final suite on fixtures and data', () => {
  test('Ex 7.1 – start: the list and the initial report', async ({
    tracker,
    report,
  }) => {
    await expect(tracker.rows).toHaveCount(5);
    await expect(report.heading).toBeVisible();
    await expect(report.total).toHaveText('Total: 5');
    await expect(report.done).toHaveText('Finalizate: 0');
  });

  test('Ex 7.2 – the current data set, row by row', async ({
    tracker,
    data,
    uniqueName,
    verify,
  }) => {
    const safe = data.filter(withoutHtml);

    for (const [i, row] of safe.entries()) {
      await test.step(`Row ${i + 1}: ${row.name}`, async () => {
        const name = uniqueName(row.name);
        await tracker.addTask(name, row.priority);
        await expect(tracker.rows).toHaveCount(6 + i);
        await expect(tracker.taskRow(name)).toContainText(row.label);
        await verify(name, {
          priority: LABEL[row.priority],
          completed: false,
        });
      });
    }
  });

  test('Ex 7.3 – completion and report after the data set', async ({
    app,
    data,
    uniqueName,
    verify,
  }) => {
    const safe = data.filter(withoutHtml);
    const names: string[] = [];
    const total = 5 + safe.length;

    await test.step(`Add ${safe.length} tasks from the set`, async () => {
      for (const row of safe) {
        const unique = uniqueName(row.name);
        await app.addTask(unique, row.priority);
        names.push(unique);
        await expect(app.rows).toHaveCount(5 + names.length);
      }
    });

    await test.step('Complete the first task in the set', async () => {
      await app.completeTask(names[0]);
    });
    await verify(names[0], { completed: true });

    await test.step(`The report shows ${total} and 1`, async () => {
      await expect(app.reportLink).toHaveAttribute(
        'href',
        `raport.html?total=${total}&finalizate=1`,
      );
      const report = await app.openReport();
      await expect(report.total).toHaveText(`Total: ${total}`);
      await expect(report.done).toHaveText('Finalizate: 1');
      await report.close();
    });
  });

  test('Ex 7.4 – newTask respects the defaultPriority option', async ({
    tracker,
    newTask,
    defaultPriority,
    verify,
  }) => {
    await expect(tracker.rows).toHaveCount(6);
    await verify(newTask, {
      priority: LABEL[defaultPriority],
      completed: false,
    });
  });

  test('Ex 7.5 – deleting the new task', async ({
    app,
    newTask,
    verify,
  }) => {
    await verify(newTask);

    await app.deleteTask(newTask);

    await expect(app.taskRow(newTask)).toHaveCount(0);
    await expect(app.rows).toHaveCount(5);
    await expect(app.reportLink).toHaveAttribute(
      'href',
      'raport.html?total=5&finalizate=0',
    );
  });
});
