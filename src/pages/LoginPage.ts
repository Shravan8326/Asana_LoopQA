import { expect, type Locator, type Page } from '@playwright/test';

export class LoginPage {
  private readonly username: Locator;
  private readonly password: Locator;
  private readonly signInButton: Locator;
  private readonly logoutButton: Locator;

  constructor(private readonly page: Page) {
    this.username = page.locator('#username');
    this.password = page.locator('#password');
    this.signInButton = page.getByRole('button', { name: 'Sign in' });
    this.logoutButton = page.getByRole('button', { name: 'Logout' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  /** Signs in and waits until the app shell is shown, so callers start from a known state. */
  async login(username: string, password: string): Promise<void> {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.signInButton.click();
    await expect(this.logoutButton, 'login should open the project board').toBeVisible();
  }
}
