// WHY: format and lint only the files in this commit, so the hook takes seconds.
// Like Spotless "apply" in Java projects: fixable problems are fixed and re-staged;
// anything left (a real lint error) blocks the commit.
export default {
  '*.ts': ['eslint --fix --max-warnings=0', 'prettier --write'],
  '*.{mjs,json,md,yml,yaml}': 'prettier --write',
};
