import { loadBoardCases } from '../src/data/boardCases';
import { expect, test } from '../src/fixtures';

const cases = loadBoardCases();
const projects = [...new Set(cases.map((c) => c.project))];
const toTag = (project: string): string => `@${project.toLowerCase().replace(/\s+/g, '-')}`;

for (const project of projects) {
  // The tag is built from the data (e.g. @web-application), so the lint rule cannot check it statically.
  // eslint-disable-next-line playwright/valid-test-tags
  test.describe(project, { tag: toTag(project) }, () => {
    for (const tc of cases.filter((c) => c.project === project)) {
      test(`${tc.id}: "${tc.task}" is in "${tc.column}" with tags [${tc.tags.join(', ')}]`, async ({
        boardPage,
      }) => {
        await test.step(`Open project "${tc.project}"`, async () => {
          await boardPage.openProject(tc.project);
        });

        const card = boardPage.card(tc.column, tc.task);

        await test.step(`"${tc.task}" is in the "${tc.column}" column`, async () => {
          await expect(card).toBeVisible();
        });

        await test.step(`Tags are exactly: ${tc.tags.join(', ')}`, async () => {
          await expect(boardPage.tags(card)).toHaveText(tc.tags);
        });
      });
    }
  });
}
