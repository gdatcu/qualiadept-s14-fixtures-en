// Modulul 14 – Data-Driven: același test, rulat pentru fiecare rând din tasks.json
// Completează TODO-urile 8–12. Șterge toate TODO-urile înainte de Submit!
import { test, expect } from '@playwright/test';
// TODO 8: importă test și expect din './fixtures', iar datele din './tasks.json'.
// TODO 9: descrie forma unui rând (name, priority: Priority, label) și tipizează datele.

test.describe('Task Tracker – un singur task, scris de mână', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
  });

  test('creează un task urgent', async ({ page }) => {
    await page.getByPlaceholder('ex: Testare validare login...').fill('Testare login cu date valide');
    await page.getByLabel('Prioritate', { exact: true }).selectOption('high');
    await page.getByRole('button', { name: 'Salvează', exact: true }).click();
    await expect(page.getByRole('listitem')).toHaveCount(6);
  });

  // TODO 10: un test generat pentru fiecare task din date (titlul conține numele task-ului).
  // TODO 11: în fiecare test: addTask, rândul vizibil, eticheta priorității, 6 rânduri.
  // TODO 12: testele primesc { tracker } din fixture – fără setup sau date scrise de mână.
});
