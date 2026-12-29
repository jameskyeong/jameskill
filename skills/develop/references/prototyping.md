# PROTOTYPE Discipline: Throwaway Exploration

> Adapted from Matt Pocock's prototype skill ([mattpocock/skills](https://github.com/mattpocock/skills), MIT): the LOGIC and UI split and the throwaway rules.

The non-negotiable: **a prototype answers a question; it is not delivery.** The *answer* is the deliverable; the code is throwaway by default; the chosen direction goes into a fresh PLAN run with full discipline. The relaxation lives in PROTOTYPE only and reasserts the moment a variation graduates to PLAN.

---

## Core principles

### Prototypes answer questions

Before any code, the question must be stateable in one sentence. "How should the onboarding flow be structured?" is a question; "Build the onboarding" is delivery. If the question cannot be stated, PROTOTYPE has not started: Clarify sharpens it first.

### The output is the answer, not the code

The user leaves with an *answer*: "the dropdown approach is the right one," "neither works, the real question is different," "B is closest but needs X changed." "Looks good, ship it" means "this direction is correct": translate it into Promote, never commit prototype code to main.

### Throwaway by default

The code leaves the delivery path once the answer is known, preserved under `prototype/<name>` as a primary source, never shipped. Promote-to-Plan is the exception, and even Promote starts a *fresh PLAN run*, not "keep building on the prototype branch." Prototype work is scoped to the question: adjacent production work, even "right there," is a separate PLAN run.

---

## The two shapes: LOGIC and UI

The question decides the artifact's shape. ("Shape" deliberately: "branch" is reserved for the git branch.)

### LOGIC: "does this state model / data model / business logic hold up?"

Build **one small interactive harness**: a terminal app or script that pushes the model through the cases that are hard to reason about on paper (weird transitions, concurrent updates, boundary states). One artifact is correct here: the comparison is model versus reality, not design A versus B.

LOGIC harness rules:

- **One command to run.** Whatever the project's existing task runner supports.
- **Surface the state.** After every action, print the full relevant state so each transition is visible.
- **No persistence by default.** State lives in memory. If the question explicitly involves a database, use a scratch store with an unmistakable throwaway name.

### UI: "how should this work?" / "which approach fits?"

A question about looks alone (layout, position, size) is settled in Clarify on rendered mockups (`references/grilling.md`). Come here when the variation has to be used to be judged.

Build **two or three meaningfully different variations**, presented side by side (rules below).

### Picking the shape

Identify the question from the user's prompt, the surrounding code, or by asking. If genuinely ambiguous and the user is unreachable, default by the surrounding code (a backend module → LOGIC; a page or component → UI) and state the assumption at the top of the prototype.

---

## Time-box discipline

Every prototype has a budget stated up front. When it expires, the question is either answered (the route exits) or killed (the route exits with "the question is unanswered with this much effort; either re-Clarify the question or accept the unknown").

Typical budgets:
- **Small prototype** (single approach, low stakes): 30 minutes - 2 hours.
- **Medium prototype** (2-3 variations to compare): 2-4 hours.
- **Large prototype** (architectural exploration): half day to a day.

Running past budget: stop. Either:
- The question was larger than expected: surface this to the user, propose a re-Clarify or a budget extension (an extension is a deliberate decision, not drift).
- The approach is fighting the codebase or the constraints: that is the answer (the approach does not fit), and the route can exit with that finding.

---

## Variation discipline (UI shape)

A LOGIC prototype is one harness by design; these rules apply to UI.

- **Two or three variations minimum.** One cannot answer "which approach fits." If only one direction makes sense and it is not a LOGIC question, the work is probably DIRECT or PLAN, not PROTOTYPE.
- **Variations are meaningfully different**: in structure, approach, or trade-off, not just styling.
- **Each variation is small enough to build within the time-box.** If one takes the whole budget, back off to higher-level sketches.
- **Variations are presented side by side.** The choice is comparative.

---

## TDD intentionally relaxed

Prototype code does not require tests:

- No RED step. The "test" is the user looking at it.
- No GREEN scope discipline. Literals, hardcoded values, copy-paste: whatever gets the variation visible fastest.
- No REFACTOR.
- No Peer-review subagent dispatch. The user is the reviewer.
- No Verify suite expansion. The existing full suite still runs and still passes; no new tests for prototype-only code.

**Where TDD reasserts**: on Promote, the PLAN run starts from scratch: fresh Clarify (prototype findings as input), fresh plan file, fresh RED tests. The answer graduates; the code does not.

---

## User review: the explicit step

The agent never declares "the prototype is good" and never exits the route without the user's explicit choice:

- Present the variations. UI: run them and screenshot; code: link the branch / files / scratch outputs; data: show the resulting tables / outputs.
- State the trade-offs observed in each: "A is faster but more complex; B is simpler but has the X limitation."
- The user decides: Discard all, Promote variation N, or Re-Clarify.

---

## Discard vs Promote-to-Plan

### Discard (the default): preserve, don't delete

The code is **preserved, not deleted**: rename (or re-point) the branch to `prototype/<name>` and leave it. It becomes a **primary source**: a later PLAN run's plan file or issue points at `prototype/<name>` ("approach B looked like this") instead of re-describing it from memory. Nothing on a `prototype/` branch ever merges. Discard never goes through `references/finishing.md`'s branch-deletion path.

Before Discard:
- Capture the *answer* where future work will find it: the glossary, an issue comment, a doc.
- Record the pointer: name the `prototype/<name>` branch next to the answer.
- Confirm with the user.

### Promote-to-Plan

- **Do not keep building on the prototype branch.** No code graduates; no extending it, adding tests, and opening a PR.
- **Start a fresh PLAN run.** The chosen approach is input to Clarify; PLAN produces its plan file normally; execute with full TDD, Peer-review, Verify. That PLAN run has its own Finish.
- **The prototype branch is parked under `prototype/<name>`** as the primary source the plan file points at.

---

## Edge cases

**The question was wrong** (e.g. onboarding prototyping shows the real problem is in account setup): stop the current variations; ask "Prototyping the onboarding flow surfaced that the real question is X. Continue with onboarding variations, or re-Clarify around X?" On a pivot, restart Clarify with the new question, record the finding (the original question was not the right one), and park the branch under `prototype/<name>` per Discard.

**User wants to ship as-is:** translate into Promote and surface the cost: "I can deploy this as-is, but the prototype code skipped tests, peer-review, and the full verify suite. The cleaner path is Promote to PLAN: same approach, with the discipline that catches what prototype-grade code typically misses. Deploy as-is, or Promote?" If they still want as-is, it is their call, but the cost is surfaced, not silently absorbed.

**Prototype touches shared files:**
- Branch from a clean main, never on top of an unmerged feature branch.
- Shared-file modifications are reverted as part of Discard. Promote reproduces their *content* in the fresh PLAN run; the modification itself does not stay.
- A structural change to shared files the findings require is its own PLAN run after the prototype, not piggy-backed on its commits.

**Both variations work:** a finding, not a failure. Capture "both A and B work; no strong preference" where the answer would have gone; pick one (often the simpler) and Promote, with the user's confirmation.

---

## The exit gate sentence

PROTOTYPE's work product is not a committed change, so its gate differs:

> **Question**: `<one sentence>`.
> **Shape**: `<LOGIC | UI>`.
> **Artifacts built**: `<LOGIC: the harness and the cases it exercised | UI: variations with one-line summaries>`.
> **Time-box**: `<budget>` (actual: `<time taken>`).
> **User review**: presented. User chose: `<Discard | Promote variation N | Re-Clarify>`.
> **If Discard**: branch preserved as `prototype/<name>`; finding captured at `<location>` with a pointer to the branch.
> **If Promote**: fresh PLAN run started at `<plan file path>`; prototype branch parked as `prototype/<name>`.
> **If Re-Clarify**: original question replaced with `<new question>`; restart Clarify.

If the sentence cannot be stated with the user's choice and its follow-on action, PROTOTYPE has not exited.
