---
name: issue-to-pr
description: Deliver a GitHub issue as a draft pull request – read the issue, reproduce a bug or clarify a feature with the user, implement in an isolated worktree, verify, commit, run the review council, open the draft PR, and close out with one question (ready for review, reviewer, hand-over to the PR babysitter). Use when the user gives an issue number or URL and wants it implemented, fixed, or delivered as a PR, and for "done?", "anything left?" or "undraft" about that PR. Do not use for work without an issue, for reviewing a diff (use code-review or review-council), or for watching PRs that are already ready for review (use pr-babysitter).
license: MIT
metadata:
  author: Alexander Thalhammer
  version: '1.0'
---

# Issue to pull request

One issue, one branch, one draft pull request. Every step ends on a checkable state. `CODING_STANDARDS.md` (Git, pull requests, verification) and `AGENTS.md` (agent permissions, local notes) own the rules referenced here – read them before starting and do not restate them.

Placeholders: `<repo>` is the main checkout and `<me>` the user's GitHub login, derived as `AGENTS.md`, "Local notes" describes. `<worktree>` is this issue's worktree, next to the repository as `CODING_STANDARDS.md`, "Tooling" names it. `<base>` is the default branch (`gh repo view --json defaultBranchRef --jq .defaultBranchRef.name`) unless the user names another.

**Authorisation:** starting this skill with an issue authorises, for that issue only: assigning the issue to the user, the worktree, the commits on its branch, the push of that branch and the draft pull request. Marking the pull request ready for review and choosing a reviewer need the user's answer to the closing question (step 9). A request that only asks to read or describe an issue authorises none of them.

## 1. Read the issue

```sh
gh issue view <issue> --json number,title,body,state,labels,assignees,author,comments
```

Read the comments and open every image – a comment or a screenshot often carries part of the request. A closed issue, or one assigned to someone else: say so and ask before going on. Otherwise assign it (`gh issue edit <issue> --add-assignee @me`) and decide from labels and text whether it is a bug (`fix/`) or a feature (`feature/`).

_Done when_ you can state in one sentence each – for a bug the symptom, the expected behaviour and the affected part; for a feature the request and the affected parts – and the issue is assigned to the user.

## 2. Create the worktree

```sh
git -C <repo> worktree list                      # remove only worktrees the user names
git -C <repo> fetch origin <base>
git -C <repo> worktree add --no-track -b <fix|feature>/<issue>-<short-description> <worktree> origin/<base>
pnpm -C <worktree> install --frozen-lockfile
```

When the fetch fails, branch from the local `origin/<base>`, say so, and before pushing fetch again and check `git -C <worktree> merge-base --is-ancestor origin/<base> HEAD`.

_Done when_ `git -C <worktree> log --oneline -1` shows the current `origin/<base>` head and `pnpm -C <worktree> exec ng version` answers.

## 3. Bug – reproduce it yourself

A bug starts without a question. Reproduce the symptom on the untouched worktree: serve it as step 5 describes and drive the steps of the issue – an e2e spec that fails for the issue's reason is the best proof ([create-e2e-tests](../create-e2e-tests/SKILL.md)), a browser check the next best. A stubborn bug follows [diagnosing-bugs](../diagnosing-bugs/SKILL.md).

- **Reproduced:** say so in one line with the evidence and go on to step 5.
- **Not reproduced** after a real attempt: stop and ask once with the question tool – reproduce it together on the worktree's server (recommended; the question carries the deep link to the affected page and what you tried), fix it from the issue's reading without a repro, or stop.

Ask about the expected behaviour only when the issue leaves it open.

_Done when_ the symptom is reproduced with evidence, or the user has chosen how to go on.

## 4. Feature – clarify first

A feature issue is rarely a spec: no code before the user has answered.

1. **Ground the questions.** Read the affected code and its callers. Never ask what the issue or the code already answers.
2. **Ask with the question tool** – up to four questions per call, recommended option first, every option concrete and with its trade-off – in as many rounds as the answers open up. Cover the **spec** (behaviour in each state and edge case, what is out of scope, defaults, names) and the **architecture** (new unit or extension of an existing one, the shape of its API, where the code lives, what it reuses).
3. **Restate.** List the decisions as short bullets in the reply. They are the spec for this issue and the intent the council checks against.

An issue that looks fully specified still gets one question: your reading of scope and approach in a few lines, to confirm or correct.

_Done when_ the user has answered every question and the decision list is in the reply.

## 5. Implement and verify

Write the change in `<worktree>`, local to the issue – no drive-by refactors. Run the checks of `CODING_STANDARDS.md`, "Verification" there (`pnpm -C <worktree> lint`, `build`, `test --watch=false`) before every commit.

The user's server on `http://localhost:4200` serves the main checkout – a check against it proves nothing about the change. Serve the worktree on its own free port, which `AGENTS.md`, "Dev server and browser" allows without asking, and start it detached so no turn limit kills it while the user still tests:

```sh
curl -s -o /dev/null -w '%{http_code}' http://localhost:4201     # must not answer – an orphan from an old worktree serves stale code silently
nohup pnpm -C <worktree> start --port 4201 > /tmp/serve-<issue>.log 2>&1 &       # wait for HTTP 200
PLAYWRIGHT_TEST_BASE_URL=http://localhost:4201 pnpm -C <worktree> test:e2e <spec>
```

When the port answers, find its owner (`lsof -nP -iTCP:4201 -sTCP:LISTEN`, then `lsof -a -p <pid> -d cwd -Fn`). Kill it only when that folder is neither listed by `git -C <repo> worktree list` nor present on disk; otherwise take the next free port.

Confirm the issue in the browser against the worktree's server: the bug gone, the feature behaving as decided. When there is nothing to look at, an e2e run that asserts the change is the check; say so. Add or extend an e2e spec when the behaviour can be driven reliably; drop a flaky attempt rather than commit it.

_Done when_ `git -C <worktree> diff` contains only files the issue needs, the checks are clean and the issue is confirmed on the worktree's server – or the report says which of these could not be done.

## 6. Commit

Local only, nothing is pushed yet:

```sh
git -C <worktree> add <files>
git -C <worktree> commit -m "<type>(<scope>): <summary>"
```

_Done when_ `git -C <worktree> status --porcelain` is empty and `git -C <worktree> log origin/<base>..HEAD --oneline` shows only this issue's commits, headline only.

## 7. Council

Read and follow [review-council](../review-council/SKILL.md) on the worktree, with the branch, the merge-base with `origin/<base>`, the intent (for a feature the decision list of step 4), what is out of scope and the checks that are green. Its reviewers are fresh agents that get the diff and the intent, never this conversation. The user decides the findings there. Fix each accepted one with the smallest change, fold it into the commit it belongs to (`git commit --fixup <commit>` plus `git rebase --autosquash`, no extra commits) and re-run the checks.

Without that skill, run [code-review](../code-review/SKILL.md) on the branch range and say that no council sat.

_Done when_ the council's ledger carries the branch's current fingerprint and no `must` or `should` is open.

## 8. Push and draft pull request

```sh
git -C <worktree> push -u origin <branch>
gh pr create --draft --assignee @me --head <branch> --base <base> \
  --title "<type>(<scope>): <summary>" \
  --body "Closes #<issue>

<one or two sentences: the problem and how it is solved, in the user's terms>"
```

The description follows `CODING_STANDARDS.md`, "Pull requests": it never lists touched files or tests. Retry a failed push once; when it fails again, hand the exact command to the user and go on to the closing question.

_Done when_ `gh pr view <branch> --json isDraft,assignees,headRefOid` shows `isDraft: true`, the assignee `<me>` and the head equal to `git -C <worktree> rev-parse HEAD`.

## 9. Close out – one question

**Check, read-only, from the pull request's own state and never from memory:**

```sh
gh pr view <pr> --json state,isDraft,headRefOid,mergeable,statusCheckRollup
git -C <worktree> fetch origin
git -C <worktree> merge-base --is-ancestor origin/<base> HEAD    # exit 0 = contains the base
git -C <worktree> rev-parse HEAD origin/<branch>                 # local head = pushed head
git -C <worktree> status --porcelain
```

Ready means: the council ledger matches the current fingerprint with no `must` or `should` open; the branch contains `origin/<base>`; the worktree is clean and pushed; title and description follow the layout. Fix what is yours to fix. A check that is pending or running holds nothing back; only one that already failed on this head is yours to fix first.

**Reply:** the pull request URL and the deep link to the affected page on the worktree's server first, then the verdict in one line. No story of what was done.

**Then ask once with the question tool**, every value filled in, so that one click finishes the issue:

1. **Ready for review?** – "Mark ready" (recommended) or "Not yet". The option says that this issue's worktree, local branch and server go, and that [pr-babysitter](../pr-babysitter/SKILL.md) rebases the branch without asking when it conflicts with its base.
2. **Reviewer** – the issue's author when that is someone else (recommended), another person the user names, or "No reviewer".

Act on each answer by itself:

- **Mark ready:** `gh pr ready <pr>`, plus `gh pr edit <pr> --add-reviewer <login>` when one was chosen. Stop the dev server this skill started – never anything on `http://localhost:4200`. Remove the worktree and the local branch only when `git -C <worktree> status --porcelain` is empty and `git -C <repo> cherry origin/<branch> <branch>` shows no line starting with `+`; otherwise show the evidence and ask. Then run one pass of `pr-babysitter` for the pull request, or say that it is ready to be babysat.
- **Not yet:** leave the pull request, the worktree and the server as they are. "done?" or "undraft" later runs this step again from the check.

The last reply starts with "Done." and stays at two or three lines: the pull request, the people on it, the issue.

_Done when_ `gh pr view <pr> --json isDraft,reviewRequests` shows `isDraft: false` with the chosen reviewer and `git -C <repo> worktree list` no longer shows the worktree – or the user chose "not yet".

## Several issues at once (optional)

In a harness with separate threads or sessions, give every issue its own: a coordinating thread takes the issue numbers and starts one issue thread each with a fixed first message – "Issue `<issue>`. Read `AGENTS.md`, then follow the `issue-to-pr` skill from step 1 to 9." – and nothing else, because a hand-written brief overrides this skill. What the user said beyond the number goes in as one extra line that quotes them. The coordinating thread convenes the council for each issue (step 7), so the thread that wrote a change never reviews it, and sends the accepted findings back. Without threads, one session runs all nine steps and says that author and convener were the same.
