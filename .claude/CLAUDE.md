# Claude Instructions

Follow `../AGENTS.md` and the `../CODING_STANDARDS.md` it points to for the shared project rules. This file owns Claude Code model routing
and tool mechanics.

## Model routing – Claude Code

Use Claude Fable 5.2 as the session model. Fable plans, designs, investigates, orchestrates and
reports to the user. Implementation and fixes go to Claude Opus 5.5, via the Agent tool with
`model: 'opus'` and a self-contained brief: relevant files, exact behaviour, project constraints
and verification commands. Do not delegate implementation to a GPT or Gemini model. This routing
applies only to the Claude Code harness.

The `issue-to-pr` and `pr-babysitter` threads split by thread instead: the issue coordinator and the
PR babysitter run on Fable 5.2 at medium effort, every issue thread on Opus 5.5 at high effort. In
an issue thread the session model is the implementer and writes the change itself.

### Reviews when requested

This is the roster of the `review-council` skill. When that skill runs, or the user asks for a
three-model review, run these three independent reviewers in parallel – a plain `code-review`
stays with one reviewer:

- Claude Fable 5.2, via the Agent tool with `model: 'fable'`. Fable orchestrates, but this seat is
  a fresh agent that never saw the conversation that wrote the change.
- Gemini 4 Neon, as described below.
- GPT-6.2 Sol, via the Codex CLI in read-only mode as described below.

Opus 5.5 wrote the change, so it takes no seat.

Give all reviewers the same diff, scope, project rules, and review instructions. They report
findings only; they must not edit files or launch further agents. For each finding require
severity (must/should/nit), file:line, a concrete defect, and a failure scenario.

Fable merges and deduplicates the reports and verifies findings against the code before
reporting them. A review request does not authorize applying its findings. When the user
asks for fixes, Fable briefs Opus, which implements them. Normal implementation still runs the
project's required checks, but does not automatically launch this three-model review.

### Sol review mechanics

Run Sol directly from Bash, with the model and read-only sandbox explicitly selected:

```shell
codex exec -m gpt-6.2-sol -s read-only -C <repo-root> -o <unique-report-file-in-/tmp> -
```

Pass the self-contained review prompt through stdin. Include the repository root, absolute
paths, the same review instructions as the Claude reviewers, and exactly which diff to
review: uncommitted changes, a branch comparison, or a specified commit. Embed the diff
when it cannot be recovered from that checkout.

Use a unique report file and run the command in the background alongside the other
reviewers. Read the final report when it finishes. If a wrapper or connection fails, check
whether the Codex process is still running before retrying. Do not rely on the global Codex
model default or a global Codex wrapper, whose model and execution mode can differ.
Never use `--dangerously-bypass-approvals-and-sandbox`.

The Sol review prompt must forbid file edits, fixes, Git state changes, dev servers, and
package installs. It should inspect the supplied diff and report findings, not run formatting
or implementation commands.

### Gemini review mechanics

Run Gemini 4 Neon as a child agent when the app around Claude Code offers one – in T3 Code a
delegated task on the Antigravity provider with the model `gemini-4-neon`. Without such an app,
use the Gemini CLI in non-interactive mode with the model named explicitly. Either way it gets
the same self-contained prompt and the same prohibitions as Sol. If neither is available,
report the missing seat – never replace it silently with another model.

## Ports are links – hard rule

Every mention of a local port or server in a reply is a full clickable URL (`http://localhost:4200/register`), never a bare `:4200` or `4200`. Applies to every mention, in every reply, including status lines and summaries. See the dev-server rules in `../AGENTS.md`.
