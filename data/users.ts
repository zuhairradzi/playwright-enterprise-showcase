/**
 * WHY: tests ask for a user by ROLE ("standard", "locked out"), not by typing
 * credentials. Passwords come from config/env.ts, never from source code.
 * Functions, not constants: a secret is only read when a test needs it.
 */
import { secret } from '../config/env';

export interface Credentials {
  username: string;
  password: string;
}

export const sauceUsers = {
  standard: (): Credentials => ({
    username: secret('SAUCE_USERNAME'),
    password: secret('SAUCE_PASSWORD'),
  }),
  // A built-in Sauce Demo account that is always locked out. The username is
  // public; the password is the shared demo password from .env.
  lockedOut: (): Credentials => ({
    username: 'locked_out_user',
    password: secret('SAUCE_PASSWORD'),
  }),
};
