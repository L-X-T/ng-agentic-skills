---
name: ng-app-generator
description: Generate a new, standalone Angular app in a folder the user names – this workspace's stack (zoneless Angular, pnpm, ESLint, Prettier, Vitest, Playwright, GitHub Actions), its coding standards, style guide and agent skills, on one of three design systems (ng-components, spartan/ui, Zard UI), green before the first screen. Use when the user wants to create, scaffold, generate or start a new Angular app or project, or to replace the design system of an app this skill created. For any other existing app use ng-refactor or ng-migrate.
license: MIT
metadata:
  author: Alexander Thalhammer
  version: '1.0'
---

# Angular app generator

Creates a **new** Angular app from this skill's template: a design-system-free **base**, the **overlay** of one design system, and the curated skills from the folders next to this one. The app is **green** – lint, formatting check, build, unit tests, e2e – before its first screen is built.

Paths are relative to the folder of this `SKILL.md` (`<skill>`), unless they name the app (`<app>`).

**New apps only.** For an app that already exists, stop and point to `ng-refactor` (restructure it) or `ng-migrate` (move it to current Angular APIs). The one exception is the design system of an app this skill created: [references/design-systems.md](references/design-systems.md) replaces it.

## What the app gets

- **Stack:** Angular and TypeScript at this workspace's versions, zoneless, client-side rendering, pnpm, ESLint, Prettier, husky with lint-staged, Vitest, Playwright, and a GitHub Actions workflow that runs all checks on pull requests.
- **Guidance:** `AGENTS.md`, `CODING_STANDARDS.md`, `style-guide/` and the per-agent pointer files, generated from this workspace.
- **Design system:** dependencies, global styles, the starter shell (header with a dark-mode button, home page with a card) and a section in `CODING_STANDARDS.md`.
- **Skills:** the list in `assets/skills.json`, copied into `<app>/.agents/skills/`. A skill that is missing next to this one is reported and skipped.

## Process

### 1. Ask

Ask once with the question tool, every option filled in with a suggestion from the request:

- **Design system** – run `node <skill>/scripts/create-app.mjs --list` for the current set and offer it in this order:
  1. `ng-components` (recommended) – an npm package with plain SCSS, no Tailwind.
  2. `spartan` – spartan/ui: components copied in by its CLI, on Tailwind.
  3. `zard` – Zard UI: components copied in by its CLI, on Tailwind.
- **Folder** – where the app goes. It must not exist yet or be empty, and it lies outside this repository; suggest a folder named after the app next to it.
- **App name** – kebab-case, for `package.json`, `angular.json` and the build output (e.g. `orders-app`).
- **Title** – the name in the header, the page heading and the browser tab.
- **Selector prefix** – lowercase letters and digits, for the app's components and directives; suggest `app`.

A design system whose status in the list is `recipe` is not proven by `scripts/verify-app-template.mjs`: say so in the option and read its section in [references/design-systems.md](references/design-systems.md) before creating.

_Done when_ all five values are confirmed.

### 2. Create

```sh
node <skill>/scripts/create-app.mjs <app> --name <app-name> --title "<Title>" --prefix <prefix> --design-system <id>
git -C <app> init
node <skill>/scripts/create-app.mjs <app> --install
```

The first command copies base and overlay, gives the stored config files their real names and fills in the placeholders. `--install` runs `pnpm install`, the design system's own setup commands and `pnpm format`; when one of them fails it stops and names it, and a second run skips the setup commands that already ran. Never copy the template by hand and never run the design system's commands from memory – both are in the overlay.

Then run the checks in `<app>`:

```sh
pnpm lint
pnpm format:check
pnpm build
pnpm test --watch=false
PLAYWRIGHT_START_SERVER=1 PLAYWRIGHT_TEST_BASE_URL=http://localhost:<free port> pnpm test:e2e --project=chromium
```

E2e starts its own server through Playwright on a port you checked to be free – never on `http://localhost:4200`, which belongs to the user. Drop `--project=chromium` once `pnpm exec playwright install` has fetched every browser of the config.

_Done when_ all five checks pass in the new app before any screen is added. A failing check is fixed in the app; when its cause is the template, say so and name the file.

### 3. Build the screens

1. Read `<app>/CODING_STANDARDS.md` – its section _Design system_ names the components, the tokens and how to add a component – and the style guide for each file type you touch.
2. Map every screen to components of the design system before writing markup. Load the app's own skills where they fit: `ng-forms`, `ng-data-access`, `ng-signal-store`, `ng-styling`, `ng-accessibility`, `ng-testing`.
3. Each screen is a page component in `src/app/pages/<page>/` with a `loadComponent` route in `src/app/app.routes.ts`; shared navigation goes into `src/app/header/`.
4. Replace the starter home page with the first screen. `e2e/app.spec.ts` tests the starter: adapt each test to the screen that replaces it, and keep one test for the title and one for dark mode.
5. Give every screen an e2e spec for what the user does there, and unit tests for its logic.

_Done when_ every screen the user asked for has a route, is reachable from the shell, and has its tests.

### 4. Verify

Run the five checks of step 2 again. Then look at every screen in a browser: start the dev server as the app's `AGENTS.md` allows – `pnpm start --port <port>` on a free port of your own, `http://localhost:4200` only when the user says so – and check the console for errors, light and dark mode, and keyboard access.

_Done when_ all five checks pass and every screen was seen. Report the folder, the design system, the checks with their results, and the link to the running app. If a check could not run, give the exact reason and the command that is still open.

## Reference

- [references/design-systems.md](references/design-systems.md) – the three design systems and what is proven for each, the overlay format, replacing the design system of an app, adding a design system to this skill.
- [references/template.md](references/template.md) – how the template is built: generated and hand-written files, stored names, placeholders, and the two scripts that regenerate and prove it.
