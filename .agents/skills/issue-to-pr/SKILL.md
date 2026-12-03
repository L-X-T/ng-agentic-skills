---
name: issue-to-pr
description: Deliver a GitHub issue as a published pull request – a coordinator takes issue numbers, starts one issue thread per issue and convenes the review council; the issue thread reads the issue, reproduces a bug or clarifies a feature with the user, implements in an isolated worktree, verifies, commits, opens the draft PR, and closes out with one question (ready for review, reviewer, hand-over to the PR babysitter). Use when the user gives one or more issue numbers or URLs and wants them implemented, fixed, or delivered as PRs, and for "status", "done?", "anything left?" or "undraft" about them. Do not use for work without an issue, for reviewing a diff (use code-review or review-council), or for watching PRs that are already ready for review (use pr-babysitter).
license: MIT
metadata:
  author: Alexander Thalhammer
  version: '1.1'
---

# Issue to pull request

One issue, one thread, one branch, one published pull request. Every step ends on a checkable state. `CODING_STANDARDS.md` (Git, pull requests, verification) and `AGENTS.md` (agent permissions, local notes) own the rules referenced here – read them before starting and do not restate them.

Placeholders: `<repo>` is the main checkout and `<me>` the user's GitHub login, derived as `AGENTS.md`, "Local notes" describes. `<worktree>` is this issue's worktree, next to the repository as `CODING_STANDARDS.md`, "Tooling" names it; address it only with `git -C` and `pnpm -C` (`AGENTS.md`, "Git"). `<base>` is the default branch (`gh repo view --json defaultBranchRef --jq .defaultBranchRef.name`) unless the user names another.

**Authorisation:** handing an issue to this skill authorises, for that issue only: assigning the issue to the user, the worktree, the commits on its branch, the push of that branch and the draft pull request. Marking the pull request ready for review and choosing a reviewer need the user's answer to the closing question (step B9). A request that only asks to read or describe an issue authorises none of them.

## Two threads, one skill

| Thread              | Model (harness file) | Lives                 | Does                                                                        |
| ------------------- | -------------------- | --------------------- | --------------------------------------------------------------------------- |
| `Issue coordinator` | orchestrator         | permanently, one only | takes issue numbers, starts an issue thread per issue, convenes the council |
| `#<issue> <title>`  | implementer          | until the PR is ready | everything for its one issue, from reading it to the published PR           |

Which part is yours: the `Issue coordinator` thread follows part A and never implements or marks a pull request ready; a thread whose first message names one issue and this skill follows part B. Any other thread the user gives an issue to only passes it on: it sends the numbers to the coordinator thread – starting that thread first when none exists, on the orchestrator model with the main checkout as workspace and the first message "Read `<repo>/AGENTS.md`, then follow the issue-to-pr skill, part A, for these issues: …" – and does not start the work itself. Where the harness has no threads, one session runs part B and convenes the council itself in step B7.

The published pull request belongs to the third standing thread, the babysitter of [pr-babysitter](../pr-babysitter/SKILL.md).

### Messages between the threads

Four messages start with a keyword, so the receiving thread knows the step without reading the rest; in between, the coordinator sends the accepted findings as ledger rows with their ids (step A2).

1. Issue → coordinator, step B7: `council #<issue> – worktree <worktree>, branch <branch>, base <merge-base SHA>. Intent: <one sentence>. Out of scope: <one line>. Checks green on this head: <checks>.`
2. Issue → coordinator, after fixing the findings: `fixed #<issue> – head <sha>`, then one line per row.
3. Coordinator → issue: `council passed #<issue>`, then the scores line.
4. Issue → coordinator, step B9: `published #<issue> – PR #<pr>`.

## Part A – the coordinator thread

### A1. Take issue numbers

For each number, look for an existing issue thread first (a thread title that starts with `#<issue> `) and send it a follow-up instead of starting a second one. Otherwise start one:

- title `#<issue> <short title>`, on the implementer model of the harness file;
- workspace: the main checkout, not a worktree the harness manages – the issue thread creates and removes its own;
- first message – this text and nothing else:

  ```text
  Issue #<issue>. Read <repo>/AGENTS.md, then follow the issue-to-pr skill, part B, from step B1 to B9. Coordinator thread: <this thread's id>.
  ```

**Never add instructions to that message** – a hand-written brief overrides this skill, and threads started that way end in the wrong state. What the user said about the issue beyond its number goes in as one extra line that starts with `From the user:` and quotes them.

Several numbers start in one message, in parallel. Reply with one line per issue: the issue as a link, bug or feature, and the thread's link.

_Done when_ every number has its issue thread, or its reason why not.

### A2. Run the council for an issue thread

A `council` message asks for it. Follow [review-council](../review-council/SKILL.md) on that worktree, in this thread – the user decides the findings here. Never edit in the worktree. Send the accepted findings back; a `fixed` answer whose fix changed behaviour code gets the next round. When the council is through, record the ledger and send `council passed`.

_Done when_ the ledger for the branch carries its current fingerprint and the issue thread has the verdict.

### A3. Settle a published issue thread

A `published` message means the pull request is ready for review and belongs to the babysitter. Settle that issue thread right away (archive or close it, whatever the harness calls it) and report it in the same line as the pull request. An issue thread that is still a draft ("not yet"), runs a council round or waits on the user stays open.

_Done when_ no open issue thread has sent `published`.

### A4. Status

On "status", "done?" or "anything left?": one line per open issue thread – the issue as a link, the step it is at, and what waits on the user (a clarification, a council decision, the closing question). Nothing that waits on someone else is an open item. With nothing waiting on the user the answer is "Done."

_Done when_ every open issue thread has its line, or the answer is "Done."

## Part B – the issue thread

### B1. Read the issue

```sh
gh issue view <issue> --json number,title,body,state,labels,assignees,author,comments
```

Read the comments and open every image – a comment or a screenshot often carries part of the request. A closed issue, or one assigned to someone else: say so and ask before going on. Otherwise assign it (`gh issue edit <issue> --add-assignee @me`) and decide from labels and text whether it is a bug (`fix/`) or a feature (`feature/`).

_Done when_ you can state in one sentence each – for a bug the symptom, the expected behaviour and the affected part; for a feature the request and the affected parts – and the issue is assigned to the user.

### B2. Create the worktree

```sh
git -C <repo> worktree list                      # remove only worktrees the user names
git -C <repo> fetch origin <base>
git -C <repo> worktree add --no-track -b <fix|feature>/<issue>-<short-description> <worktree> origin/<base>
pnpm -C <worktree> install --frozen-lockfile
```

When the fetch fails, branch from the local `origin/<base>`, say so, and before pushing fetch again and check `git -C <worktree> merge-base --is-ancestor origin/<base> HEAD`.

_Done when_ `git -C <worktree> log --oneline -1` shows the current `origin/<base>` head and `pnpm -C <worktree> exec ng version` answers.

### B3. Bug – reproduce it yourself

A bug starts without a question. Reproduce the symptom on the untouched worktree: serve it as step B5 describes and drive the steps of the issue – an e2e spec that fails for the issue's reason is the best proof ([create-e2e-tests](../create-e2e-tests/SKILL.md)), a browser check the next best. A stubborn bug follows [diagnosing-bugs](../diagnosing-bugs/SKILL.md).

- **Reproduced:** say so in one line with the evidence and go on to step B5.
- **Not reproduced** after a real attempt: stop and ask once with the question tool – reproduce it together on the worktree's server (recommended; the question carries the deep link to the affected page and what you tried), fix it from the issue's reading without a repro, or stop. On "together", the user drives the browser and you read what they report until the symptom shows or they call it off.

Ask about the expected behaviour only when the issue leaves it open.

_Done when_ the symptom is reproduced with evidence, or the user has chosen how to go on.

### B4. Feature – clarify first

A feature issue is rarely a spec: no code before the user has answered.

1. **Ground the questions.** Read the affected code and its callers. Never ask what the issue or the code already answers.
2. **Ask with the question tool** – up to four questions per call, recommended option first, every option concrete and with its trade-off – in as many rounds as the answers open up. Cover the **spec** (behaviour in each state and edge case, what is out of scope, defaults, names) and the **architecture** (new unit or extension of an existing one, the shape of its API, where the code lives, what it reuses).
3. **Restate.** List the decisions as short bullets in the reply. They are the spec for this issue and the intent the council checks against.

An issue that looks fully specified still gets one question: your reading of scope and approach in a few lines, to confirm or correct.

_Done when_ the user has answered every question and the decision list is in the reply.

### B5. Implement and verify

This thread is the implementer: write the change yourself in `<worktree>`, local to the issue – no drive-by refactors. In a harness whose session model is not the implementer, follow its routing instead. Run the checks of `CODING_STANDARDS.md`, "Verification" there (`pnpm -C <worktree> lint`, `build`, `test --watch=false`) before every commit.

The user's server on `http://localhost:4200` serves the main checkout – a check against it proves nothing about the change. Serve the worktree on its own free port, which `AGENTS.md`, "Dev server and browser" allows without asking, and start it detached so no turn limit kills it while the user still tests:

```sh
curl -s -o /dev/null -w '%{http_code}' http://localhost:4201     # must not answer – an orphan from an old worktree serves stale code silently
nohup pnpm -C <worktree> start --port 4201 > /tmp/serve-<issue>.log 2>&1 &       # wait for HTTP 200
PLAYWRIGHT_TEST_BASE_URL=http://localhost:4201 pnpm -C <worktree> test:e2e <spec>
```

When the port answers, find its owner (`lsof -nP -iTCP:4201 -sTCP:LISTEN`, then `lsof -a -p <pid> -d cwd -Fn`). Kill it only when that folder is neither listed by `git -C <repo> worktree list` nor present on disk; otherwise take the next free port.

Confirm the issue in the browser against the worktree's server: the bug gone, the feature behaving as decided. When there is nothing to look at, an e2e run that asserts the change is the check; say so. Add or extend an e2e spec when the behaviour can be driven reliably; drop a flaky attempt rather than commit it.

_Done when_ `git -C <worktree> diff` contains only files the issue needs, the checks are clean and the issue is confirmed on the worktree's server – or the report says which of these could not be done.

### B6. Commit

Local only, nothing is pushed yet:

```sh
git -C <worktree> add <files>
git -C <worktree> commit -m "<type>(<scope>): <summary>"
```

_Done when_ `git -C <worktree> status --porcelain` is empty and `git -C <worktree> log origin/<base>..HEAD --oneline` shows only this issue's commits, headline only.

### B7. Council

The thread that wrote the change never convenes its own council. Send the coordinator thread (the id from your first message) the `council` message – for a feature the intent is the decision list of step B4 – and end the turn. The answer wakes this thread: fix each accepted finding as [review-council](../review-council/SKILL.md), "5. Fix" describes, re-run the checks and answer `fixed`. Decline nothing yourself: a finding you think is wrong goes back with your reason, and the user decides at the coordinator.

Where the harness has no threads, follow review-council yourself and say that author and convener were the same. Without that skill, run [code-review](../code-review/SKILL.md) on the branch range and say that no council sat.

_Done when_ `council passed` has arrived, or the ledger you recorded carries the branch's current fingerprint with no `must` or `should` open.

### B8. Push and draft pull request

```sh
git -C <worktree> push -u origin <branch>
gh pr create --draft --assignee @me --head <branch> --base <base> \
  --title "<type>(<scope>): <summary>" \
  --body "Closes #<issue>

<one or two sentences: the problem and how it is solved, in the user's terms>"
```

The description follows `CODING_STANDARDS.md`, "Pull requests": it never lists touched files or tests. Retry a failed push once; when it fails again, hand the exact command to the user and go on to the closing question. Where the harness links pull requests to threads, link it to this one.

_Done when_ `gh pr view <branch> --json isDraft,assignees,headRefOid` shows `isDraft: true`, the assignee `<me>` and the head equal to `git -C <worktree> rev-parse HEAD`.

### B9. Close out – one question

**Check, read-only, from the pull request's own state and never from memory:**

```sh
gh pr view <pr> --json state,isDraft,headRefOid,mergeable,statusCheckRollup
git -C <worktree> fetch origin
git -C <worktree> merge-base --is-ancestor origin/<base> HEAD    # exit 0 = contains the base
git -C <worktree> rev-parse HEAD origin/<branch>                 # local head = pushed head
git -C <worktree> status --porcelain
git -C <worktree> diff "$(git -C <worktree> merge-base origin/<base> HEAD)" HEAD | git patch-id --stable | cut -d' ' -f1   # the council fingerprint
```

Ready means: the council ledger carries that fingerprint with no `must` or `should` open; the branch contains `origin/<base>`; the worktree is clean and pushed; title and description follow the layout. Fix what is yours to fix. A check that is pending or running holds nothing back; only one that already failed on this head is yours to fix first.

**Reply:** the pull request URL and the deep link to the affected page on the worktree's server first, then the verdict in one line. No story of what was done.

**Then ask once with the question tool**, every value filled in, so that one click finishes the issue:

1. **Ready for review?** – "Mark ready" (recommended) or "Not yet". The option says that this issue's worktree, local branch and server go, and that the babysitter takes the pull request over and rebases it without asking when it conflicts with its base.
2. **Reviewer** – the issue's author when that is someone else (recommended). When the user wrote the issue: the person who most often reviewed the user's merged pull requests (recommended), or "No reviewer":

   ```sh
   gh pr list --author @me --state merged --limit 50 --json reviews \
     --jq '[.[].reviews[].author.login | select(. != "<me>")] | group_by(.) | max_by(length) | .[0] // empty'
   ```

Act on each answer by itself:

- **Mark ready:** `gh pr ready <pr>`, plus `gh pr edit <pr> --add-reviewer <login>` when one was chosen. Stop the dev server this thread started – never anything on `http://localhost:4200`. Remove the worktree and the local branch only when `git -C <worktree> status --porcelain` is empty and `git -C <repo> cherry origin/<branch> <branch>` shows no line starting with `+`; otherwise show the evidence and ask. Then hand the pull request to the babysitter as [pr-babysitter](../pr-babysitter/SKILL.md), step 1 describes, and send the coordinator `published` when there is one.
- **Not yet:** leave the pull request, the worktree and the server as they are. The thread stays open; "done?" or "undraft" later runs this step again from the check.

The last reply starts with "Done." and stays at two or three lines: the pull request, the people on it, the issue. From here on nothing in this thread waits on the user; the coordinator settles it.

_Done when_ `gh pr view <pr> --json isDraft,reviewRequests` shows `isDraft: false` with the chosen reviewer, `git -C <repo> worktree list` no longer shows the worktree and the babysitter has the pull request – or the user chose "not yet".
