/**
 * WHY a loader: tests never open files themselves. Every data file goes
 * through here, so each one is
 *   1. found in one place (test-data/),
 *   2. overridden per environment (test-data/env/<ENV>/),
 *   3. validated with zod: a typo in a data file fails with the file name,
 *      not as a confusing test failure ten minutes later.
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'csv-parse/sync';
import { z } from 'zod';
import { env } from '../../config/env';

const TEST_DATA_DIR = path.join(__dirname, '..', '..', 'test-data');

function readFile(fileName: string): { base: string; override?: string } {
  const basePath = path.join(TEST_DATA_DIR, fileName);
  const overridePath = path.join(TEST_DATA_DIR, 'env', env.ENV, fileName);
  return {
    base: readFileSync(basePath, 'utf8'),
    override: existsSync(overridePath) ? readFileSync(overridePath, 'utf8') : undefined,
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Override wins; nested objects are merged key by key; arrays are replaced. */
function deepMerge(base: unknown, override: unknown): unknown {
  if (!isPlainObject(base) || !isPlainObject(override)) return override;
  const merged: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(override)) {
    merged[key] = key in base ? deepMerge(base[key], value) : value;
  }
  return merged;
}

function validate<T>(fileName: string, schema: z.ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(
      `Invalid test data in ${fileName} (ENV=${env.ENV}):\n${z.prettifyError(result.error)}`,
    );
  }
  return result.data;
}

/** JSON: the environment file is MERGED into the base file. */
export function loadJson<T>(fileName: string, schema: z.ZodType<T>): T {
  const { base, override } = readFile(fileName);
  const data: unknown = JSON.parse(base);
  return validate(fileName, schema, override ? deepMerge(data, JSON.parse(override)) : data);
}

/** CSV: the environment file REPLACES the base file (rows have no keys to merge on). */
export function loadCsv<T>(fileName: string, rowSchema: z.ZodType<T>): T[] {
  const { base, override } = readFile(fileName);
  const rows: unknown = parse(override ?? base, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });
  return validate(fileName, z.array(rowSchema).min(1), rows);
}
