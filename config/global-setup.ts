/**
 * Runs once before all tests. Allure appends to allure-results/, so without
 * this, results from yesterday's run would show up in today's report.
 */
import { rmSync } from 'node:fs';

export default function globalSetup(): void {
  rmSync('allure-results', { recursive: true, force: true });
}
