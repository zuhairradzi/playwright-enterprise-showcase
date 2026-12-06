/**
 * WHY: non-secret settings per environment live in code, so a URL change is
 * reviewed in a pull request like any other change. Secrets never go here:
 * they come from .env locally or from CI secrets (see config/env.ts).
 */
export const ENV_NAMES = ['dev', 'staging'] as const;
export type EnvName = (typeof ENV_NAMES)[number];

export interface EnvironmentSettings {
  UI_BASE_URL: string;
  API_BASE_URL: string;
  HYBRID_BASE_URL: string;
}

const publicPracticeSites: EnvironmentSettings = {
  UI_BASE_URL: 'https://www.saucedemo.com',
  API_BASE_URL: 'https://restful-booker.herokuapp.com',
  HYBRID_BASE_URL: 'https://automationintesting.online',
};

export const environments: Record<EnvName, EnvironmentSettings> = {
  dev: publicPracticeSites,
  // The public practice sites only have one environment, so staging points at
  // the same hosts. In a real project, only these URLs would change.
  staging: publicPracticeSites,
};
