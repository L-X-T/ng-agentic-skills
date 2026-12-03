# OpenCode Instructions

Follow `../AGENTS.md` and the `../CODING_STANDARDS.md` it points to for the shared project rules. This file owns OpenCode model routing
and tool mechanics.

## Model routing – OpenCode

Use Claude Fable 5.2 as the orchestrator and Claude Opus 5.5 as the implementer. Fable plans,
designs, writes the brief, reviews, and reports to the user. All implementation goes to
`implement-opus`, including corrections after review; Fable does not patch the code itself.
This routing applies only to the OpenCode harness.

The `issue-to-pr` and `pr-babysitter` threads split by thread instead: the issue coordinator and the
PR babysitter run on Fable 5.2 at medium effort, every issue thread on Opus 5.5 at high effort. In
an issue thread the session model is the implementer and writes the change itself.

For an implementation request:

1. Fable inspects what it needs for the design and writes a self-contained brief: relevant
   files, exact behaviour and API, project constraints, and verification commands.
2. Launch `implement-opus` through the Task tool with that brief.
3. After a non-trivial change, launch `review-fable`, `review-gemini`, and `review-sol` in
   parallel with the same diff and review instructions. Fable merges and deduplicates their
   findings and verifies each one against the code.
4. Send concrete corrections back to `implement-opus` until the requested change is verified.
   If a finding needs a new user decision, report it rather than expanding the scope.

These three reviewers are the roster of the `review-council` skill: Claude Fable 5.2, Gemini 4
Neon and GPT-6.2 Sol. `review-fable` is a fresh subagent that never saw the conversation that wrote
the change, even though Fable orchestrates the session that wrote it; Opus takes no seat. For a
review-only request, launch the three reviewers and report the findings without implementing fixes.
Do not silently switch implementer models if Opus is unavailable; report that limitation to the user.

## Mechanics

- The project defaults in `opencode.json` select `github-copilot/claude-fable-5.2` for the
  session and the `build` agent. When using T3 Code, also select Fable 5.2 there; an explicit
  app selection overrides the project model default.
- `implement-opus` uses `github-copilot/claude-opus-5.5`. `explore` uses
  `github-copilot/gpt-6.2-astra`, `review-sol` uses `github-copilot/gpt-6.2-sol`,
  `review-gemini` uses `github-copilot/gemini-4-neon`;
  `review-fable` and `general` use `github-copilot/claude-fable-5.2`. All of them run natively
  through Copilot here, not through a vendor CLI.
- Bulk fact-finding goes to `explore`. Reserve `general` for questions requiring Fable-level
  judgement, never implementation or bulk exploration. Keep their conclusions in context,
  not their full transcripts.
- The Task tool takes the subagent name; its model comes from `opencode.json`. Never invent
  an undefined implementer or reviewer name.
- Keep implementation permissions on `implement-opus`; the reviewers report findings only
  and must not edit files or delegate further. Project verification and safety rules still
  apply. T3 Code can override main-session permission defaults, so do not treat them as
  proof that the main agent cannot edit.
- The user can address the configured subagents directly with `@implement-opus`,
  `@review-fable`, `@review-gemini`, and `@review-sol`.

## Ports are links – hard rule

Every mention of a local port or server in a reply is a full clickable URL (`http://localhost:4200/register`), never a bare `:4200` or `4200`. Applies to every mention, in every reply, including status lines and summaries. See the dev-server rules in `../AGENTS.md`.
