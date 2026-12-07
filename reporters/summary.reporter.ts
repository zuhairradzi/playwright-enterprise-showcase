/**
 * WHY a summary reporter: after a run of 80+ tests you want three answers in
 * five seconds: did it pass, what failed, where are the reports. The list
 * reporter scrolls those answers away; this prints them last.
 * On GitHub Actions the same summary is written to the job summary page.
 */
import { appendFileSync } from 'node:fs';
import path from 'node:path';
import type { FullConfig, FullResult, Reporter, Suite, TestCase } from '@playwright/test/reporter';

// Error messages carry terminal colour codes: noise in a summary or a CI page.
// eslint-disable-next-line no-control-regex -- matching the ESC character is the point
const stripColours = (text: string): string => text.replace(/\u001b\[[0-9;]*m/g, '');

const SMOKE_BUDGET_MS = 3 * 60_000; // house rule: smoke must finish under 3 minutes

export default class SummaryReporter implements Reporter {
  private config!: FullConfig;
  private suite!: Suite;

  onBegin(config: FullConfig, suite: Suite): void {
    this.config = config;
    this.suite = suite;
  }

  onEnd(result: FullResult): void {
    const tests = this.suite.allTests();
    const count = (outcome: ReturnType<TestCase['outcome']>) =>
      tests.filter((test) => test.outcome() === outcome).length;
    const failed = tests.filter((test) => test.outcome() === 'unexpected');
    const minutes = (result.duration / 60_000).toFixed(1);

    const lines = [
      '',
      `── Summary: ${result.status.toUpperCase()} in ${minutes} min ──────────────────`,
      `${tests.length} tests · ${count('expected')} passed · ${failed.length} failed · ` +
        `${count('flaky')} flaky · ${count('skipped')} skipped`,
      ...failed.map((test) => {
        const location = `${path.basename(test.location.file)}:${test.location.line}`;
        const project = test.parent.project()?.name ?? '';
        const error = stripColours(test.results.at(-1)?.error?.message ?? '').split('\n')[0];
        return `  ✘ [${project}] ${test.title} (${location})\n      ${error}`;
      }),
    ];

    const isSmokeRun = this.config.grep.toString().includes('@smoke');
    if (isSmokeRun && result.duration > SMOKE_BUDGET_MS) {
      lines.push(`  ⚠ Smoke took ${minutes} min: over the 3-minute budget for PR checks.`);
    }

    lines.push(
      'Reports: npm run report (HTML) · npm run report:allure (Allure) · reports/junit.xml (CI)',
      '',
    );
    console.log(lines.join('\n'));

    if (process.env.GITHUB_STEP_SUMMARY) {
      appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\`\`\`\n${lines.join('\n')}\n\`\`\`\n`);
    }
  }

  printsToStdio(): boolean {
    return false; // the list/dot reporter still prints live progress
  }
}
