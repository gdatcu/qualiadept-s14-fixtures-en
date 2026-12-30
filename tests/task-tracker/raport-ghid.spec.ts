import { test, expect } from '../fixtures';

test.describe('Task Tracker – report and guide on fixtures', () => {
  test('the initial report counts 5 uncompleted tasks', async ({
    report,
  }) => {
    await expect(report.heading).toBeVisible();
    await expect(report.total).toHaveText('Total: 5');
    await expect(report.done).toHaveText('Finalizate: 0');
  });

  test('the report opened after checking counts the task', async ({ app }) => {
    await app.completeTask('delectus aut autem');
    await expect(app.reportLink).toHaveAttribute(
      'href',
      'raport.html?total=5&finalizate=1',
    );

    const report = await app.openReport();
    await expect(report.done).toHaveText('Finalizate: 1');
    await report.close();
  });

  test('the quick guide confirms it was read', async ({ app }) => {
    await expect(app.guide.heading).toBeVisible();
    await expect(app.guide.status).toBeHidden();

    await app.guide.acknowledge();
    await expect(app.guide.status).toHaveText('Ghid citit ✓');
    await expect(app.guide.ackButton).toBeDisabled();
  });
});
