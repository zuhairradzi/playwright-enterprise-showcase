/**
 * WHY: one typed, validated source of truth for every URL and secret.
 * Tests import `env` instead of reading process.env, so a missing or
 * misspelled setting fails fast with a clear message, before any browser opens.
 *
 * Precedence (highest wins): real environment variables (CI secrets)
 *   > .env.<ENV> > .env > defaults in config/environments.ts
 */
import { config as loadDotenv } from 'dotenv';
import { z } from 'zod';
import { ENV_NAMES, environments } from './environments';

const envName = z.enum(ENV_NAMES).safeParse(process.env.ENV ?? 'dev').data;
if (!envName) {
  throw new Error(`Unknown ENV "${process.env.ENV}". Use one of: ${ENV_NAMES.join(', ')}.`);
}

// dotenv never overwrites a variable that is already set, so CI secrets win.
loadDotenv({ path: [`.env.${envName}`, '.env'], quiet: true });

// An empty value in .env ("SAUCE_PASSWORD=") counts as "not set".
const optionalSecret = z.preprocess(
  (value) => (value === '' ? undefined : value),
  z.string().optional(),
);

const envSchema = z.object({
  ENV: z.enum(ENV_NAMES),
  UI_BASE_URL: z.url(),
  API_BASE_URL: z.url(),
  HYBRID_BASE_URL: z.url(),
  // Secrets are optional at load time so the smoke suite runs on a fresh clone.
  // A test that needs one calls secret('NAME') and gets a clear error if it is missing.
  SAUCE_USERNAME: optionalSecret,
  SAUCE_PASSWORD: optionalSecret,
  BOOKER_USERNAME: optionalSecret,
  BOOKER_PASSWORD: optionalSecret,
  PLATFORM_ADMIN_USERNAME: optionalSecret,
  PLATFORM_ADMIN_PASSWORD: optionalSecret,
});

export type Env = z.infer<typeof envSchema>;

const parsed = envSchema.safeParse({ ...environments[envName], ...process.env, ENV: envName });
if (!parsed.success) {
  throw new Error(`Invalid test configuration:\n${z.prettifyError(parsed.error)}`);
}

export const env: Readonly<Env> = Object.freeze(parsed.data);

type SecretName =
  | 'SAUCE_USERNAME'
  | 'SAUCE_PASSWORD'
  | 'BOOKER_USERNAME'
  | 'BOOKER_PASSWORD'
  | 'PLATFORM_ADMIN_USERNAME'
  | 'PLATFORM_ADMIN_PASSWORD';

/** Returns a secret, or fails the test with instructions on how to provide it. */
export function secret(name: SecretName): string {
  const value = env[name];
  if (!value) {
    throw new Error(
      `Missing secret ${name}. Locally: copy .env.example to .env and fill it in. ` +
        'In CI: add it as a repository secret.',
    );
  }
  return value;
}
