/**
 * WHY: tests ask for a user by ROLE ("standard", "lockedOut"), not by typing
 * credentials. Usernames are test data (test-data/users.json); the password
 * is a secret and only ever comes from .env or CI secrets.
 */
import { z } from 'zod';
import { secret } from '../config/env';
import { loadJson } from './loaders/data-file.loader';

const commonFields = {
  username: z.string().min(1),
  description: z.string().min(1),
  enabled: z.boolean().default(true), // lets an environment switch a user off
  tags: z.array(z.string().startsWith('@')).default([]),
};

const userSchema = z.discriminatedUnion('outcome', [
  z.object({ ...commonFields, outcome: z.literal('logged-in') }),
  z.object({ ...commonFields, outcome: z.literal('refused'), error: z.string().min(1) }),
]);

export type SauceUser = z.infer<typeof userSchema>;

export interface Credentials {
  username: string;
  password: string;
}

const usersByRole = loadJson('users.json', z.record(z.string(), userSchema));

/** Every enabled user for the current ENV, with its role name. */
export const sauceUsers = Object.entries(usersByRole)
  .filter(([, user]) => user.enabled)
  .map(([role, user]) => ({ role, ...user }));

export function credentialsFor(role: string): Credentials {
  const user = usersByRole[role];
  if (!user) throw new Error(`No user with role "${role}" in test-data/users.json`);
  return { username: user.username, password: secret('SAUCE_PASSWORD') };
}
