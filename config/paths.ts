/**
 * WHY: file paths shared by the config and the setup project. One constant
 * means the file the setup writes is always the file the tests read.
 */
import path from 'node:path';

// .auth/ is git-ignored: it holds a logged-in session, which counts as a secret.
export const STANDARD_USER_STATE = path.join(__dirname, '..', '.auth', 'standard-user.json');
