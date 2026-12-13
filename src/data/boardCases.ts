import { readFileSync } from 'node:fs';
import path from 'node:path';

/** Columns that exist on every project board. */
export const COLUMNS = ['To Do', 'In Progress', 'Review', 'Done'] as const;
export type Column = (typeof COLUMNS)[number];

/** One row of data/board-cases.json = one generated test. */
export interface BoardCase {
  id: string;
  project: string;
  task: string;
  column: Column;
  tags: string[];
}

const DEFAULT_CASES_FILE = path.join(process.cwd(), 'data', 'board-cases.json');

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

/**
 * Checks one raw JSON row and returns it typed, or throws a message that names
 * the row and the field, so a typo in the data fails at load time with a clear
 * reason instead of as a confusing locator timeout.
 */
function toBoardCase(raw: unknown, index: number): BoardCase {
  const where = `board case #${index + 1}`;
  if (typeof raw !== 'object' || raw === null) {
    throw new Error(`${where}: expected an object`);
  }
  const row = raw as Record<string, unknown>;

  for (const field of ['id', 'project', 'task', 'column'] as const) {
    if (!isNonEmptyString(row[field])) {
      throw new Error(`${where}: "${field}" must be a non-empty string`);
    }
  }
  if (!COLUMNS.includes(row.column as Column)) {
    throw new Error(
      `${where} (${String(row.id)}): column "${String(row.column)}" is not one of ${COLUMNS.join(', ')}`,
    );
  }
  if (!Array.isArray(row.tags) || row.tags.length === 0 || !row.tags.every(isNonEmptyString)) {
    throw new Error(`${where} (${String(row.id)}): "tags" must be a non-empty array of strings`);
  }

  return {
    id: row.id as string,
    project: row.project as string,
    task: row.task as string,
    column: row.column as Column,
    tags: row.tags as string[],
  };
}

/**
 * Loads the scenarios. CASES_FILE can point at another JSON file
 * (for example a smoke subset or another environment's data).
 */
export function loadBoardCases(file = process.env.CASES_FILE ?? DEFAULT_CASES_FILE): BoardCase[] {
  const parsed: unknown = JSON.parse(readFileSync(file, 'utf-8'));
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error(`${file}: expected a non-empty JSON array of board cases`);
  }

  const cases = parsed.map(toBoardCase);

  const ids = cases.map((c) => c.id);
  const duplicate = ids.find((id, i) => ids.indexOf(id) !== i);
  if (duplicate) {
    throw new Error(`${file}: duplicate test id "${duplicate}"`);
  }
  return cases;
}
