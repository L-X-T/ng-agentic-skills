# Coding Standards

How we work on this repository: the tooling, the path through Git and pull requests, the rules specific to this codebase and the checks every change passes. They apply to everyone who works on it – developers and AI agents alike.

**Coding standards and style guide serve two different purposes.** These coding standards are the entry point: the working agreement on one page. The [style guide](style-guide/style-guide.md) is the detailed reference behind it: one guide per file type and topic, each with Do and Don't lists. Where both cover a topic, this file states the rule in short and links to the guide. The two must never disagree – a change to one updates the other in the same pull request.

What concerns only AI agents – what they may do on their own in Git, with pull requests and with dev servers – is in [`AGENTS.md`](AGENTS.md).

## Contents

- [Style guide](#style-guide)
- [Tooling](#tooling)
- [Git](#git)
- [Pull requests](#pull-requests)
- [Implementation](#implementation)
- [Verification](#verification)

## Style guide

`style-guide/` is the source of truth for code conventions and overrides generic skill examples and general Angular guidance. Before editing a file, read only the guide for its type; do not bulk-load unrelated guides.

- [Angular baseline](style-guide/style-guide.md) – component and Angular coding conventions.
- [TypeScript](style-guide/style-guide.ts.md) – `.ts` files and TypeScript patterns.
- [HTML templates](style-guide/style-guide.html.md) – Angular templates and template accessibility.
- [SCSS](style-guide/style-guide.scss.md) – component styles, selectors, tokens, and layout.
- [Accessibility](style-guide/style-guide.a11y.md) – semantic HTML, keyboard behavior, ARIA, and WCAG checks.
- [Security](style-guide/style-guide.security.md) – untrusted input, sanitization, CSP, and authorization.
- [Testing](style-guide/style-guide.spec.md) – unit and e2e test conventions.
- [NPM packages](style-guide/style-guide.npm.md) – dependency and package changes.
- [Git](style-guide/style-guide.git.md) – branch, commit, and review workflow.
- [Markdown](style-guide/style-guide.md.md) – documentation and Markdown edits.

## Tooling

- **pnpm only:** this workspace uses pnpm – the exact version is pinned in `package.json#packageManager`. Never run `npm install`, `npm add` or `yarn`, not even for one-off tasks or in subagents; use `pnpm` / `pnpm exec` / `pnpm dlx` instead. `pnpm-lock.yaml` is the only lockfile – a stray `package-lock.json` or `yarn.lock` is junk, delete it.
- **Formatting:** run Prettier on every file a change touches before it is finished (`pnpm format` covers the workspace, or `pnpm exec prettier --write <files>` for a targeted pass) so formatting drift never lands as noise in a later commit. Markdown tables are the usual offender – editing a cell de-aligns the whole table. The pre-commit hook (husky and lint-staged) covers the staged files.
- **Worktrees:** parallel and multi-branch work happens in a worktree next to the repository (`git worktree add ../tpl-app-name-worktree-<topic> <branch>`), not in a second clone. A worktree gets its own `node_modules`: run `pnpm install --frozen-lockfile` there – pnpm links the packages from its store, and the `prepare` script installs the pre-commit hook – or copy the folder from the main checkout (on macOS `cp -cR <repo>/node_modules <worktree>/node_modules`, then `pnpm exec husky`). Never symlink it: an install in a symlinked worktree rewrites the main checkout's `node_modules`.

## Git

Branch names, the commit format and the commit types are in the [Git style guide](style-guide/style-guide.git.md): a branch is `feature/short-description` or `fix/short-description`, prefixed with the issue number when there is one (`feature/1234-booking-filter`); a commit headline is `type(scope): summary`.

## Pull requests

- **Draft first:** a pull request starts as a draft and is marked ready for review when its author considers it done. The description names the issue it closes (`Closes #1234`) and states in one or two sentences the problem and how it is solved – no list of touched files or tests.
- **Draft or ready:** the moment a pull request leaves draft decides how a correction is committed. While it is a draft, a correction is amended or fixed up into the commit it belongs to and pushed with `--force-with-lease`. Once it is ready for review, nothing is amended or fixed up any more: review findings get new commits, so the reviewer can continue from the last commit they saw. Rebasing onto the target branch stays fine when the pull request conflicts with it.
- **Review:** a person reviews, approves and merges. Agent reviews prepare that review, they never replace it.

The same rules are in the [Git style guide](style-guide/style-guide.git.md).

## Implementation

- **Simplicity:** strict, inference-friendly TypeScript (no `any`, precise types, let inference work – annotations only where they add safety or docs); small functions with intention-revealing names, but bias hard toward simplicity: no speculative abstraction, no layers for their own sake, colocate code with its use, prefer code that is easy to delete over code that is easy to extend.
- **File generation:** a new component gets `.ts`, `.html` and `.scss` files; a new service gets only `.ts`. Do not generate placeholder `.spec.ts` files as part of the scaffold – tests are written deliberately, when the task calls for them and a test setup exists (see [Verification](#verification)).
- **Minimal diffs:** prefer minimal diffs. Do not modify unrelated files.
- **Scope of fixes:** when fixing a bug, keep the change as local as possible – change the minimum needed. Do not bundle opportunistic refactors, restructuring, or "while I'm here" cleanups into a fix. A worthwhile refactor is surfaced as a suggestion or follow-up and applied only when it is asked for.
- **No defensive additions:** no `| null | undefined` widening, no CSS property, no guard without an observed need. When unsure, remove it and look – toggling a CSS rule in DevTools or building without the type takes seconds.
- **Comments:** write new comments short and precise, explaining the non-obvious "why", not the "what". Prefer a single line; avoid multi-line block comments unless truly necessary.

### Angular and TypeScript

The style guides own the general conventions (strict TypeScript, no `any`, signals, `OnPush`, control flow, DI, forms, a11y). The rules below are the ones the guides do not cover:

- **No hardcoded layout values:** Never assume fixed pixel sizes for dynamically sized elements (chips, tags, badges, etc.). Always measure actual rendered dimensions via `offsetWidth`/`offsetHeight`/`getBoundingClientRect()` and account for CSS `gap`, `padding`, and `flex-shrink` behavior.
- **Attribute order in templates:** the category order in `style-guide/style-guide.html.md` is enforced as an ESLint error (`@angular-eslint/template/attributes-order`).
- **Templates:** no arrow functions in templates, and no globals such as `new Date()` – templates cannot see them; move the logic into the component class.

<!-- design-system:start -->
<!-- design-system:end -->

## Verification

A change is done when these checks pass. Run them on the final files; repair and verification are separate operations.

- **Lint:** `pnpm lint` runs ESLint (`ng lint`) over the workspace. Zero errors and no new warnings before declaring a task done; do not rely on IDE hints alone. Read the lint summary as well as its exit status – warnings are findings even when the command succeeds.
- **Type-check:** lint does not type-check. After code changes run `pnpm build`; it is the only step that type-checks templates under the strict compiler options.
- **Unit tests:** Vitest via `pnpm test --watch=false` (`--watch=false` makes the run terminate instead of entering watch mode). Check for a Vitest setup first; if none is found, do not write or modify `.spec.ts` files.
- **E2E:** Playwright, when `playwright.config.ts` exists: `pnpm test:e2e` runs against a running app – `http://localhost:4200` by default, another one through `PLAYWRIGHT_TEST_BASE_URL`; `PLAYWRIGHT_START_SERVER=1` lets Playwright start the app itself. If no Playwright setup is found, do not write, use, or generate Playwright tests; if no Cypress setup is found, do not write, use, or generate Cypress tests.
- **Formatting check:** `pnpm format:check` (Prettier) fails on any unformatted file. The pull request workflow in `.github/workflows/ci.yml` runs it together with lint, build, unit tests and e2e.
