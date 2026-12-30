import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/saucedemo/LoginPage';
import type { InventoryPage } from '../pages/saucedemo/InventoryPage';

type SauceFixtures = {
  loginPage: LoginPage;
  inventory: InventoryPage;
};

export const test = base.extend<SauceFixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await use(loginPage);
  },

  inventory: async ({ loginPage }, use) => {
    // login() waits for the first product, then returns the inventory
    const inventory = await loginPage.login('standard_user');
    await use(inventory);
  },
});

export { expect };
