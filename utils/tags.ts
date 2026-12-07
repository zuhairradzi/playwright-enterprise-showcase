/**
 * Tags live in the test title ("checkout works @smoke"), so they show up in
 * every report and `--grep @smoke` finds them. Data-driven tests take extra
 * tags from their data file; this turns them into a title ending:
 * ['@smoke'] -> ' @smoke', [] -> ''.
 */
export function titleTags(tags: readonly string[]): string {
  return tags.map((tag) => ` ${tag}`).join('');
}
