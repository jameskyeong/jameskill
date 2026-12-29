# Retrospective Discipline: Compounding Deposit

The non-negotiable: **a deposit goes to the right home, and nothing is written unseen.** Develop writes without asking; Finish quotes every sentence it wrote, shared or personal, so the user can take it back. A performative deposit is worse than none.

## Whose lesson is it?

Decide this before the channel. A shared file binds everyone who works in the repo, so it takes only what is true for all of them.

| The lesson | Home |
|---|---|
| A trap in the code: without it, another contributor writes a bug | The repo: the five channels below |
| How this user checks or orders work | The user's own place: their personal `verify` skill (in their home directory) or their memory. Never the repo, and never a `verify` skill the repo owns: that one is shared |
| Unsure | The user's own place. Promoting it later is easy; taking a personal habit out of a shared file is not |
| The user's own place does not exist | Nowhere. Say the lesson in the session report and let the user decide; do not create a skill or a memory system for it |

**Never deposit a permission.** What may be pushed, merged, deployed, deleted or skipped is granted by the user in their own instruction file. An agent that writes "the user always approves this" has granted itself the next approval.

---

## The five channels

Write to a channel only when its threshold is met, with concrete content.

**Every deposit names its trigger**: the moment in this session it came from, as a `Trigger: <phase>: <what happened>` line ("Trigger: Peer-review round 2: the reviewer caught a crash on an empty cart"). Read it from the session record (the plan's `## Progress`, the review findings, the test output), not from memory. A candidate with no traceable moment is generic advice; drop it.

### Channel 1: ADR

**Threshold: the triple gate. All three must hold; any one missing → skip the ADR:**

1. **Hard to reverse**: undoing the decision later costs real migration work, not a rename.
2. **Surprising without context**: a future reader would ask "why on earth is it done this way?"
3. **The result of a real trade-off**: viable alternatives existed and were actually weighed.

Trigger signals: a constraint not visible in the code (regulation, partner contract, prior incident); retiring or superseding a prior pattern; explicitly rejecting an alternative the next person will likely reconsider.

Not an ADR: fails any gate; a small detail with one obvious answer; a bug fix (the commit message carries the why; the regression test records it); a refactor following existing patterns; a decision already in another ADR.

**Deposit format** (if threshold met):

```
ADR: <short title>

Trigger: <phase>: <what happened this session>
Context: <1-2 sentences on the constraint or trigger>
Decision: <what was chosen>
Considered options: <brief list of alternatives evaluated>
Consequences: <follow-on implications, including what becomes harder>

Saved to: docs/adr/NNNN-<slug>.md
```

The next ADR number is the highest existing `NNNN` in `docs/adr/` + 1 (not a file count). Filename is kebab-case.

**An ADR can be a single paragraph.** Context, decision, and why in 1-3 sentences is complete; Considered-options and Consequences appear only when they earn their lines.

### Channel 2: Discipline rules

**Where it writes**: the rules the next session's reviewer will read (see `references/peer-review.md`, Axis 1), in the repo being worked on:

1. a path-scoped rule file covering the affected paths (`.claude/rules/<area>.md` and the like), if the repo has that directory;
2. otherwise a standards document (`CONTRIBUTING.md`, `CODING_STANDARDS.md`, creating the latter only when no other home exists, and saying so);
3. `CLAUDE.md` only for a one-line pointer to one of the above, and only within any size limit the repo sets for it.

`skills/develop/references/` is the target only when the repo being worked on is this plugin itself. Never write into the installed plugin copy: the next update overwrites it.

**Threshold**: A phase revealed a new failure mode, anti-pattern, edge case, or recurring issue *that the repo's rules do not already cover*.

Trigger signals (any of):
- Verify caught what should have been blocked earlier; a Peer-review finding recurs in this codebase; a Clarify ambiguity the 5-category checklist almost missed; an unanticipated DIAGNOSE/PROTOTYPE edge case; a subagent coordination pattern worth recording.
- **Process moments** (where the richest lessons usually sit): the user corrected the agent ("no, I meant…", "I said that already"); work was reverted or redone; the agent re-read files after a compaction to find its place; a plan step changed or appeared without a record; a "done" claim came without evidence in the same turn; a review point was acknowledged but not acted on. A moment on this list is a place to look, not a proposal: the threshold still decides.
- **After DIAGNOSE: what would have prevented this bug?** Route the answer: a missing seam → an ADR candidate (the bug fix itself is never the ADR; the seam decision it exposed can be, if it passes the triple gate); a confused term → the glossary; a mechanical cause a lint rule, hook, or test could catch → Channel 5 (an automated check).

Not a rule update: a one-off mistake unlikely to recur; a finding already in the target file; anything with no information beyond `SKILL.md` or the target file (a paraphrase).

**Deposit format** (if threshold met):

```
Rule update: <path of the rule file>

Trigger: <phase>: <what happened this session>
Section to append: <existing section name, or "new section: <name>">

Content:
<draft paragraph or bullet: concrete, attributable, with enough context to be useful out of session>

Appended to: <path>
```

When the repo is this plugin, the agent identifies the right reference file (one of `grilling.md`, `planning.md`, `diagnosis.md`, `prototyping.md`, `tdd-discipline.md`, `peer-review.md`, `verification.md`, `finishing.md`, `subagent-patterns.md`, `retrospective.md`, `run-log.md`, `communication-style.md`).

### Channel 3: Domain glossary (final sweep)

The glossary is `GLOSSARY.md` if the project has one, else `CONTEXT.md`. Write to the file that exists; when neither does, the first accepted entry (inline or here) creates `GLOSSARY.md`.

**The primary deposit path is inline** (per `references/grilling.md`): a term is written the moment it resolves. This channel is the **final sweep** for terms introduced, redefined, or contested but never deposited inline.

**Threshold**: A term was introduced, redefined, or contested during this session, was not deposited inline, and future contributors will need to use it consistently.

Trigger signals: a coined feature name used across files; a term meaning something specific here that differs from the obvious reading; an "Avoid" antonym surfaced (a term users will *almost* reach for that means something else); a renaming (flag the old term as deprecated).

Not a glossary update: a term already in the glossary; a throwaway phrase used once; a standard programming term with no project-specific meaning.

**Deposit format** (if threshold met):

```
Glossary entry (<GLOSSARY.md or CONTEXT.md>):

Trigger: <phase>: <where the term was introduced or contested>
Term: <name>
Section: <existing section name, or "new section: <name>">

Entry:
**<Term>**:
<definition: one to three sentences, ground in concrete project artifacts>
_Avoid_: <one or two confusable terms with brief reason>

Appended to: <path>
```

### Channel 4: `.out-of-scope/` rejection knowledge base

**Threshold**: The user rejected a proposal, feature, or approach during this session *with a load-bearing reason*, and a future session is likely to re-propose it.

Trigger signals: a Clarify approach or scope item the user excluded, with reasoning recorded nowhere else; a Peer-review or Retrospective proposal declined for a reason that will still hold; a feature request closed as wontfix with rationale.

Not an out-of-scope entry:
- Deferrals: "later" is not "rejected"; a deferred item belongs in an issue.
- Rejections whose reason is circumstantial ("no time this sprint").
- Anything an existing concept file covers: append the new occurrence to that file. One file per **concept**, not per occurrence: a "night theme" request lands in the existing `dark-mode.md`.

**Deposit format** (if threshold met):

```
.out-of-scope/ record: <concept>.md

Trigger: <phase>: <the rejection this session>
Why rejected: <the load-bearing reason, 1-3 sentences>
Prior requests: <this session's occurrence; future ones append here>

Saved to: .out-of-scope/<concept-slug>.md
```

Clarify scans `.out-of-scope/` at session start (see `references/grilling.md`).

### Channel 5: Automated checks

**Threshold**: a mistake this session (caught by Verify, Peer-review, or the user) was **mechanical**: a fixed syntactic pattern, a banned API, an import shape, a file-location rule, something a lint rule, a hook, a type, or a test could have caught without judgment.

Read the repo's own check commands first (its `package.json` or build-tool `lint` / `check` scripts, its CI workflow). **A check that already exists but is not wired in, or is silenced, is itself the finding**: log wiring it instead of writing a new one.

Not a check: anything that needs judgment (naming quality, design, whether a test is meaningful). Those stay in Channel 2.

**Deposit format** (if threshold met):

```
Check: <what it catches>

Trigger: <phase>: <the mistake this session>
Form: <lint rule / hook / type / test, and the exact pattern it fails on>
Hook point: <lint config, pre-commit hook, CI step, test file>
Existing check to wire instead: <command, or "none">

Logged as: a follow-up for the next run
```

**Log it; do not build it now.** Append `Follow-up: <check> (<hook point>)` to the run log (see `references/run-log.md`) **and** to `$(git rev-parse --git-dir)/develop/follow-ups.md`, the one file every run's Preflight reads. Finish lists it; the next `/develop` run surfaces it before Clarify as its first task; the line is removed from `follow-ups.md` once the check is built. Never built in this run: Verify already approved this diff, and a new check can fail on code far outside this change.

---

## The phase mechanics

1. **Run only after Verify exits green.** If Verify failed, fix Verify first.
2. **Check each channel in order:** ADR → rules → glossary (final sweep) → `.out-of-scope/` → checks. Each threshold is decided independently.
3. **No threshold met:** the channel checks stay silent, but the outcome does not. Say "Retrospective: no compounding-worthy artifacts this session." to the user, log it in the run log, and proceed to Finish. Never invent deposits.
4. **Pick the home first** (*Whose lesson is it?*), then the channel.
5. **Write it immediately**, without asking. A shared file is also `git add`ed; it lands in the same commit as the implementation. Follow the repo's own rule for ADR numbers and file limits.
6. **Log it.** Shared: `Deposit: <path> | <the sentence added>`. Personal: `Deposit (personal): <path>` and nothing more, because on PLAN the log is committed with the plan file. Finish quotes the personal ones from the file itself.
7. **Taken back?** Remove it in a new commit, and do not write it again in a later session.

---

## Anti-patterns

- **Performative deposit:** depositing because the phase exists. Hold every threshold strictly; correctly finding no deposit is success.
- **Paraphrase:** a rule update must carry at least one piece of information not already in `SKILL.md` or the target file. Otherwise reject.
- **ADR for a bug fix:** "we found bug X and fixed it Y way" is the commit message plus the regression test, not an ADR.
- **Glossary entry without `_Avoid_`:** every entry carries at least one `_Avoid_` antonym. If none comes to mind, the term is probably too obvious to need an entry.
- **Personal habit in a shared file:** a rule about how one person likes to work, written where the whole team has to follow it.
- **Unreported deposit:** a shared file changed or a personal file changed and the session report does not quote it.
- **Not a documentation phase:** no tutorials, user-facing READMEs, or marketing copy. Every deposit must answer "what does a future develop session in this repo benefit from knowing?"

---

## Edge cases

- **Resumed plan:** retrospect only on tasks completed this session; compare against project state, so no duplicate of a deposit a prior session already made.
- **PROTOTYPE Discard:** Retrospective still runs; which approaches failed and why can go to a rule file or an ADR-as-negative-decision, naming the `prototype/<name>` branch as the primary source.
- **PROTOTYPE Promote:** Retrospective runs at the end of the fresh PLAN run, not at the prototype's exit.
- **Nothing to deposit:** exit with "Retrospective: no compounding-worthy artifacts this session." The usual outcome for small DIRECT changes.
- **Deposit touches a linted or built file** (e.g. a markdown linter wired into the build): re-run Verify before Finish. Deposits to `docs/adr/`, rule files, the glossary and `.out-of-scope/` normally do not.
