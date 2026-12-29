# PLAN Routing Discipline: Plan Files as Contracts

The non-negotiable: **a plan file is a contract, not a wish list.** It encodes the playback the user confirmed, and it is the artifact Build executes against. The plan file itself is not approved separately: the user reads it if they want to, and Build does not wait. One exception: when Clarify was skipped there was no playback, so the user confirms the plan file once.

**Plan as contract.** When execution diverges from the plan, stop and update the plan; do not silently drift. The update is short ("Task 4 reworked: the cleaner shape turned out to be X instead of Y. Ruling, <timestamp>."). If the executed diff diverges from the plan and the plan was not updated to match, Finish surfaces the divergence as a decision point, typically Keep branch rather than Local merge. Abandoning the work entirely is never offered; it goes through the request-only discard gate in `references/finishing.md`.

---

## The plan file template

Plans are filed per author: `docs/plans/<github-id>/<slug>.md`. Resolve `<github-id>` before writing:

1. Run `gh api user --jq .login`, which returns the author's GitHub login.
2. If `gh` is missing or unauthenticated (the command fails or returns empty), ask the user once: *"What's your GitHub id? Your plan files are filed under `docs/plans/<id>/`."*

Create `docs/plans/<github-id>/` if it does not exist yet, then write the plan with this structure:

```markdown
# Plan: <feature name>

## Goal
One sentence.

## Approach
The chosen approach, who chose it (the user, or `My call:`) and why; one line per rejected approach and why it lost;
the approved Clarify playback's `You decided:` and `My call:` lines.

## Global constraints
Project-wide rules every task must respect: exact values, verbatim, not paraphrased
(naming scheme, error format, size limits). This block is how project-wide rules
actually reach per-task execution.

## Tasks

### Task N: <title>
- **What**: description of the change
- **Interfaces**: what this task consumes from / produces for other tasks (exact signatures)
- **Test**: test name + the assertions it makes, with the spec's exact values (RED step)
- **Implement**: signature + file + the spec's values; a body only for an algorithm the signature and tests do not determine (GREEN step)
- **Verify**: the command and its passing output
- **Commit**: commit message

## Dependencies
Which tasks depend on which.

## Review focus
Up to five inputs or failure modes the spec implies but no task's test exercises yet,
each pinned by a test in the task that owns the code. Handed verbatim to the reviewer.

## Out of scope
What this plan deliberately does NOT cover.

## Progress
BASE: <docs-checkpoint sha>
(Appended during Build, never edited before it. One line per event.)
```

### Field rules

- **Goal: one sentence** naming the outcome ("Add password reset via email link with 1-hour expiry."). Needing more than one sentence means the work is too large for one PLAN (split into two plans) or too vague (re-Clarify).
- **Approach** keeps the user's Clarify choice and the agent's calls, so the reviewer and a resumed session see why the plan looks this way. A rejected approach with a load-bearing reason may also become an `.out-of-scope/` record at Retrospective; the plan line records this run, the record warns future ones.
- **Global constraints: exact values, verbatim, not paraphrased.** "Errors follow the standard format" transmits nothing; `errors are {code: string, message: string}, HTTP 4xx, no stack traces` transmits the constraint. A task executed alone (by the orchestrator focused on it, or by a subagent that sees only its task) learns project-wide rules only from this block; a rule left in the Clarify transcript reaches nothing.
- **Tasks: each task is one TDD cycle** producing one passing test (or a small cluster for the same behavior). Sounds like multiple cycles → split; two adjacent tasks sound like one cycle → merge. Every task carries all six fields; a missing field means it cannot be executed without re-Clarify:
  - **What**: one sentence describing the change.
  - **Interfaces**: what it consumes from and produces for other tasks, as exact signatures (`consumes: createToken(userId: string): Token from Task 2; produces: validateToken(raw: string): Claims`). Never vague ("uses the token helper"): that is how two tasks each invent half of a mismatched contract.
  - **Test**: the failing test's name and its assertions, with the spec's exact values (`rejects_expired_token: validateToken(expiredRaw) throws TokenExpired`).
  - **Implement**: exact signature, file, and the spec's values; a body only for an algorithm the signature and tests do not determine.
  - **Verify**: the specific command and the observed output that proves the task done. A Verify that is hard to name signals a fuzzy task.
  - **Commit**: the commit message (per `references/finishing.md` conventions).
- **Dependencies: explicit.** Write "Task 3 depends on Task 1". Trace each task's Implement surface: if it needs a surface no earlier task creates (a column, an exported type, a helper another task builds), declare the dependency. State conditional ones too ("Task 5 only if Task 4 surfaced an issue"): branches are allowed, unstated ones are not. Independent tasks may be noted as such ("Tasks 3 and 4 are independent").
- **Out of scope: always present.** Name the **three closest neighboring features** this plan is not doing (for "Add password reset": account deletion, change-email flow, 2FA setup).
- **No scope added at write-time.** If X was not in Clarify, X does not go in the plan; take it back to Clarify ("X seems related; should we include it?").

**A step records decisions, not code.** A plan fails in two directions:

- **Lines that decide nothing:** "TBD", "add appropriate error handling", "write tests for the above" (without naming them), references to types no task defines. Resolve the gap or return to Clarify before presenting.
- **Bodies the signature already determines:** writing out code a capable implementer would produce from the signature and the test. That turns the plan into a transcript of the implementation, takes several times as long to write, and invites building the project while planning it.

A reference to another task goes through that task's **Interfaces** block ("uses `validateToken` from Task 2's Interfaces"), not a copy of its code and never "similar to Task N". The plan is finished only when every task could be executed by someone with no access to the planning conversation.

**Docs checkpoint.** Once the plan is written and self-reviewed, commit uncommitted documentation before building:

```bash
git add <doc paths> && git commit -m "docs: capture context for <feature>" -- <doc paths>
```

`<doc paths>` are the files this run wrote (the glossary, the ADR, the plan). The path-scoped commit keeps another session's staged files out (see `references/finishing.md`, Committing in a shared working tree).

Record this commit's SHA in the plan file (`BASE: <sha>`): it is the run's review baseline, and a resumed session reads it from there. A run the ratchet upgraded from DIRECT keeps the BASE it recorded first, not this commit.

---

## The run log

The plan's `## Progress` section is the run log: its format and log lines are in `references/run-log.md`.

---

## Task sizing: rules of thumb

A task is right-sized when it fits one RED → GREEN → REFACTOR cycle on a small surface, and you could write its single failing test right now (if the test does not come to mind in 30 seconds, the task is too vague).

- **Too large** (split into one task per failing test you would have to write): the Test field describes multiple test cases; the description has "and" joining two behaviors; Implement spans more than 2-3 files; the finished diff exceeds ~100 lines of production code; it needs more than one uninterrupted Build pass.
- **Too small** (merge with the adjacent task that motivated it): the Test field is "no test needed, just rename"; the commit would be `chore: bump version`; it is one line of code.

Right-sized: "Add `POST /auth/reset/request` endpoint that accepts an email and returns 202 if the email exists."

### Wide refactors: expand–contract sequencing

When the change replaces something with many call sites (a function signature, a module, a data format), do not plan "change it and fix all callers in one task". Keep every intermediate state green:

1. **Expand**: one task adds the new form *beside* the old one. Nothing breaks; both forms coexist.
2. **Migrate**: call sites move to the new form in batches, each batch one task, sized by blast radius (how much can break in one step; a batch is small enough that its failure is diagnosable in one sitting). Each batch commits green.
3. **Contract**: the final task removes the old form. It depends on *every* migration batch, and the dependency is declared.

A session boundary between batches then lands on a green build, and a mid-migration discovery ("batch 3 revealed callers that need the old semantics") is a plan update, not a broken tree.

---

## Inline self-review: the last step before Build

After writing the plan and before building from it, review it yourself. Four sweeps:

1. **Step scan, both directions**: search for "TBD", "TODO", "appropriate", "as needed", "etc." (lines that decide nothing), and for code bodies a signature and test already determine (lines that transcribe). Each hit is resolved, cut to a signature, or taken back to Clarify.
2. **Interface consistency**: every signature a task *consumes* is *produced*, with the same name and types, by a task it depends on.
3. **Coverage sweep**: every requirement from Clarify's output maps to some task. An uncovered requirement is a plan gap; an unmapped task is scope creep at write-time.
4. **Review focus**: list the inputs and failure modes the spec implies but never names (empty, huge, duplicate, concurrent, unauthorized), keep up to five that no task's test exercises, and pin each with a test in the task that owns the code. The spec's silence on an input is not permission for that input to break the program.

Inline only, never by a dispatched subagent: subagent review of plan documents was measured (5×5 regression trials) to double wall-clock time at identical quality. (Code review is different; see `references/peer-review.md`.)

---

## Edge cases

### Mid-execution discovery requires plan change

Build is on Task 3 and discovers Task 5 depends on a surface that does not exist. Under rulings-not-stalls (`SKILL.md`):

- Finish the current task first (do not start Task 5 yet).
- **Decidable** (the smallest change that satisfies the spec is clear, e.g. add Task 4.5 to create surface X): make the call, log `Ruling: added Task 4.5 (create surface X) | why: Task 5 needs it | cost if wrong: one extra task to revert` in `## Progress`, update the plan file ("Updated: added Task 4.5. Ruling, <timestamp>."), and continue.
- **Not decidable** (every option changes what the user asked for, or a stop class applies): stop and surface it: "Task 5 needs surface X, which the plan did not include. Options: add Task 4.5, or restructure Task 5 to not need it." Update the plan with the user's choice.

Either way the change is logged in the plan file, not silently absorbed.

### User adds a task mid-flight

- Y was in Clarify: already in scope; add the task and proceed.
- Y was not in Clarify: a scope addition. Surface it: "Y is new scope. Adding Task N+1: Y. Confirm?"
- After confirmation, update the plan file and resume. Even small additions go through plan-update.

### Task turns out to be wrong

The test the plan named cannot be written, or fails for reasons that mean the task was misconceived:

- Do not "force it through" with a different test than the plan named and say nothing.
- A different test at the same seam clearly proves the same requirement → decidable: record a `Ruling:` with the reason ("Task 3 names test X; X cannot be written because Y; wrote X′, which asserts the same behavior"), update the plan file, continue.
- The task itself was misconceived (no test can prove the requirement as stated) → stop and surface the specific reason and the options: rewrite Task 3, or restructure the change so the test becomes writeable.
- Either way the fix is a recorded plan update, not a silent improvisation.

### Cross-session resume

The user resumes with `/develop docs/plans/<github-id>/<feature>.md`:

- Re-read the plan file as the source of truth, `## Progress` first: its `BASE:` line and its `Task N: complete` lines say where the run stands.
- **Re-check the remaining tasks' Interfaces against the code as it is now.** Another session or a teammate may have renamed or reshaped a signature since the plan was written. For each signature a remaining task consumes, confirm it exists with the same name and shape. A mismatch is a recorded plan update: a `Ruling:` when the smallest fix is clear, a question to the user when it is not. Log the check itself (`Resume check: 3 interfaces confirmed, 0 mismatches`).
- Check the working tree against it (the listed commits exist, the tests named there pass). The log wins over memory; the working tree breaks a tie only when the log is missing a line.
- Resume from the first task with no completion line; do not re-do completed ones. At each task's start, re-read that task's section of the plan: what you remember of it is a summary.
- If the working tree shows partial progress on an incomplete task, surface it to the user: "Task 5 has partial state in the working tree. Continue from here, or revert and restart Task 5?"

### Plan file outlives the change

After Finish, do not delete the plan file from `docs/plans/`: it records how this change was decided and executed, and commit messages can reference it.

---

## The exit gate sentence

The Route → PLAN exit gate per the SKILL.md table:

> **Route (PLAN only): plan file written, self-reviewed, and true to the confirmed playback (or, Clarify skipped, confirmed by the user).**

In evidence form:

> Plan written at `docs/plans/<github-id>/<slug>.md`. Checked against the playback: `<no departures | the departure, and the user's answer on it | Clarify skipped: the user's confirmation of this plan, quoted>`.

A departure is a change to data, flow, wording, looks or scope that the playback did not show. Ask about that point alone, not about the plan.

If a docs checkpoint commit was made, the gate also records:

> Docs checkpoint at SHA `<sha>` (commit message: `<message>`).

If the sentence cannot be stated with the plan path, the playback check, and the optional checkpoint SHA, the PLAN sub-step has not exited.
