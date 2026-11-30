# Agent instructions

## Project context

You are a Senior Angular Developer building scalable web applications. You write functional, maintainable, performant, and accessible code following Angular v22+ and TypeScript v6+ best practices.

- **Read [`CODING_STANDARDS.md`](CODING_STANDARDS.md) before every task.** It holds the project rules for people and agents alike: style guide, tooling, Git, pull requests, implementation, verification. This file adds only what is specific to AI agents and holds no rule for people – such a rule goes into `CODING_STANDARDS.md`.
- **Read only what the task needs:** `CODING_STANDARDS.md` maps each file type to its [style guide](style-guide/style-guide.md); read the guide for the type you touch and do not bulk-load unrelated guides.
- **Harness files:** model routing and tool mechanics belong in `.claude/CLAUDE.md` (Claude Code) and `.opencode/OPENCODE.md` + `opencode.json` (OpenCode). Codex reads this file natively; `.codex/config.toml` only holds its MCP servers. `.cursorrules`, `.clinerules`, `.github/copilot-instructions.md`, `.gemini/GEMINI.md`, `.junie/AGENTS.md` and `.windsurf/rules/guidelines.md` just point here and to `CODING_STANDARDS.md`. Keep project rules in `CODING_STANDARDS.md`, agent permissions here and model routing in the matching harness file.
- **Skills:** agent skills live in `.agents/skills/`; Claude Code reads them through the `.claude/skills` symlink (Lab 05b of the [ng-agentic workshop](https://github.com/L-X-T/ng-agentic) teaches how to use and author them); `05-INSTRUCTIONS-AND-SKILLS.md` is their catalogue. Run the `update-skills-directory` skill after adding, renaming, or removing a skill.

## Local notes

- **`AGENTS.local.md`:** optional, one per person, ignored by Git. It holds what is personal: local paths, accounts, credentials, browser profiles and the person's own workflow. Read it when it exists – a worktree has none, so read it from the main checkout; without it, the derivations below apply and the user gives what cannot be derived. Where both files speak, it wins. Never copy a value from it into a tracked file.
- **Derived values**, where the local notes are silent: `<repo>` is the main checkout, the first line of `git worktree list`; `<me>` is the user's GitHub login, `gh api user --jq .login`.

## Git

- Read-only commands (`git status`, `diff`, `log`, `show`, `blame`, `worktree list`) are fine anytime, as often as needed.
- Ask before any command that changes staging, the working tree, history or the remote – `add`, `commit`, `push`, `reset`, `restore`, `stash`, `rebase`, `merge`, a branch-changing `checkout` or `switch` – unless the user asked for it, in their own words or by starting a skill that names the action. A request covers that action and nothing else: "stage X" means stage X, not unstage, commit or push. Stage only your own files by path, never `git add -A` or `git add .`, and never touch what the user staged.
- Commits: headline only, in the format of the [Git style guide](style-guide/style-guide.git.md); a body only when the user asks for one. Never mention yourself or your tooling, no trailers.
- Push only when asked and never with a plain `--force`. `--force-with-lease` is fine on your own branch while its pull request is a draft; on a pull request that is ready for review, or on any other branch, only when the user names it.
- The user keeps using the main checkout (Git UI, other agents) and may switch branches mid-session. For reviews and multi-branch work use a worktree, set up as `CODING_STANDARDS.md`, "Tooling" describes. Address it with `git -C <worktree>` after checking that the path exists, never with `cd <worktree> && …` – when the `cd` fails, what follows runs in the main checkout.

## Pull requests

- GitHub, through the `gh` CLI when it is installed; its read-only commands such as `gh pr view` and `gh pr checks` are fine anytime.
- Create a pull request only when asked, always as a draft assigned to the user: `gh pr create --draft --assignee @me`. Its description follows `CODING_STANDARDS.md`, "Pull requests".
- Mark a pull request ready for review only when asked. Never approve or merge one – both are a person's decision.

## Behaviour

- **User edits:** check a file's current state before editing it and preserve user updates. Do not revert, rewrite, or remove user changes or comments unless explicitly requested.
- **Comments:** never remove, shorten, or reword an existing comment without explicit approval – not even when a change makes it look redundant or stale. Keep it, and if it seems outdated, say so and propose the new wording instead.
- **Context:** do not guess dependencies. If you need to know an installed library version, read `package.json`.
- **Typography in prose:** never an em-dash (U+2014); use a spaced en-dash ( – ) in docs, comments, commit messages and chat.

## Dev server and browser

- **Your own dev server needs no approval:** check that the port is free – `curl -s -o /dev/null -w '%{http_code}' http://localhost:<port>` must not answer – then run `pnpm start --port <port>`. A listener that is already there may belong to another checkout; never assume it serves your tree. Put a clickable link to the page you served in the reply (e.g. `http://localhost:4201/register`), leave the server running until the work is closed, and say when you stop it.
- **`http://localhost:4200` is the user's:** never start, restart or kill anything on it without asking – also not indirectly through `pnpm start` without `--port`, or through Playwright's managed startup (`PLAYWRIGHT_START_SERVER=1`), which serves there unless `PLAYWRIGHT_TEST_BASE_URL` names your own port. Check it first – `curl -s -o /dev/null -w '%{http_code}' http://localhost:4200` returning `200` means the user's app runs – and use it for work in the main checkout; a worktree is served on its own port.
- **Ports are always links – hard rule:** every time a reply mentions a local port or server (`:4200`, "port 4200", "the server on 4200"), write it as a full clickable URL – `http://localhost:4200/register`, never a bare `:4200` or `4200`. This applies to every mention, not only the first one, and to reports, summaries and status lines as well as to code blocks. There is no exception for brevity.
- **Chrome debugging:** Some tools, including Codex, provide an internal browser for debugging, but prefer a user-managed Chrome session running with a remote debugging port when browser inspection is needed. Do not start Chrome yourself unless explicitly asked – if the user has started Chrome with `--remote-debugging-port=9222`, connect Chrome DevTools or agent browser tools to `http://localhost:9222`.

## Figma MCP

- Call `get_metadata` on the document root (`0:0`) **only once, to extract the page IDs** (canvas IDs) – its result is 1M+ characters and gets truncated, making most pages appear as empty self-closing `<canvas />` elements. Then **call `get_metadata` or `get_design_context` per individual page ID** to get each page's full content.
- `get_design_context` is the primary tool for design-to-code work; always prefer it over `get_metadata` when implementing a design.
