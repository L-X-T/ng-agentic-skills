# The template

How the app template of this skill is built and kept current. Paths are relative to the skill folder unless they start at the repository root (`/`).

## Layout

```text
assets/
├── skills.json                 the skills copied into every app, and the ones per design system
└── template/
    ├── base/                   the design-system-free app
    ├── overlays/<id>/          one folder per design system (see design-systems.md)
    ├── generated-files.json    the files of base/ that the generator owns
    └── eslint.config.js        keeps this repository's ESLint away from the template
```

`scripts/create-app.mjs` copies `base/`, then `overlays/<id>/files/` over it, and never anything else from `assets/template/`.

## Generated and hand-written files

**Generated – never edit by hand.** `/scripts/generate-app-template.mjs` writes every file listed in `assets/template/generated-files.json` from this repository: the guidance (`AGENTS.md`, `CODING_STANDARDS.md`, `style-guide/`, the per-agent pointer files, a minimal `.claude/CLAUDE.md`) and the tool configs (ESLint, Prettier, editorconfig, TypeScript, Playwright, the pre-commit hook, `.gitignore`, `.prettierignore`, `package.json`, `angular.json`). To change one of them, change its source in the repository or the transformation in the script, then regenerate.

The script strips what belongs to the workshop only – labs and chapters, the full-check script, model routing, the Figma section, the zone.js exception, server-side rendering, the table exercise – and renames the selector prefix and the project to the placeholders. Every transformation names a marker in the source:

- a marker that is missing stops the script with the name of the file and the marker;
- a workshop term that survives in an output file stops it too (the list `FORBIDDEN` in the script);
- a dependency of the repository that the script neither takes over nor leaves out by name stops it as well.

So a change to the sources shows up as a failing run, not as a stale template. The script also sets, in every `overlays/<id>/overlay.json`, the version of each package that this repository pins itself.

**Hand-written.** Everything else in `base/` – `src/`, `e2e/app.spec.ts`, `public/`, `_README.md`, `_pnpm-workspace.yaml`, `_github/workflows/ci.yml` – and the overlays.

## Stored names

Config files are stored under another name, so they never act on the repository this skill lives in: `_gitignore` would otherwise ignore files here, `_claude/CLAUDE.md` would be loaded as instructions, `_eslint.config.js` would lint the template. `create-app.mjs` gives them their real names from the map `STORED_NAMES`; a top-level entry that starts with `_` and is not in the map stops the script. The map covers the top level of `base/` and of an overlay's `files/` only.

## Placeholders

| Placeholder     | Filled with                                                         |
| --------------- | ------------------------------------------------------------------- |
| `tpl-app-name`  | the app name (kebab-case)                                           |
| `Tpl App Title` | the title                                                           |
| `tplprefix`     | the selector prefix, also used as the class prefix in the templates |

They are replaced in every file of the base and the overlay, and in the commands of `overlay.json`.

Three files carry a pair of marker lines, `design-system:start` and `design-system:end`: `CODING_STANDARDS.md` (the guidance of the design system), `eslint.config.js` (paths it needs ignored) and `.gitignore` (the same for Git). `create-app.mjs` replaces what is between them; the lines stay, so the design system can be replaced later.

## Commands

Run from the repository root. The generator reads `e2e/tsconfig.json` and `playwright.config.ts`, which exist
from the `demo` checkpoint of the workshop stack on – it cannot run on an earlier checkpoint:

```sh
node scripts/generate-app-template.mjs            # regenerate; a second run changes nothing
node scripts/generate-app-template.mjs --check    # write nothing, fail when a file would change
node scripts/verify-app-template.mjs              # prove every design system
node scripts/verify-app-template.mjs spartan      # prove one
```

`verify-app-template.mjs` creates one app per design system in a temporary folder under `/tmp`, installs it with `create-app.mjs --install` – the same path the skill takes – and runs lint, ESLint over every file (what the pre-commit hook may be handed), formatting check, build, unit tests and e2e. It prints one line per design system and check and exits 1 on any failure. E2e starts its own server on a free port through Playwright's managed startup and never uses `http://localhost:4200`; it runs in Chromium unless `--all-browsers` is given. `--keep` leaves the apps in place for a look.

After a change to the template, an overlay or one of the generated sources: regenerate, then verify.
