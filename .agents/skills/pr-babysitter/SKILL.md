---
name: pr-babysitter
description: Babysit the user's open GitHub pull requests that are ready for review until each is merged – rebase a branch only when it conflicts with its base, chase failed checks, prepare fixes and reply drafts for reviewer threads, and clean up after the merge. Use when the user says "babysit", "babysit #<pr>", "babysit my PRs" or "watch the PR", asks "done?" about published PRs, and when issue-to-pr hands a pull request over after it is marked ready. Do not use for draft pull requests (issue-to-pr owns them) or for reviewing code (use code-review or review-council).
license: MIT
metadata:
  author: Alexander Thalhammer
  version: '1.0'
---

# PR babysitter

One pass over every published pull request of the user. Each pull request's own state is the single source of truth: read it on every pass, never trust memory.

Placeholders: `<repo>` is the main checkout and `<me>` the user's GitHub login (`AGENTS.md`, "Local notes"); `<worktree>` is the temporary worktree step 1 creates for a pull request, next to the repository with the suffix `pr<number>`; `<base>` is the branch the pull request targets.

**Authorisation:** a babysit authorises one thing without further approval, for the branch of each babysat pull request: when it conflicts with its base, rebasing onto the base and pushing with `git push --force-with-lease=<branch>:<sha>`, pinned to the remote head observed before the rebase – also on a pull request that is ready for review, which `CODING_STANDARDS.md`, "Pull requests" allows for a conflict. A branch that is merely behind its base is left alone. Removing its own temporary worktree after the push and the clean-up after a merge (step 2, case 1) need no approval either. The babysit authorises nothing else: no merge, no undraft, no change of base, assignee or reviewer, and no push or reply for reviewer feedback without the user's approval of the concrete fixes and reply texts.

## 1. Roster

```sh
gh pr list --author @me --state open --json number,title,isDraft,headRefName,baseRefName,headRefOid,mergeable
```

The roster is that list without the drafts. A pull request named in the request that is not on it gets `gh pr view <pr> --json state,isDraft`: merged → step 2, case 1; closed or back to draft → one line, nothing else.

A pull request that is new on the roster gets one extra check: its council ledger (`~/.local/state/review-council/<repository>/<branch with / as ->.md`, written by [review-council](../review-council/SKILL.md)) exists and carries the branch's current fingerprint, or differs by context only (`git range-diff`). When it is missing or stale through behaviour changes, tell the user in one line that the pull request was published without a council and offer to run it – never run it unasked.

**One pass per request.** Run steps 1 and 2 once and end the turn. Never write a polling or sleep loop; the next pass is the user's next request, a scheduled task, or the harness waking the session on a pull request event.

A worktree exists only while there is something to do on a branch (step 2, cases 2 to 4). The remote branch of a published pull request is the truth – a local branch is stale after the next rebase on the server – so the worktree starts from the remote head, detached, and no local branch is created:

```sh
git -C <repo> fetch origin
git -C <repo> worktree add --detach <worktree> origin/<branch>
pnpm -C <worktree> install --frozen-lockfile
git -C <worktree> push origin HEAD:<branch>                          # after a rebase: --force-with-lease=<branch>:<sha>
git -C <repo> worktree remove <worktree> && git -C <repo> worktree prune   # right after the push; clean only, never --force
```

A worktree that holds a prepared fix waiting for the user's answer stays until the answer is carried out; before continuing in it, compare its base with the remote head and redo the fix on a fresh worktree when the branch has moved. Never reuse the worktree of [issue-to-pr](../issue-to-pr/SKILL.md) or a local branch, and never work in the main checkout.

_Done when_ every pull request on the roster has gone through step 2.

## 2. Route each pull request by its state

Read the pull request (`gh pr view <pr> --json state,isDraft,headRefName,baseRefName,headRefOid,mergeable,statusCheckRollup,body`), then take the first match from the top; after acting, read it again and route again.

1. **Merged** → clean up without a question. Leftovers of the branch on this machine – a worktree, a local branch, a dev server whose folder is that worktree – go when nothing can be lost: the worktree is clean and `git -C <repo> fetch origin pull/<pr>/head && git -C <repo> cherry FETCH_HEAD <branch>` shows no line starting with `+` (compare by patch, a squash merge changes the commit ids). A dirty worktree or a `+` line is shown with its evidence and asked about once. Check that the issue named by `Closes #<issue>` is closed (`gh issue view <issue> --json state`); when it is still open, say so – closing it is the user's call. Report in one line: the pull request, the issue, merged. **Closed** without a merge → one line.
2. **Conflicting** – `mergeable` is `CONFLICTING` → note the remote head, create the worktree (step 1) and rebase in it onto `origin/<base>`. Resolve conflicts by the pull request's intent and the base's newer code; ask the user when a resolution is a product decision or unclear. Compare with `git range-diff <old-base>..<old-head> origin/<base>..HEAD`, run lint and build, push `HEAD:<branch>` with the pinned lease, remove the worktree. A stacked pull request rebases onto the tip of its base branch; say so when the parent needs its rebase first. Report the rebase in one line: the pull request and the new head.
3. **Checks failed** on the head → `gh pr checks <pr>`, then the log of the failed run (`gh run view <run-id> --log-failed`). A failure in the pull request's own code is a fix that goes through case 4's approval. A failure in code it does not touch is a flake or a stale base: rerun it at most once (`gh run rerun <run-id> --failed`), never loop; when it fails again on a stale base, say so and offer the rebase – without a conflict it needs the user's yes.
4. **Unresolved review threads** whose last comment is not the user's (query below) → per thread: check the remark against the code, decide fix or push back, prepare the fix in the worktree without pushing, and draft the reply – one line, two at most, what changed or why not; keep the reviewer's numbering when answering numbered points. Then show each thread with the question tool: the pull request by number and title, the remark, your call and the drafted reply, recommended option first. After approval: commit the approved fixes as new commits (`CODING_STANDARDS.md`, "Pull requests"), run the checks, push `HEAD:<branch>`, remove the worktree and post each approved reply; leave resolving the thread to the reviewer.
5. **Nothing to do** → no line for this pull request. A missing approval, a running check and a branch that is behind its base are not findings.

```sh
gh api graphql -F owner=<owner> -F repo=<repository> -F pr=<pr> -f query='
  query($owner: String!, $repo: String!, $pr: Int!) {
    repository(owner: $owner, name: $repo) { pullRequest(number: $pr) {
      reviewThreads(first: 100) { nodes { isResolved path line
        comments(first: 50) { nodes { databaseId author { login } body } } } } } } }'
gh api "repos/<owner>/<repository>/pulls/<pr>/comments/<id of the thread's first comment>/replies" -f body="<reply>"
```

Keep each pull request at the size its issue needs: decline review-driven extras with a reason and list them as follow-ups.

_Done when_ every pull request, read again after acting, matches only case 5, or case 1 has run for it.

## Reply

An open item is only what the user has to do or decide: a check that failed in the pull request's own code, a conflict whose resolution is a product decision, reviewer threads with a prepared fix and reply waiting for approval, a missing or stale council. One line per open item with its evidence, after the one-liners of what this pass did. With nothing for the user to do or decide the answer is "Done." – also to "done?" while pull requests still wait for a person's approval.

## One babysitter thread (optional)

In a harness with separate threads, keep exactly one babysitter thread for all published pull requests: other threads hand a pull request over with one message ("babysit #`<pr>`") and remove their own worktree and local branch of it, and a harness that can watch pull requests wakes that thread on new comments, failed checks and conflicts, so the pass runs for the pull request that woke it. Before a question to the user, stop watching; watch again once the answer is carried out.
