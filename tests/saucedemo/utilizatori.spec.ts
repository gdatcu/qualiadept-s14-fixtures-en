import { test, expect } from '../fixtures/saucedemo';
import type { SauceUser } from '../pages/saucedemo/LoginPage';
import users from '../data/utilizatori.json';

interface UserData {
  testCase: string;
  user: SauceUser;
  password?: string;
  result: 'inventory' | 'locked' | 'login';
}

const rows = users as UserData[];
const withResult = (result: UserData['result']) =>
  rows.filter((row) => row.result === result);

test.describe('SauceDemo – login from utilizatori.json', () => {
  for (const row of withResult('inventory')) {
    test(`${row.testCase} (${row.user}) reaches the inventory`, async ({
      loginPage,
    }) => {
      const inventory = await loginPage.login(row.user);
      await expect(inventory.product('Sauce Labs Backpack')).toBeVisible();
    });
  }

  for (const row of withResult('locked')) {
    test(`${row.testCase} (${row.user}) sees the locked out message`, async ({
      loginPage,
    }) => {
      await loginPage.submit(row.user, row.password);
      await expect(loginPage.errorMessage).toBeVisible();
    });
  }

  for (const row of withResult('login')) {
    test(`${row.testCase} (${row.user}) stays on login`, async ({
      loginPage,
    }) => {
      await loginPage.submit(row.user, row.password);
      await expect(loginPage.loginButton).toBeVisible();
    });
  }
});

test.describe('SauceDemo – the inventory fixture', () => {
  test('the inventory shows the backpack', async ({ inventory }) => {
    await expect(inventory.product('Sauce Labs Backpack')).toBeVisible();
  });

  test('the added backpack lights up the cart badge', async ({
    inventory,
  }) => {
    await inventory.addToCart('Sauce Labs Backpack');

    await expect(inventory.removeButton('Sauce Labs Backpack')).toBeVisible();
    await expect(inventory.cartBadge).toHaveText('1');
  });

  test('sorting by price ascending starts with 7.99', async ({
    inventory,
  }) => {
    await inventory.sortBy('Price (low to high)');
    await expect(inventory.firstItem).toContainText('$7.99');
  });
});
