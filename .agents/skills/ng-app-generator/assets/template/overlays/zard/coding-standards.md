### Design system

This app is built on [Zard UI](https://zardui.com): components that its CLI copies into `src/app/shared/`, on Tailwind CSS, class-variance-authority and the Angular CDK. `design-system.json` lists what it brought into the app.

- **Library first:** compose UI from the copied components (`import { ZardButtonComponent } from '@/shared/components/button'`) before writing local markup. Add a missing one with `pnpm dlx zard-cli@1.13.1 add <name> --yes --no-interactive`, then run `pnpm format`.
- **Copied code stays close to upstream:** `src/app/shared/` is ignored by ESLint on purpose (`eslint.config.js`). Change a copied component only for a reason and say so in the pull request; adding it again with `--overwrite` brings back the upstream version.
- **Tokens, not raw values:** `src/styles.css` imports Tailwind and holds the theme tokens (`--background`, `--foreground`, `--border`, `--primary`, `--radius`, …); it stays plain CSS, because Tailwind 4 and Sass do not mix in one file. Component SCSS uses the tokens, templates may use the semantic utilities (`bg-background`, `text-muted-foreground`).
- **Dark mode:** `ZardDarkMode` (`@/shared/services/dark-mode`) switches and remembers the mode; the inline script in `src/index.html` applies it before the first paint.
