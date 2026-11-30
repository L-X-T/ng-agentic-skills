// The template is the source of other apps, not code of this repository: its selectors carry a placeholder prefix that
// this repository's ESLint rules reject. ESLint takes the config file nearest to a file, so this one keeps the
// repository's rules (and its pre-commit hook) away from everything below this folder. It is not copied into an app.
module.exports = [{ ignores: ['**'] }];
