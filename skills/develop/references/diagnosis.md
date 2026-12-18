# DIAGNOSE Discipline: Bug-First Workflow

> Adapted from Matt Pocock's diagnosing-bugs skill ([mattpocock/skills](https://github.com/mattpocock/skills), MIT). The loop-construction menu in step 1 follows its list.

The non-negotiable: **a fast, deterministic pass/fail signal that captures the bug (ideally a failing test) is the goal of Reproduce.** Changing code without a failing signal that proves the change matters is guess-and-check.

A vague bug report ("something is broken") cannot start DIAGNOSE: Clarify narrows it until "the failing test would look like X" is possible. Do not skip a step: no jumping from Reproduce to Fix, no "the symptom is gone" in place of Regression-prevent.

---

## The five steps

### 1. Reproduce: build the feedback loop

Every later step (bisection, hypothesis-testing, fix-verification) runs this loop, so spend disproportionate effort here; be aggressive and creative before concluding a loop cannot be built. The signal fails *because of the bug*, not because of setup, a typo, or an environment difference: it passes when the bug is fixed, fails when the bug is present.

**Loop-construction menu (try in roughly this order):**

1. **Failing test** at whatever seam reaches the bug (unit, integration, e2e). The preferred form: it enters the suite at Regression-prevent with no translation.
2. **HTTP script** (`curl` or equivalent) against a running dev server, asserting on status and body.
3. **CLI invocation** with a fixture input, diffing output against a known-good snapshot.
4. **Headless browser script** that drives the UI and asserts on DOM, console, or network.
5. **Trace replay**: capture a real request / payload / event log to disk; replay it through the code path in isolation.
6. **Throwaway harness**: a minimal subset of the system (one service, stubbed deps) that exercises the bug's code path with a single call.
7. **Fuzz loop**: for "sometimes wrong output" bugs, run hundreds of randomized inputs and detect the failure mode.
8. **Bisection harness**: if the bug appeared between two known states (commit, dataset, version), automate "check state X" so `git bisect run` can consume it.
9. **Differential run**: same input through old vs new version (or two configs), diff the outputs.

**Iterate on the loop itself.** Once a loop exists, sharpen it: faster (cache setup, narrow the scope), sharper signal (assert on the specific symptom, not "didn't crash"), more deterministic (pin time, seed RNG, isolate the filesystem). A 2-second deterministic loop is a different tool than a 30-second flaky one. The loop need not be elegant, only deterministic and bug-specific.

**Redact as you build.** Reproduction loops get pasted into reports, commit messages, and issue comments; never bake secrets into them. Credentials and tokens enter the loop through environment variables, not literals; when output containing a secret must be shown, show `<REDACTED>` in its place.

**Non-deterministic bugs:** the goal is a *higher reproduction rate*, not instant cleanliness. Loop the trigger 100×, add stress, narrow timing windows. A 50%-reproduction bug is debuggable; a 1% bug is not. Raise the rate first (see the intermittent-bug edge case).

**If no loop can be built:** stop and say so explicitly: list what was tried, then ask the user for environment access, a captured artifact (HAR file, log dump, recording), or permission for temporary instrumentation. Do not proceed to Investigate without a loop.

**Exit condition**: the loop runs, fails, and the failure points at the bug. A failure pointing at a setup error or a fixture issue means Reproduce has not exited; fix the setup first.

### 2. Minimize: trim the reproduction

Trim until the test exercises *only* the bug-causing surface:
- Remove one fixture / one step / one input field at a time.
- After each removal, re-run the test. Still fails: the removal was safe. Now passes: the removed piece was load-bearing; restore it.
- Stop when further removals make the test pass.

The minimized test is the regression net: it stays in the suite after the fix.

**Exit condition**: the test still fails, and no further removal would keep it failing without changing the bug-relevant surface. The minimized test is readable in under 60 seconds.

### 3. Investigate: ranked hypotheses, then code reading

Do *not* change code in this step. Hypotheses are confirmed by reading; code-changing is Fix.

- **List 3-5 candidate hypotheses before testing any** (committing to the first plausible story is anchoring). State each explicitly: "the bug happens because function X returns a stale value when input Y is reset between calls."
- **Each hypothesis is falsifiable, with a stated prediction.** "If X is the cause, then Y": "if the cache is stale, clearing it between the two calls makes the test pass."
- **Rank by likelihood and show the list to the user** (non-blocking: investigation continues while they read; a user who knows the system often re-ranks in one sentence).
- Read the relevant code top-ranked first, following the code path the minimized test exercises.
- Top hypothesis confirmed: proceed to Fix. Refuted: strike it and move down the list; if the list empties, re-enumerate with what the refutations taught you (do not start changing code to "see what happens").
- The hypothesis must account for *why* the symptom appears in the reported scenario. If it points at a deeper cause that could surface elsewhere, tell the user: "this explains your symptom but also predicts the same root cause could produce X and Y. Worth checking those before declaring fixed?"
- **When reading alone cannot settle a hypothesis**, bounded temporary instrumentation is allowed: targeted logging at the exact points the prediction names, one variable at a time, never "log everything and grep." Tag every temporary line with a per-session marker (`[DEBUG-a4f2]`) so cleanup before the Fix commit is a single grep. Instrumented evidence counts as reading, not as fixing.

**Exit condition**: a confirmed hypothesis stated as one sentence: "The bug is in X, caused by Y, fixable by Z."

### 4. Fix: minimum change that makes the test pass

GREEN discipline from `references/tdd-discipline.md`: the smallest code change that makes the minimized test pass without breaking other tests.

- The Fix is exactly the surface the confirmed hypothesis identified, nothing more. No "while I'm here" improvements to surrounding code.
- Related-but-different bugs the investigation surfaced become follow-up issues, fixed in a separate cycle.

**Exit condition**: minimized test passes, full suite still passes, output observed directly.

A failed fix returns to Investigate (cap and count: SKILL.md's circuit breaker). The telltale pattern that the architecture is wrong, not the hypothesis: each fix reveals new coupling, new shared state, or a new symptom elsewhere, and each needs "just one more" adjacent change.

### 5. Regression-prevent: the test stays

The minimized test enters the suite permanently.

**The revert ritual: prove the test guards the bug.** With the fix in place and the test green: temporarily revert the fix, prove the revert landed, run the test, **observe it fail**; restore the fix, prove it is back, run again, observe it pass. It is the only direct evidence that the test fails *because of this bug* rather than passing vacuously.

The procedure. `<fix files>` are the files the fix changed or created, never the test file; `$SCRATCH` is any scratch directory outside the repo:

```bash
git add -N <new fix files>                                  # only if the fix created files
git diff HEAD -- <fix files> > "$SCRATCH/fix.patch" \
  && git apply -R "$SCRATCH/fix.patch" \
  && git diff --stat HEAD -- <fix files>                    # must print nothing: the fix is out
# run the test → observe RED
git apply "$SCRATCH/fix.patch" \
  && git diff --stat HEAD -- <fix files>                    # the fix is back
# run the test → observe GREEN
```

- **Never `git stash` for this.** `refs/stash` is shared by every session and worktree on the repo. Observed in a consuming repo: `git stash push -- <path>` failed on an untracked file, the following `git stash pop` restored another session's stash, and 11 files were left with conflict markers.
- **Chain with `&&`.** If writing or reverse-applying the patch fails, nothing after it runs, so a failed revert can never be mistaken for a red test.
- **The empty `--stat` is the proof.** A red run without it may be red for another reason (a typo in the revert, a stale build), and a green run without it may mean the revert never happened.
- **Fix and test share a file:** edit the patch to drop the test hunks before reverse-applying, then check the `--stat` names only fix lines.

The discipline:
- If the Reproduce loop was not a test (HTTP script, harness, bisection run), convert the minimized reproduction into a test at the closest seam now. If no seam can host it, that absence is itself a finding; record it alongside the fix as an architecture gap.
- The test is committed alongside the fix, in the same commit.
- The test is not modified later "to clean it up" in a way that would make it stop exercising the original bug.
- If the test exercises an edge case the rest of the suite does not (test data, fixture state), that fixture stays too.
- If the bug had a tracking number (issue, incident report), the test's name or comment includes it.

**Exit condition**: the test is in the committed diff; the diff also contains the fix; the full suite is green.

---

## Anti-patterns

- **Changing code without a hypothesis / hypothesis-shopping.** Every code change traces to a stated, confirmed hypothesis; testing a hypothesis by editing code (fix A, then B, until one works) means you are in the wrong step. Cannot state it in one sentence: return to Investigate.
- **"Fixing" the test instead of the bug.** The test asserts the user-observed correct behavior, not the current buggy one; never loosen assertions or skip the triggering input. A test that passes against buggy code is wrong.
- **Declaring victory when the symptom disappears.** Symptom-gone after changes is not evidence (cache cleared, restart, side effect); minimized-test-now-passes is.
- **Patching one symptom of a deeper bug.** Other symptoms sharing the root cause return later as "new" bugs; see the deeper-cause bullet in Investigate.
- **Changing more than the hypothesis identifies.** Rewriting neighboring functions entangles the fix; unrelated changes go in separate cycles.
- **Forgetting the regression test.** The test lands in the same commit as the fix.

---

## Edge cases

**Cannot reproduce locally** (production, user's machine, CI only):
- Capture the environmental difference: diff env vars, dependency versions, OS, data fixtures. Compare env vars by **name and presence** (or a hash), never by printing values: `env | grep KEY` or an echoed variable puts a secret into the transcript, and the transcript is a log too.
- CI-only: push a branch with the test and observe it fail in CI.
- Stub the environmental piece, e.g. a local fixture mimicking the production data shape.

Until *some* test reliably fails because of the bug, DIAGNOSE has not started.

**Intermittent bug:** identify the source of nondeterminism (races, time-of-day, randomized inputs, concurrent state); force the triggering condition (timing controls, fixed seed, deterministic clock). If it truly cannot be made deterministic, document that the regression test catches it 1-in-N runs: a flaky test that surfaces a real bug 10% of the time beats no regression net.

**Reproduction requires production data** (privacy / size / compliance): anonymize a fixture with the same shape and no real data; build a generator if many states could trigger it; or reproduce in staging. Direct production debugging (logging, reading production state) is investigation, not Reproduce: it informs the hypothesis but does not replace the minimized test.

**Bug is in a dependency:** file upstream plus a workaround in your code; or pin the last known-good version with a TODO to upgrade; or replace the dependency. The minimized test still goes in your suite: it exercises your code's protection against the bug.

**Hypothesis points at intended behavior:** a specification disagreement, not a bug. Surface it: "The code does X by design (see <code>, <ADR>, <comment>). Your expected Y conflicts with this. Should we change the design (then we need to clarify the new design), or is your expectation incorrect (then there is no bug)?" Never silently change the design under a "bug fix"; design changes get their own Clarify pass.

---

## The exit gate sentence

Per `references/verification.md` evidence form:

> **Reproduce**: ran `<test command>`. Observed: `<exact failure output>`. Test asserts: `<one-sentence summary of what the test expects>`.
>
> **Minimize**: removed `<X removals>`; remaining test exercises only `<bug-relevant surface>`. Final test runs in `<time>`.
>
> **Investigate**: ranked `<N>` hypotheses; confirmed (by reading `<files:lines>`): `<one sentence>`. Instrumentation tags removed (`grep DEBUG-` clean).
>
> **Fix**: changed `<files:lines>`. Ran the minimized test. Observed: `<pass output>`. Ran full suite. Observed: `<pass output>`.
>
> **Regression-prevent**: revert ritual. Reverted fix (revert proven by an empty `git diff --stat HEAD -- <fix files>`), observed `<failure output>`; restored, observed `<pass output>`. Minimized test committed at `<sha>` alongside the fix.

If any of the five sentences cannot be stated, the corresponding step has not exited.

Afterwards Peer-review (spec axis: the bug report), Verify, Retrospective and Finish run as on other routes. A bug fix is never an ADR by itself, but a missing seam the regression test exposed, or a term the bug report used ambiguously, can still qualify a Retrospective channel.
