import { expect, type Locator, type Page } from '@playwright/test';

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * The Kanban board after login.
 *
 * DOM it relies on (the app has no test ids):
 *   sidebar     -> project names
 *   <header>    -> heading with the open project's name
 *   <main>      -> columns; each column is the parent of its <h2> ("To Do (2)")
 *   card        -> parent of its <h3> title; its first <div> child holds the tag <span>s
 */
export class BoardPage {
  private readonly sidebar: Locator;
  private readonly header: Locator;
  private readonly board: Locator;

  constructor(page: Page) {
    this.sidebar = page.locator('#root > div > div').first();
    this.header = page.locator('header');
    this.board = page.locator('main');
  }

  /** Opens a project from the sidebar and waits until its board is the one shown. */
  async openProject(name: string): Promise<void> {
    await this.sidebar.getByText(name, { exact: true }).click();
    await expect(this.header.getByRole('heading', { name, exact: true })).toBeVisible();
  }

  /** A column, found by its heading. The heading also shows a count, e.g. "To Do (2)". */
  column(name: string): Locator {
    const heading = this.board.getByRole('heading', {
      level: 2,
      name: new RegExp(`^${escapeRegExp(name)}\\b`),
    });
    return heading.locator('xpath=..');
  }

  /** A task card, looked up only inside the given column. */
  card(column: string, title: string): Locator {
    return this.column(column)
      .getByRole('heading', { level: 3, name: title, exact: true })
      .locator('xpath=..');
  }

  /** The tag pills on a card, in the order they are shown. */
  tags(card: Locator): Locator {
    return card.locator(':scope > div').first().locator(':scope > span');
  }
}
