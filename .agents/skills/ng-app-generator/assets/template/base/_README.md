# Tpl App Title

An Angular app: zoneless, rendered in the browser, with pnpm, ESLint, Prettier, Vitest and Playwright.

## Getting started

```sh
pnpm install
pnpm start
```

The app runs on [http://localhost:4200](http://localhost:4200). Coding agents start a dev server only as [AGENTS.md](AGENTS.md) describes.

## Scripts

| Script                    | What it does                                                          |
| ------------------------- | --------------------------------------------------------------------- |
| `pnpm start`              | serve the app with live reload                                        |
| `pnpm build`              | production build into `dist/`, the only step that type-checks         |
| `pnpm lint`               | ESLint over `src/`                                                    |
| `pnpm format`             | format every file with Prettier                                       |
| `pnpm format:check`       | fail on any unformatted file                                          |
| `pnpm test --watch=false` | unit tests (Vitest)                                                   |
| `pnpm test:e2e`           | e2e tests (Playwright) against a running app, Chromium/Firefox/WebKit |

`PLAYWRIGHT_START_SERVER=1` lets Playwright start the app itself, `PLAYWRIGHT_TEST_BASE_URL` names the address. `pnpm exec playwright install` fetches the browsers once. The pull request workflow in `.github/workflows/ci.yml` runs every check.

## Documentation

- [Coding standards](CODING_STANDARDS.md) – tooling, Git, pull requests, implementation, the design system, verification
- [Style guide](style-guide/style-guide.md) – the rules per file type and topic
- [AGENTS.md](AGENTS.md) – what concerns AI coding agents only
- `design-system.json` – what the design system brought into the app; `.agents/skills/` – the agent skills
