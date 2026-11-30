### Design system

This app is built on [spartan/ui](https://spartan.ng): accessible, unstyled primitives from npm (`@spartan-ng/brain`) and styled Helm components that its CLI copies into `libs/ui/`, on Tailwind CSS. `design-system.json` lists what it brought into the app; the `spartan` skill in `.agents/skills/` knows the components and the CLI.

- **Library first:** compose UI from Helm components (`import { HlmButton } from '@spartan-ng/helm/button'`) before writing local markup. Add a missing one with `pnpm exec ng g @spartan-ng/cli:ui <name> --no-interactive`, then run `pnpm format`.
- **Copied code stays close to upstream:** `libs/ui/` is ignored by ESLint on purpose (`eslint.config.js`). Change a Helm component only for a reason and say so in the pull request; `pnpm exec ng g @spartan-ng/cli:healthcheck` reports what an upgrade breaks.
- **Tokens, not raw values:** `src/styles.scss` imports Tailwind and holds the theme tokens (`--background`, `--foreground`, `--border`, `--primary`, `--radius`, …). Component SCSS uses the tokens, templates may use the semantic utilities (`bg-background`, `text-muted-foreground`).
- **Dark mode:** the class `dark` on the root element switches the tokens.
