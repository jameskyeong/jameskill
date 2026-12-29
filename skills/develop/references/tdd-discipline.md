# TDD Discipline: RED → GREEN → REFACTOR

The non-negotiable: **a failing test exists before a line of implementation is written.** Implementation written before its test is recovered by deletion and a fresh RED, not by retrofitting a test around the existing code.

---

## The loop

Do not move to the next step until its exit condition is observed.

| Step | Action | Exit condition |
|---|---|---|
| **RED** | Write one failing test that names the next behavior. | The test runs, fails with a message that matches your prediction, and the failure points at the missing behavior (not at a typo, not at a setup error). |
| **GREEN** | Write the minimum code to make that test pass. | The test runs and passes. Every other previously-passing test still passes. Output observed directly. |
| **REFACTOR** | Improve structure with tests staying green. | Tests pass after each individual change. The structure is meaningfully clearer or the duplication is meaningfully reduced. If neither, do not refactor. |

A cycle is **one behavior**. Not one feature, not one file. If the next test would need two or more independent behaviors to pass, the cycle is too large.

---

## RED: the failing test

### Pick the smallest meaningful behavior

The smallest behavior that, once green, leaves the system observably more correct. Good: `it("rejects an empty username")`. Bad: `it("validates the form")` (several rules collapse into one cycle). If the test description contains "and", split it; "should work correctly" is not a behavior.

If RED makes you discover an ambiguity ("what should this return when input is empty?"), that is a Clarify failure: go back, resolve, return.

### Write only at pre-agreed seams

A seam is the boundary a test attaches to: a unit's public interface, an HTTP endpoint, a CLI invocation. Seams are agreed when the user confirms the playback that lists them (`My call:` lines), or the plan file when Clarify was skipped on PLAN. On DIRECT and DIAGNOSE with Clarify skipped there is neither: state the seam in one line (`My call: test at <seam>, because <why>`) before the first test, and log it in the run file. **No test is written at a seam nobody agreed to**: it pins an interface the user never chose.

If RED needs a seam that was never agreed (the behavior is unreachable from the agreed ones), that is a Clarify gap, not a license to improvise. Surface it, agree the seam, then write the test. Fewer seams is better: test through the highest seam that can still express the failure.

When you propose a seam, give it a one-line note on what it catches, what it misses, and how fast it runs ("unit interface: catches calculation errors, misses request wiring; fast").

### Name the break: the falsifiability check

Before writing the test body, answer: **what production change would make this test fail?** Name it concretely ("if the validator stops rejecting empty usernames, this fails"). No realistic breaking change → the test is decoration; do not write it.

Expected values come from an **independent source of truth**: hand-derived literals, the spec's stated example, a captured known-good output. Never compute the expectation with the same logic the production code uses (see Tautological test).

### Predict the failure before running

State the failure message you expect, then run. If the actual failure does not match:

- **Test passes unexpectedly**: STOP. The feature already exists, the test hits a stub, or the assertion is too weak. Investigate. Do not write implementation against a test that passes.
- **Different error from expected**: usually a setup or import issue, not the missing behavior. Fix the setup first.
- **Error points at a stack frame inside the test harness**: the test is malformed. Fix the test before continuing.

### Assert on behavior, not implementation

Assert on public-visible behavior, not internal structure. Symptoms of asserting on implementation:
- The test changes on a rename, extraction, or internal restructuring while inputs and outputs stay the same.
- The test imports private/internal symbols, not the public API.
- Mock-call-count assertions (`expect(mock).toHaveBeenCalledTimes(3)`) where the count is not a contract.

---

## GREEN: the minimum implementation

### "Minimum" is literal

The **least code that makes this test pass**, not the least code that makes "the feature" work. If the test asserts one input/output pair, returning that output for that case is a legitimate first step. Generalization is REFACTOR's job or the next RED's.

If you find yourself writing implementation the test does not exercise:
- STOP.
- **Delete the extra code.** Do not keep it "as reference"; do not keep it while you author a test around it: a test written against code that already exists passes without ever having failed, which proves nothing.
- If the next behavior genuinely needs that code, write the next RED test first and let it pull the implementation back in, written fresh.

### Cheating is allowed at GREEN

Hard-coding a return value, using a literal where a calculation belongs, duplicating logic that "obviously" should be shared: all fine. **GREEN is permission to be ugly.** Do not make GREEN also do REFACTOR.

### Observe the pass directly

Read the actual output: the green line, the count of passed tests. If you cannot show the output, GREEN is not finished.

**"Other tests" means the project's suite, not your file.** A green run of the test you wrote is not a green suite. Before calling a unit of work done, run the project's test command (`npm test`, `pytest`, `cargo test`, whatever the repo uses) even when the task named one test file: a task's scope bounds the deliverable, not the verification. Report every failure that run shows by name, including ones this change did not cause; Preflight's baseline run says which failures were already there, and green means no failure beyond that baseline. A red test you watched scroll past and did not mention is a report falsified by omission. When the Preflight baseline run took over 2 minutes, run the affected subset, say so, and run the full suite at Verify. A long run goes to a file and is read by exit code, summary line, and a search for failures (see `references/verification.md`, Partial-output reads), not poured into the conversation. If the full suite at Verify shows a failure beyond the baseline that this cycle's tests did not catch, that is a coverage gap: add the missing test before declaring Verify green.

### The mutation check

After GREEN, mentally mutate the production code you just wrote (about thirty seconds): flip a comparison, off-by-one a boundary, drop a condition. **Each realistic mutation must fail at least one test.** A surviving mutation is a coverage gap; write the missing test before moving on.

When you check a mutation by actually editing the code rather than mentally, prove the edit landed before trusting the red: `git diff --stat` must show the mutated file. A "red" from a mutation that never reached the file is red for some other reason. Undo it the same way the DIAGNOSE revert ritual restores a fix (a saved patch, never `git stash`; see `references/diagnosis.md`).

---

## REFACTOR: structure only, behavior unchanged

Renames, extractions, consolidations, splitting god functions, moving code closer to its use; re-run the suite after every step. New behavior and bugs noticed while refactoring are separate RED → GREEN cycles, never part of REFACTOR. Refactors stay visible in the diff as their own commits or commit-message lines.

- **Two-test rule.** Do not refactor until the same idea appears in two tests; one example cannot show what is essential.
- **Refactor on green, never on red.** While a test fails, only implement (GREEN) or revert to the last green state. Note a refactor spotted while red and do it after GREEN.
- **Do not skip it.** Every two GREEN cycles, ask whether there is duplication the next test will reinforce; if yes, refactor now.
- **Stop when the structure is clearer.** Meaningfully clearer or less duplicated, not "perfectly clean". Ask "would the next person understand this faster than five minutes ago?" If yes, stop; if no, you over-refactored, consider reverting.

---

## Anti-patterns

- **Test-after.** Implementation first, tests confirming it (tell: tests mirror the code's structure, one per branch). Recover by writing a test for a behavior that does not exist yet (a missing case, an edge case, an error path). If the untested implementation is still uncommitted, delete it and start from RED.
- **Mock-overuse.** Mock the boundary, not the interior: the HTTP client, the database driver at the edge; real objects inside your own domain logic. "Hard without a mock" usually means the code under test has too many responsibilities.
- **Tautological test.** The assertion recomputes the expectation with the code's own logic (`expect(formatPrice(n)).toBe(`${symbol}${n.toFixed(2)}`)`); tell: the test imports or re-implements the formula. Hand-derive a literal instead: `expect(formatPrice(1234.5)).toBe("$1,234.50")`.
- **Change-detector test.** `expect(MAX_RETRIES).toBe(5)` restates a constant. Test the behavior the value produces ("gives up after the fifth failure and surfaces the last error").
- **Asserting on incidental output.** Tests that fail when an error message is reworded, a timestamp format changes, or a log line moves. Assert on the contract, not the prose.

---

## Edge cases

- **Legacy code with no tests.** Add a characterization test that pins the current behavior (even if wrong), then make the wanted change with a normal RED → GREEN cycle against it. Too entangled to test → first extract a seam, characterize at the seam, then proceed. Do not retroactively TDD the whole codebase.
- **Time pressure / production incident.** The inversion is the user's call, never the agent's: an untested change ships only on the user's explicit request, logged as a `Ruling:`. Then apply the smallest change that resolves the incident, and open a follow-up task to add the regression test before merging anything else into the affected area; that regression test is non-negotiable. Urgency alone is not an incident.
- **UI / visual changes.** UI code with behavior (event handlers, state transitions, conditional rendering) gets TDD on that behavior, not on pixels. Pure visual work: screenshot before, change, screenshot after, compare (verification, not TDD).
- **Integration boundaries.** The **adapter** (your code that calls the third-party API) gets TDD with the network mocked at the lowest reasonable layer. The **integration** (talks to the real API correctly) gets a separate suite against a sandbox or recorded fixture, run less often, as verification rather than a development driver.
- **Prototypes and exploratory spikes.** Not subject to TDD. Say it is a spike and time-box it. When it has taught what you needed, **throw it away**; do not edit it into production code. Start fresh with RED.

---

## When TDD does not apply

| Situation | Why not | What to do instead |
|---|---|---|
| One-line config change | No behavior to test that the change itself does not trivially encode | Make the change, verify the system still boots and the config is read |
| Pure documentation | No code path | Write the doc; have someone read it |
| Throwaway spike | Discovery, not delivery | Time-box, learn, discard, start fresh |
| Active production incident, on the user's explicit request | Speed matters more than discipline | Smallest safe change; regression test as the immediate follow-up |
| Visual UI alignment | Not behavior; pixel-level | Screenshot before/after; reviewer eyeballs |
| Migrating between equivalent libraries with existing tests | No new behavior, existing tests are the regression net | Run existing tests after each step of the migration |

The instinct to say "TDD does not apply to *this* work" is wrong much more often than it is right.
