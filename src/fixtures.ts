import { test as base } from '@playwright/test';
import { env } from './config/env';
import { BoardPage } from './pages/BoardPage';
import { LoginPage } from './pages/LoginPage';

type Fixtures = {
  loginPage: LoginPage;
  /** A board page for a user who is already logged in. */
  boardPage: BoardPage;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  boardPage: async ({ page, loginPage }, use) => {
    await test.step('Log in to the demo app', async () => {
      await loginPage.goto();
      await loginPage.login(env.username, env.password);
    });
    await use(new BoardPage(page));
  },
});

export { expect } from '@playwright/test';
