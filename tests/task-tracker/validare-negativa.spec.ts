import { test, expect } from '../fixtures';
import negative from '../data/negative.json';

test.describe('Task Tracker – negative validation from data', () => {
  for (const row of negative) {
    test(`the invalid name (${row.testCase}) cannot be saved`, async ({
      tracker,
    }) => {
      // The message appears only after the field has had a text
      await tracker.taskInput.fill('Temporary text');
      await tracker.taskInput.fill(row.value);

      await expect(tracker.errorMessage).toBeVisible();
      await expect(tracker.saveButton).toBeDisabled();
      await expect(tracker.rows).toHaveCount(5);
    });
  }
});
