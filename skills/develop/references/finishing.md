# Finish Discipline: Commit and Branch Decision

The non-negotiable: **the branch decision is the user's, not the agent's.** Surface the options, capture the choice; never auto-merge, auto-push, or auto-delete on the agent's own judgment.

**A standing instruction is a choice already made.** When the user's instruction file for this repo (CLAUDE.md, CLAUDE.local.md) says what happens to finished work ("open a PR to `dev` and merge it once checks pass"), follow it, name the file, and skip the menu. Two limits:

- **Memory does not count.** An agent writes memory, so a permission found there may be the agent's own guess. Ask, and let the user put it in an instruction file.
- **It covers only what it says.** Another person's PR, a production branch, a one-way door (see Merge danger) and a failing or skipped check always need an answer, however broad the instruction sounds.

---

## The session report: rulings surface here

Before the branch decision, report what was done, then every ruling, then every sentence deposited this session (inline glossary entries and personal files included), quoted with its path. Build the report from the session's log, not memory: the plan file's `## Progress` on PLAN, the run file on other routes (see `references/run-log.md`). List every `Ruling:` (what was decided, why, cost if wrong), every `Minor (deferred)` finding, and every `Follow-up:` (a check logged in Retrospective, built as the next run's first task). If Peer-review ran as a labeled self-review, say so and recommend an independent review before merging. When the list is empty, state "No rulings this session" explicitly.

---

## The three menu options, plus request-only Discard

Present each option with the situation it matches. Three go on the menu; Discard is never offered. If the work product turns out not to be what the user wanted, Keep branch (or a user-requested Discard) may be right, never a merge that makes it look done.

### 1. Local merge

Use when: solo project with no review process; work complete, tested, ready for `main`; the user merges to `main` directly.

Do not use when: the project requires PR review (CODEOWNERS, branch protection, team convention); `main` has in-flight work not yet pulled in (rebase or merge `main` into the feature branch first); the post-merge `main` state is unverified.

After: run the full test suite on `main` (the merge can produce a state neither side tested); decide whether to delete the feature branch or keep it as a recovery point.

### 2. Open PR

Use when: team workflow with code review; solo but the user wants the PR view; a CI gate runs on PRs before merge.

Before opening:
- Push the branch (`git push -u origin <branch>` if first push) and verify it is up to date with `main`.
- Draft the PR body, three sections:
  - **Summary:** what changed and why, in a few lines.
  - **Evidence:** before and after. Reuse the RED and GREEN output Build or DIAGNOSE observed, and the UI driver's output if Verify drove one. A single after-the-fact snapshot does not show this diff is what changed it.
  - **Merge danger:** one-way door (hard to undo: a migration, a published API, deleted data) or two-way door, and its blast radius (who or what breaks if it is wrong). A one-way door is also a stop-and-ask class under the rulings rule.
- If the repo has `.github/pull_request_template.md`, fill that template and place the three sections inside it.
- Write the body to a file and pass it with `--body-file`, so quotes and backticks survive the shell.

Do not open the PR before the user, or their standing instruction, has chosen this option: pushing makes the work visible to others.

### 3. Keep branch

Use when: work is paused (waiting on a dependency or clarification); it informed a decision but is not ready to merge; a long-running exploration ships later; intentional uncommitted state the user wants to come back to.

After: do not push (unless the user explicitly asks); do not delete the branch; record somewhere (comment / TODO) why it is kept and what unblocks it.

### 4. Discard: request-only, never offered

Exists only as a response to the user's own explicit request (it destroys work irreversibly; an offered option gets picked by accident). Fits when the work was exploratory and the answer is "do not ship", a spike whose real implementation will differ, or a duplicate of work shipping elsewhere.

Gate and steps:
- The user must type the literal word `discard`. "Yeah, get rid of it" and "sure, clean it up" authorize nothing.
- Capture what the work taught in the issue / docs / glossary / `.out-of-scope/` so the learning survives.
- PROTOTYPE-route branches are never discarded this way; they are preserved under `prototype/<name>` (see `references/prototyping.md`).
- After the typed confirmation: delete the branch locally (`git branch -D <branch>`). Do not delete remote branches automatically; ask first if the remote also needs cleanup.

---

## Committing in a shared working tree

Several sessions often share one working tree, and the index (the staging area) is shared with them. Develop commits so that another session's work can never ride along or be rewritten:

- **Commit by path:** `git add <paths> && git commit -m "<type>: <description>" -- <paths>`, where `<paths>` are every file this run changed or created: the implementation, the tests, Retrospective's deposits, and the plan file with its `## Progress`. Naming the paths commits exactly those files, whatever else another session has staged (the `git add` is needed only so new files are known to git); a bare `git add` + `git commit` commits everything in the shared index.
- **Never `--amend` inside develop.** Between your last commit and now, another session may have committed; amending would rewrite its commit. A correction is a new commit.
- **Confirm what landed:** `git show --name-only HEAD` lists only your files. If anything else is there, stop and tell the user before doing more.
- **Never `git stash`** for the same reason: `refs/stash` is shared by every session and worktree (see the revert ritual in `references/diagnosis.md`).

These hold in a single-session repo too, where they cost nothing, so develop always follows them.

## Commit message discipline

| Prefix | When |
|---|---|
| `feat:` | New user-visible behavior |
| `feat!:` | Breaking change to user-visible behavior (major version bump) |
| `fix:` | Bug fix; existing behavior corrected |
| `refactor:` | Structural change, no behavior change |
| `docs:` | Documentation only |
| `chore:` | Tooling, dependencies, build scripts |
| `test:` | Test additions or refactors; no production behavior change |

Tools (changelog, semver detection) read the prefix. Non-trivial work gets a subject and a body:
- **Subject:** what changed, one sentence, imperative, under 72 characters if possible.
- **Body:** why the change exists (including why now and why this shape), what it does not do, follow-up issues if any. Not a restatement of the subject.

### Attribution and versioning

Follow the repo's instruction files and the user's instructions for attribution trailers and version bumps. Develop adds no rule of its own for either.

---

## Git safety

Refuse these unless the user explicitly requested the operation:

- **No push** until the user, or their standing instruction, chose Open PR or asked for a push.
- **No `--no-verify`.** A failing hook means fix the issue. Only if the user says "skip the hook", and then surface the cost ("the format check will not run on this commit; CI may catch it later").
- **Never amend** inside develop (see above). Outside develop, never amend a pushed commit; add a new commit on top.
- **No amend after a failed pre-commit hook:** the commit did not happen, so `--amend` would modify the previous commit. Fix the issue and make a new path-scoped commit.
- **No `git reset --hard`** unless the user asked. Before any destructive operation, surface what would be lost: "this would discard the following uncommitted changes: <list>. Continue?"
- **No force-push to shared branches** (`main`, `master`, `develop`, any shared branch). Force-push only to feature branches the user owns, still with a warning.
- **No `git branch -D`** without first verifying every commit on the branch is merged or intentionally discarded.

---

## Edge cases

- **Unclean tree at Finish:** the gate is "the intended state for the chosen option". Local merge / Open PR: everything committed, tree clean. Keep branch: exactly the changes the user intends to leave. Discard: tree state goes with the branch.
- **Merge conflict on Local merge:** do not resolve by taking either side wholesale; surface the conflicting files and let the user decide; re-run the full suite on the merged state; only then commit the merge.
- **PR cannot be opened:** not pushed → push, retry. Not authenticated → surface `gh auth login` to the user, do not swallow it. Branch protection blocks it → report it; the user decides whether to escalate.
- **Keep branch with intentional uncommitted state:** confirm with the user which files stay uncommitted; never `git add .` blindly; record them in the exit sentence.

---

## The exit gate sentence

> Ran `git status`. Observed: `<exact output>`. User chose: `<option>` (`<their answer | the instruction file and its line>`). `<option-specific evidence>`.

Examples:

> Ran `git status`. Observed: `nothing to commit, working tree clean`. User chose: Open PR. Ran `gh pr create --title "..." --body-file <file>`. PR opened at `<url>`.

> Ran `git status`. Observed: `On branch feature/spike, untracked: notes.md`. User chose: Keep branch with intentional uncommitted state (notes.md). No push, no merge.

If the sentence cannot be stated with the option and the evidence, Finish has not exited.
