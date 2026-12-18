# Peer-review Discipline: Independent Diff Review

The non-negotiable: **the reviewer sees the diff, not the journey.** Findings are grounded in what the code now is, not how it came to be.

---

## The two axes

Every review covers two axes, evaluated independently. Code can be standards-compliant and spec-deficient, or spec-compliant and standards-violating; both kinds of findings count.

### Axis 1: Standards compliance

Sources, in priority order:

1. **Instruction and rule files**: `CLAUDE.md` at the root and in the changed directories, `AGENTS.md`, `CONTRIBUTING.md`, `CODING_STANDARDS.md`, and path-scoped rule directories such as `.claude/rules/` (only the rules whose paths cover the changed files). Search for them before dispatch; a rule file that never reaches the reviewer is a rule nobody enforces. These take precedence.
2. **The glossary**: `GLOSSARY.md` if it exists, else `CONTEXT.md`: domain terms, decisions, naming conventions.
3. **Existing conventions observed in the surrounding files**: naming, error handling, file organization, test layout.

Pass every standards file to the reviewer **by path**, like the spec and the diff.

Standards findings answer: *Does the new code match how this codebase has decided to do things?* (`handle_auth` among `handleAuth` handlers is a finding even if it works.)

The axis also carries a **built-in smell baseline**, twelve classic code smells (Fowler) checked regardless of how sparse the project's docs are:

| Smell | Fix direction |
|---|---|
| Duplicated code | Extract the shared shape once |
| Long function | Extract until each piece does one nameable thing |
| Large module / class | Split by responsibility |
| Long parameter list | Group into an object the domain can name |
| Divergent change | One module changing for many unrelated reasons → split by reason |
| Shotgun surgery | One change touching many modules → consolidate the concern |
| Feature envy | Logic living far from the data it uses → move it to the data |
| Data clumps | The same fields always traveling together → make the type |
| Primitive obsession | Domain concepts as bare strings/numbers → introduce the type |
| Message chains | `a.b().c().d()` → ask the nearest object for what you need |
| Middle man | A layer that only forwards → remove it |
| Speculative generality | Flexibility nothing uses → delete it |

Three rules govern the baseline: **the repo overrides** (an observed in-codebase convention beats the baseline); **skip what tooling enforces** (if the linter already catches it, the reviewer does not re-report it); **always a judgement call** (a smell is a prompt to look, not a mechanical violation; report it only when the fix would leave the diff genuinely better).

### Axis 2: Spec compliance

The Spec is the Clarify output or plan file content. Spec findings answer: *Does the implementation fulfill every requirement, and does it stay within scope?*

- **Missing.** A requirement from Clarify that the diff does not implement.
- **Drifted.** A requirement implemented in a way that does not match the agreed shape.
- **Added.** Behavior the diff implements that Clarify did not request (scope creep).
- **Unguarded expectation.** Behavior the spec never mentions but a reasonable user would expect: the program does not crash on an empty, huge, or duplicated input; it does not lose data on a retry. **The spec's silence on an input is not permission for that input to break the program.** Guarding a reasonable expectation is not "Added" scope creep. Start from the plan's `## Review focus` lines (or the DIRECT playback's).

Grade a spec finding by its **effect on that user**, not by whether the spec named the case: a crash on an unnamed input is at least Important.

"The spec is too vague to verify" is itself a finding.

---

## Severity definitions, sharpened

### Critical

Shipping as-is would cause **incorrect behavior, security exposure, or data loss**:

- The code does not do what Spec asked, or does it but breaks an existing contract other callers depend on.
- A vulnerability (injection, missing auth check, secret exposure, missing CSRF, missing input validation at a trust boundary).
- Data corruption or loss (mutation without backup, missing transaction, race condition on shared state).
- A regression in a previously green test.

A real Critical finding: Build re-runs (RED → GREEN → REFACTOR for the fix), then Peer-review re-runs on the fix diff.

### Important

Shipping as-is would make the codebase **materially harder to evolve or read**, without breaking correctness:

- Standards violation: naming, file organization, error handling pattern.
- Missing test coverage for a Spec requirement.
- A test asserting on implementation details rather than behavior.
- Duplication of an existing pattern (the project has a helper for X, the diff reinvented X).
- A documentation gap the next reader will pay for (non-obvious change, no comment or doc on why).

Important findings are fixed the same way, fix diff re-reviewed, unless the user explicitly defers. A deferral is captured (commit message or follow-up issue), never lost.

### Minor

The user might want to know, but the codebase is fine without the fix:

- Stylistic preference where the project's convention is unclear or neutral.
- An optimization unlikely to be load-bearing.
- A "while we're here" suggestion unrelated to the change.

Minor findings are reported, not blocked, and cause no re-loop; each one left for later is logged as a `Minor (deferred):` line (see `references/run-log.md`) so Finish can report it.

**Grading discipline.** For **style and structure** findings, when in doubt, default down a level (inflation is the common error there). **Behavior** findings are graded by their effect on the user (Axis 2), so a crash on an unnamed input does not slide down to Minor. A finding that traces back to neither axis is Minor at most.

---

## The fix-loop circuit breaker

The cap and the count rule are in SKILL.md. At the cap, compile every remaining finding with its status (what was attempted, why it still stands) and let the user rule on each one (fix now / defer with a note / reject with reasoning).

The telltale pattern: each fix round surfaces new findings in code the previous fix touched, which means the structure around the change is wrong; surface it as such. Both directions are violations: stopping before the cap pre-judges the findings, and running past it burns rounds converging on nothing.

### A re-review judges the fix, not the whole change again

A full re-review keeps finding things in code untouched since round 1, which the breaker misreads as a structural problem. So each fix is proved by its own test, and the re-review is scoped to the fix:

1. **Snapshot what was reviewed**, right before dispatching each round, without a commit or a stash:

   ```bash
   I=$(mktemp) && GIT_INDEX_FILE=$I git read-tree HEAD && GIT_INDEX_FILE=$I git add -A \
     && SNAP=$(GIT_INDEX_FILE=$I git write-tree) && rm -f "$I"
   ```

   This writes the working tree as a tree object through a throwaway index; the real index and `refs/stash` stay untouched. Log `Review snapshot (round N): <SNAP>` in the run log.
2. **Fix each Critical/Important finding through the Build loop:** a failing test that shows the finding, then the fix, then the project's test command.
3. **Re-review with two files:** the **fix diff** `git diff <SNAP>` (after `git add -N` on files created since) as the scope, and the regenerated full diff `git diff BASE` as context only, plus the previous round's findings.
4. **The reviewer answers per previous finding** `ADDRESSED` or `NOT ADDRESSED`, and reports new problems **only inside the fix diff**. Anything it notices outside the fix diff is logged as `Minor (deferred):` and does not start another round.

---

## When to push back on a finding

- Push back with reasoning: state the specific reason the finding is wrong ("the cited test exercises the old contract that ADR 0007 retired").
- Do not silently ignore. A rejection is captured: "Critical at src/auth.ts:42, rejected because <reason>." A finding that is not real is marked **rejected: not a real issue** with a one-sentence reason.
- Do not agree performatively. Every accepted finding produces a specific action (a fix, a deferral note, or a rejection with reasoning), recorded next to the finding.
- Require articulation either way: pushing back on a real Critical finding on a feeling is reckless; pushing back on a misapplied Standards finding you can explain is correct.
- A finding attributed to the wrong axis (a naming issue called a spec miss, or the reverse): push back and ask for clarification.

---

## The subagent prompt: what it must contain

1. **Role and constraint.** "You are an independent code reviewer. You have NOT seen the implementation process, only the diff and the spec."
2. **The Standards axis content: by file path.** The instruction and rule files found for the changed paths and the glossary (see Axis 1), plus a one-paragraph summary of observed conventions from the surrounding files.
3. **The Spec axis content: by file path.** The run file holding the approved Clarify playback (DIRECT and DIAGNOSE; see `references/run-log.md`) or the plan file (PLAN). Never pasted inline.
4. **The diff: by file path, not pasted, working tree included.** Run `git add -N <new files>` so untracked files appear, then write `git diff BASE` to a scratch file and hand over the path. A pasted diff parks permanently in the reviewer's context and crowds out the standards and spec.
   - **Why not `BASE..HEAD`:** that range holds only commits. DIRECT commits nothing before Finish, so it is empty; on any route it misses untracked files.
   - **BASE** is the one recorded at Build start (SKILL.md), never a guessed "branch root".
   - **Refuse an empty or foreign range.** Before dispatch, confirm the scratch diff is non-empty and `git merge-base --is-ancestor BASE HEAD` succeeds. An empty diff comes back "No issues found" and looks like a pass.
5. **The output format.** Each finding: Severity, Axis (Standards or Spec), File:line, Issue, Suggestion. Then a **"Declined to judge"** list: every behavior the reviewer considered and set aside. The orchestrator decides each line as a `Ruling:` and logs it (see `references/run-log.md`).
6. **The "no false findings" instruction.** "If no issues found, state 'No issues found'; do not invent findings."

On the dispatch itself:

- **A fresh agent, never a fork.** Dispatch a named agent type. A fork inherits the whole implementing conversation (the author bias the review exists to escape) and ignores any model override.
- **Name the model tier.** An unnamed dispatch inherits the orchestrator's tier, multiplied across rounds. The first review is the run's final whole-branch review: most capable tier. Re-review rounds: mid tier, the reviewer floor. A re-review gets the fix diff as scope and the regenerated full diff as context (see *A re-review judges the fix*).
- **No skills, no sub-dispatch.** Both templates carry the line "Do not invoke skills and do not dispatch subagents"; keep it.
- **Pass spec, diff and rule files by path**, never pasted.
- **Wait for the report.** If the harness runs subagents in the background, triage starts only after the review returns; never fill in findings from what you expect it to say.

### The prompt template

```
You are an independent code reviewer. You have NOT seen the implementation process, only the diff and the spec.
Do not invoke skills and do not dispatch subagents: do the review yourself and report.

## Your review axes

### Axis 1: Standards compliance
Check the diff against these project standards. Read each file at its path:
- Instruction and rule files: [paths: CLAUDE.md, AGENTS.md, CONTRIBUTING.md, CODING_STANDARDS.md, and the path-scoped rules covering the changed files]
- Glossary: [path: GLOSSARY.md or CONTEXT.md, if either exists]
- Existing code conventions observed in the surrounding files: [one-paragraph summary]

### Axis 2: Spec compliance
Read the spec file at: [path: the plan file under docs/plans/ for PLAN runs, or the run file holding the approved Clarify playback otherwise; do not paste spec content inline]

Does the implementation fulfill every requirement? Is anything missing? Is anything added that wasn't requested?

The spec is a picture of what the user wants, not an exhaustive list: a reasonable user's expectation is a requirement, and the spec's silence on an input is not permission for that input to break the program. Start with the "Review focus" lines in the spec file. Grade such findings by their effect on that user.

## Review the following diff:
Read the diff file at: [scratch-file path: `git diff BASE` with new files registered via `git add -N`; do not paste the diff inline]

## Output format
For each finding, state:
- **Severity**: Critical / Important / Minor
- **Axis**: Standards / Spec
- **File:line**: location
- **Issue**: what's wrong
- **Suggestion**: how to fix

Then list under "Declined to judge" every behavior you considered and set aside, with one line on why. An empty list is fine; a silent omission is not.

If no issues found, state "No issues found"; do not invent findings.
```

### The re-review template (rounds 2 and 3)

Same role line, the same "do not invoke skills or dispatch subagents" line, and the same Axis 1 and Axis 2 inputs. Replace the diff and output sections with:

```
## What to judge
Previous round's findings: [scratch-file path: the findings list, numbered]
Fix diff, your scope: [scratch-file path: `git diff <SNAP>` with files created since registered via `git add -N`]
Full diff, context only: [scratch-file path: `git diff BASE`]

## Output format
For each previous finding, by number: ADDRESSED or NOT ADDRESSED, with one line of evidence from the fix diff.
Then any new finding, only inside the fix diff, in the usual format (Severity, Axis, File:line, Issue, Suggestion).
Anything you notice outside the fix diff: list it under "Outside the fix" in one line each; it is logged for later and does not start another round.
Then "Declined to judge", as before.
```

---

## Self-review fallback

The implementing agent may triage findings but never *be* the reviewer. The one exception: **no fresh reviewer can be dispatched at all** (no subagent tool, or develop runs inside a subagent that cannot spawn one). Then, and only then, run the same template inline, label the result `Self-review (not independent: no reviewer could be dispatched)`, log it as a `Ruling:`, and say so in the Finish report with a recommendation to get an independent review before merging.

---

## Edge cases

- **"No issues found".** Allowed; a clean review is a green light. Sanity-check for a lazy pass: a large diff with an empty review; files with strong conventions and no comment on conformance; many spec requirements and none enumerated as verified. When in doubt, re-dispatch with a sharper prompt: "Specifically verify that each of these requirements is implemented: [list]."
- **10+ findings on a normal-sized diff.** Triage by severity first (the real Important ones are often 1-2). Findings clustered on one root cause (e.g. the implementation does not match the spec at all): re-Clarify or re-Build, not finding-by-finding fixes. Genuinely distributed: fix Critical and Important, defer Minor, and note the volume as a process signal (Clarify was probably too shallow).
- **User defers an Important finding.** Capture it in the commit message or a follow-up issue, stating *what* and *why* ("deferring the missing success-path test; will add in PR #N").
- **User wants to ship a Critical unaddressed.** Critical findings cannot be deferred. Shipping one is a project-level decision the user owns (ship/no-ship); surface the cost clearly, never silently agree.
- **Reviewer calls correct code broken.** Push back with specific reasoning, captured. If the user sides with the reviewer, fix; if with the implementer, the rejection stands.

---

## The exit gate sentence

> **Findings:** `<N>`. Critical: `<list with action taken>`. Important: `<list with action taken or deferral note>`. Minor: `<list, noted only>`. **All Critical and Important findings resolved or explicitly user-deferred.**

A clean review:

> **Findings: 0.** Subagent reviewed `git diff <BASE>` (`<N files, +X/−Y>`, working tree included) against `<spec source>`. Output: "No issues found."

Without this sentence, with a specific list of findings and actions, Peer-review has not exited.
