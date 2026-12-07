// WHY: lint rules turn team habits into automatic checks, so code review
// can focus on test design instead of "you forgot an await".
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettier from 'eslint-config-prettier';
import playwright from 'eslint-plugin-playwright';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores([
    'node_modules/',
    'playwright-report/',
    'blob-report/',
    'test-results/',
    'allure-results/',
    'allure-report/',
    'reports/',
    '.features-gen/',
  ]),

  js.configs.recommended,

  // Type-aware rules: e.g. no-floating-promises catches a missing `await`.
  tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },

  // Test-specific rules: no hard waits, no .only / .skip left behind.
  {
    files: ['tests/**/*.ts', 'features/**/*.ts'],
    extends: [playwright.configs['flat/recommended']],
    rules: {
      'playwright/no-wait-for-timeout': 'error',
      'playwright/no-skipped-test': 'error',
      'playwright/no-focused-test': 'error',
      // Tests read settings through config/env.ts, never straight from process.env.
      'no-restricted-properties': [
        'error',
        { object: 'process', property: 'env', message: 'Import { env } from config/env.ts.' },
      ],
    },
  },

  // Gherkin steps are test bodies too: teach the Playwright rules that
  // Given/When/Then work like test(), so expect() inside them is allowed.
  {
    files: ['features/steps/**/*.ts'],
    settings: { playwright: { globalAliases: { test: ['Given', 'When', 'Then'] } } },
    // Given and When steps arrange and act; only Then steps assert, by design.
    rules: { 'playwright/expect-expect': 'off' },
  },

  // Specs get pages and API clients through fixtures, so they import test/expect from fixtures/.
  {
    files: ['tests/**/*.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@playwright/test',
              message:
                'Import { test, expect } from fixtures/*.fixtures.ts: pages and clients come from fixtures.',
              allowTypeImports: true,
            },
          ],
        },
      ],
    },
  },

  // Plain JS config files are not part of the TypeScript project.
  { files: ['**/*.mjs'], extends: [tseslint.configs.disableTypeChecked] },

  // Must be last: switches off style rules that Prettier owns.
  prettier,
);
