import type { ImportPlan, PlannedRow } from "./csvImport";

/** How many rows with problems the preview lists (the rest are counted). */
export const MAX_ISSUE_ROWS = 30;

/**
 * The rows of a plan that have something to tell: an error, a cell left out,
 * or a repeated book.
 *
 * @param plan - What `planImport` or `planBooks` worked out.
 * @returns Those rows, in the order of the file.
 */
export function rowsWithIssues(plan: ImportPlan): PlannedRow[] {
  return plan.rows.filter(
    (row) => row.errors.length > 0 || row.warnings.length > 0 || row.duplicate,
  );
}
