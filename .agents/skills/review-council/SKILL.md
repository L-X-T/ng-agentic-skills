---
name: review-council
description: Council review of a branch before its first push – three independent reviewers on the three models the harness file names (by default Claude Fable 5.2, Gemini 4 Neon and GPT-6.2 Sol) review and score the same diff in parallel; the findings are merged and verified against the code, the user decides fix or decline per finding, accepted fixes are folded into the branch, and rounds repeat until no must or should is open. Use when the user says "council", asks for a three-model or multi-model review of a branch or pull request, and as the review step of issue-to-pr, where its coordinator convenes it. For a quick single-reviewer check of current, staged or last-commit work use code-review instead.
license: MIT
metadata:
  author: Alexander Thalhammer
  version: '1.1'
---

# Review council

Three reviewers, one verdict: prepare, convene, verify, decide, fix, repeat, record. The project rules live in `CODING_STANDARDS.md` and `AGENTS.md`; point the council there, do not restate them. [code-review](../code-review/SKILL.md) is the everyday check with one reviewer; the council is the gate before a branch is pushed for the first time, on every path (`CODING_STANDARDS.md`, "Pull requests").

Placeholders: `<repo>` is the main checkout (`AGENTS.md`, "Local notes"), `<worktree>` the branch's path as `git -C <repo> worktree list` reports it, `<base>` the branch the pull request targets – for a branch stacked on another one, that parent branch. Review a worktree, not the main checkout – the user may switch branches there mid-review; a branch without one gets a detached worktree first (`CODING_STANDARDS.md`, "Tooling").

**Who convenes:** never the thread that wrote the change. For an issue, the coordinator thread of [issue-to-pr](../issue-to-pr/SKILL.md) convenes (step A2): the user decides the findings there, and the accepted ones go back to the issue thread, which fixes them. A council the user asks for directly is convened by the thread they ask. Where this file says "fix", a convener that did not write the change sends the findings to the thread that did. A single session without threads convenes itself and says so. The convener merges and verifies – it is not a member and gives no score.

## The council

The roster is the harness file's: three reviewers, each with a model, an effort level and the way it runs – a subagent, a delegated child, or a CLI in read-only mode (`.claude/CLAUDE.md`, "Reviews when requested"; `.opencode/OPENCODE.md`). Different models find different things, so three seats on three models is the point. The default roster is Claude Fable 5.2, Gemini 4 Neon and GPT-6.2 Sol; the implementer takes no seat. The Fable seat is a fresh agent like the other two – it never saw the conversation that wrote the change, even when Fable orchestrates that conversation.

- **No roster in the harness file:** three subagents of the session model, and the reply says that all scores come from one model.
- **The user names other members:** use those.
- **A member cannot be reached:** report it. Never replace it silently with another model.

Every member is a fresh agent that gets the brief of step 2 and never the conversation that wrote the change. A delegated child or a CLI gets no parent history either: give it absolute paths, and embed the diff when its checkout cannot recover it. A delegated child inherits the session's permissions, not a read-only sandbox, so the brief's prohibitions are what keeps it read-only. A CLI member gets its model named explicitly – never the CLI's default. Read each member's full report, not the summary a delegate tool returns, which is often only its last message.

## 1. Prepare

Fix what you already know is wrong before the council sits: open reviewer comments, failing checks, known defects. The council gets the updated code, not a list of things to rediscover.

```sh
git -C <worktree> fetch origin <base>
BASE=$(git -C <worktree> merge-base origin/<base> HEAD)
git -C <worktree> diff "$BASE" HEAD
git -C <worktree> status --porcelain
```

The change is that diff; when `status` shows uncommitted changes, include them and say so. State the intent in one sentence from the issue and what is out of scope. Run the checks of `CODING_STANDARDS.md`, "Verification" first when they have not run on this diff.

_Done when_ base SHA, diff command, intent and out-of-scope are written down and the checks are green on this diff.

## 2. Convene

Start all three members in one message so they run in parallel. All three get the same self-contained brief: the reviewer template of the code-review skill, [code-reviewer.md](../code-review/references/code-reviewer.md), filled in for the scope "Merge or PR range", plus the council's additions:

- repository root, worktree path, base SHA and the exact diff command;
- the paths of `AGENTS.md` and `CODING_STANDARDS.md`;
- review only: no edits, no Git writes, no dev servers, no package installs, no further agents;
- look for **defects** (bugs, broken callers, accessibility or theme regressions) and **spec fit** (does the diff do what the issue asks and nothing more);
- severity: `must` = the intended case is wrong (the template's Critical); `should` = a real defect a user will hit within the issue's scope (Important); `nit` = everything else (Minor);
- each finding: severity, `file:line`, the defect, a concrete failure scenario;
- any check `CODING_STANDARDS.md` asks reviewers to make for this project – a miss is at least a `should`;
- first line of the report: `SCORE: <n>/10` for the change as it stands.

A member that blocks reports within the same message; a member that runs as a delegated child or in the background wakes the thread when it finishes. Check the blocking reports against the code, end the turn and merge on the wake-ups – never poll, never sleep. Do not edit files in the worktree while a member still reviews it.

_Done when_ all three reports are in, or each missing one is named with its reason.

## 3. Merge and verify

Dedupe across the reports. Check every finding and its severity against the code yourself: drop what does not hold, downgrade what is out of scope. Keep a **ledger** row per surviving finding: id, severity, `file:line`, claim, found by, outcome. A member that gave no score is recorded as `no score`; never invent one.

_Done when_ every reported finding is either a ledger row or dropped with a one-line reason.

## 4. Decide with the user

Lead with the scores and the count line ("Fable 8, Neon 7, Sol 6 – 2 must, 3 should, 6 nits"). Show `must` and `should` only; nits are one line with their count unless the user asks for them. Walk the findings with the question tool: one finding per question, up to four questions per call, recommended option first; the options are fix, decline, explain more. Ask even when this skill runs inside another one – the council is where the user is pulled in. With no `must` and no `should` there is nothing to decide: report the scores and the nit count and go on to step 7.

_Done when_ every `must` and `should` row has the user's decision, or there is none.

## 5. Fix

The accepted findings go to whoever wrote the change – the same session, or the author's thread. Smallest fix; prefer deleting or narrowing over adding guards. While the pull request is a draft or not yet opened, fold each fix into the commit it belongs to (`git commit --fixup <commit>` plus `git rebase --autosquash`, no extra commits); once it is ready for review, a fix gets its own commit (`CODING_STANDARDS.md`, "Pull requests"). Re-run the checks.

_Done when_ every accepted row is `fixed`, the checks are green and `git -C <worktree> status --porcelain` is empty.

## 6. Next round

A fresh review after fixes is a new round. Start one only when a fix changed behaviour code; comment, doc and format-only fixes and declined findings need none. The same three members get the first brief plus the ledger (`fixed` / `declined: <reason>`) and the diff since the last round; they check the changed code and the open ids only, and score again. New findings go through steps 3 to 5.

Stop when no member has an open `must` or `should`. At most three rounds: after that, show both sides of what is still disputed in two or three lines each and let the user decide. Fight scope growth – a round must not grow the diff beyond what the issue needs; decline the extras with a reason and list them as follow-ups.

_Done when_ the last round left no open `must` or `should`, or the user has decided the disputed ones.

## 7. Record

Write the ledger outside the repository, to `~/.local/state/review-council/<repository>/<branch with / as ->.md` (create the folders): date, branch, head SHA, diff fingerprint, the scores per member and round, and the ledger with outcomes. The fingerprint, which the closing check of [issue-to-pr](../issue-to-pr/SKILL.md) (step B9) and [pr-babysitter](../pr-babysitter/SKILL.md) compare later:

```sh
git -C <worktree> diff "$(git -C <worktree> merge-base origin/<base> HEAD)" HEAD | git patch-id --stable | cut -d' ' -f1
```

The scores go into the ledger and the reply, never into the pull request description. The council authorises no push and no change to the pull request on its own.

_Done when_ the file exists and its head SHA equals `git -C <worktree> rev-parse HEAD`.

## Reply

The score table (one row per member, one column per round), the count line, then the fixed and the declined findings with one line each, then anything still open.
