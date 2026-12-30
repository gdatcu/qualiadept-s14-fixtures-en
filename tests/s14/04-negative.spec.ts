import { test, expect } from '../fixtures/date';
import negative from '../data/negative.json';

interface NegativeCase {
  testCase: string;
  value: string;
}

const testCases: NegativeCase[] = negative;

test.describe('Validation – invalid names from negative.json', () => {
  for (const row of testCases) {
    test(`rejects the name: ${row.testCase}`, async ({ tracker }) => {
      await tracker.taskInput.fill('Temporary text');
      await tracker.taskInput.fill(row.value);

      await expect(tracker.errorMessage).toBeVisible();
      await expect(tracker.saveButton).toBeDisabled();
      await expect(tracker.rows).toHaveCount(5);
    });
  }
});

test.describe('Validation – recovery after an invalid name', () => {
  for (const row of testCases) {
    test(`error gone after: ${row.testCase}`, async ({ tracker }) => {
      await tracker.taskInput.fill('Temporary text');
      await tracker.taskInput.fill(row.value);
      await expect(tracker.errorMessage).toBeVisible();

      await tracker.taskInput.fill('Valid name after an error');
      await expect(tracker.errorMessage).toBeHidden();
      await expect(tracker.saveButton).toBeEnabled();
    });
  }
});
