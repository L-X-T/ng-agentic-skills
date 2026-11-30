# Design systems

The design system of an app is replaceable: everything specific to it lives in one **overlay** folder, `assets/template/overlays/<id>/`, and the base template knows none of it. Paths are relative to the skill folder unless they name the app (`<app>`).

## Contents

- [The three design systems](#the-three-design-systems)
- [What is proven](#what-is-proven)
- [The overlay format](#the-overlay-format)
- [Replace the design system of an app](#replace-the-design-system-of-an-app)
- [Add a design system to this skill](#add-a-design-system-to-this-skill)

## The three design systems

| Id              | Design system                                    | How it gets into the app                                                                  | Styling            |
| --------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------- | ------------------ |
| `ng-components` | [ng-components](https://designsystem.angular.st) | npm package `@agentic-software/ng-components` with `ng-primitives` and `@angular/cdk`     | plain SCSS, tokens |
| `spartan`       | [spartan/ui](https://spartan.ng)                 | `@spartan-ng/brain` from npm, Helm components copied into `libs/ui/` by `@spartan-ng/cli` | Tailwind 4         |
| `zard`          | [Zard UI](https://zardui.com)                    | components copied into `src/app/shared/` by `zard-cli`                                    | Tailwind 4         |

### ng-components

The default. `src/styles.scss` imports the library's stylesheet once; components come from one entry point each (`@agentic-software/ng-components/button`). No setup command runs after `pnpm install`. The library is pre-1.0 and tested against one `ng-primitives` minor, so the overlay pins that minor (`~`); update the two together. Dark mode: `NgcThemeService`.

### spartan

After `pnpm install`, `@spartan-ng/cli:init` writes the Tailwind imports and the theme tokens into `src/styles.scss`, and `@spartan-ng/cli:ui` copies `button` and `card` into `libs/ui/` and adds their `@spartan-ng/helm/*` paths to `tsconfig.json`. The overlay brings `components.json` – without it the `ui` generator asks where to put the components, even with `--no-interactive` – and `.postcssrc.json`, because `init` does not wire Tailwind into the build. The copied Helm code is not linted: under this workspace's ESLint rules it has errors (the `hlm` selector prefix, `public` modifiers), which would block the pre-commit hook, so the overlay ignores `libs/ui/**` in `eslint.config.js`. The CLI's `.nx/` cache is ignored by Git. The `spartan` skill travels with this design system. Dark mode: the class `dark` on the root element.

### zard

After `pnpm install`, `zard-cli init` writes `components.json`, `.postcssrc.json`, the theme into `src/styles.css`, the `@/*` path into `tsconfig.json` and `provideZard()` into `src/app/app.config.ts`; `zard-cli add` copies `button`, `card` and `dark-mode` and puts an inline theme script into `src/index.html`. Three things to know:

- **The copied code is not linted.** Under this workspace's ESLint rules the code that `zard-cli` copies has errors (missing return types, shadowed names, unsorted imports), so the overlay ignores `src/app/shared/**` in `eslint.config.js`. The app's own code is linted as usual.
- **The CLI version is pinned** (`zard-cli@1.13.1` in `overlay.json` and in the app's `CODING_STANDARDS.md`), because it carries the components it copies. Raise it deliberately and run the verification.
- **The inline theme script** in `src/index.html` needs a nonce or a hash once the app sets a strict Content Security Policy.

The global stylesheet is plain CSS (`src/styles.css`): Tailwind 4 and Sass do not mix in one file. Component styles stay SCSS. Dark mode: `ZardDarkMode`.

## What is proven

`node scripts/verify-app-template.mjs` (from the repository root) creates one app per design system and runs, in each: `create-app.mjs --install`, `pnpm lint`, `pnpm exec eslint .` (every file, as the pre-commit hook lints what is staged), `pnpm format:check`, `pnpm build`, `pnpm test --watch=false` and `pnpm test:e2e --project=chromium` with a server Playwright starts on a free port. `overlay.json` carries the result as `status`:

- `verified` – every check passes. All three design systems are in this state, on the Angular major of this workspace.
- `recipe` – a documented recipe that is not proven. Set it, together with a sentence here on what failed and with which message, whenever a design system stops passing; `create-app.mjs --list` shows the status, and the skill tells the user before creating.

Not proven by the script: e2e in Firefox and WebKit (`--all-browsers` adds them once their browsers are installed), and the GitHub Actions workflow, which only runs on GitHub.

A CLI that starts pnpm without a shell (as `zard-cli` does) fails with `ENOEXEC` when the `pnpm` on the `PATH` is a launcher script without a shebang. `create-app.mjs --install` detects this and puts a wrapper in front of it for its own commands; a design-system command run by hand in such a shell needs a working `pnpm` itself.

## The overlay format

```text
overlays/<id>/
├── overlay.json           what the design system needs
├── coding-standards.md    the section "Design system" for the app's CODING_STANDARDS.md
└── files/                 copied over the base, stored names as in the base
```

`overlay.json`:

| Key                               | Meaning                                                                                           |
| --------------------------------- | ------------------------------------------------------------------------------------------------- |
| `title`, `docs`                   | name and documentation link                                                                       |
| `status`                          | `verified` or `recipe`, see above                                                                 |
| `dependencies`, `devDependencies` | merged into the app's `package.json`                                                              |
| `styles`                          | the global stylesheets for `angular.json`                                                         |
| `afterInstall`                    | the commands `--install` runs after `pnpm install`, in order, each one once                       |
| `generated`                       | paths those commands create, removed when the design system is replaced                           |
| `gitIgnores`, `lintIgnores`       | lines for `.gitignore` and ignore patterns for `eslint.config.js`                                 |
| `leftBehind`                      | what the commands wrote into shared files and a replacement cannot take back; printed for cleanup |

`files/` must hold what the base imports and the starter tests expect:

- `src/app/header/header.component.ts` exporting `HeaderComponent` (selector `tplprefix-header`): a `<header>` with the title and a button named _Dark mode_ that sets `aria-pressed` and changes the page background;
- `src/app/pages/home/home.component.ts` exporting `HomeComponent`: an `<h1>` with the title, a button named _Count up_ and the count in an element with `data-testid="count"`;
- the stylesheets named in `styles`.

`create-app.mjs` writes the overlay, with the list of copied files, into `<app>/design-system.json`. That record is what `--install` and `--replace` read.

## Replace the design system of an app

For an app this skill created (it has `design-system.json`):

```sh
node <skill>/scripts/create-app.mjs <app> --design-system <new-id> --replace
node <skill>/scripts/create-app.mjs <app> --install
```

`--replace` removes what the old overlay brought – its dependencies, its files, the paths its commands created, its skill – and applies the new overlay: dependencies, stylesheets, the starter shell, and the sections between the `design-system` marker lines in `CODING_STANDARDS.md`, `eslint.config.js` and `.gitignore`. Then:

1. Remove by hand what the script lists as _Remove by hand_ – lines the old design system's commands wrote into `tsconfig.json`, `src/app/app.config.ts` or `src/index.html`. Until then `pnpm build` can fail on an import that no longer resolves (`provideZard()` after leaving Zard UI).
2. Rebuild every screen that used the old components on the new ones. The header and the home page come back as the starter, so restore the app's own header and first screen from Git and port them.
3. Run the five checks of the skill's step 2.

_Done when_ no import of the old design system is left (`pnpm build` passes) and all five checks pass. Commit before replacing, so the step can be reviewed and undone.

## Add a design system to this skill

1. Copy the overlay that is closest – `ng-components` for an npm package, `spartan` or `zard` for a CLI that copies components – to `overlays/<id>/` and adapt `overlay.json`, `coding-standards.md` and `files/`. Find its commands by running them once in a scratch app under `/tmp`; they must run without a prompt.
2. Add the option to step 1 of `SKILL.md`, and its skill to `assets/skills.json` if it has one.
3. Run `node scripts/generate-app-template.mjs` (it aligns shared versions) and `node scripts/verify-app-template.mjs <id>`.

_Done when_ every check of the verification passes for the new id, or its `status` is `recipe` with the failure written down here.
