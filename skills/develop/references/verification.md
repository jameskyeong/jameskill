# Verification: Evidence Before Assertion

The non-negotiable: **a completion claim is a statement about what you observed, not about what you expect.**

---

## The core principle

A completion claim has three components, in this order:

1. **What you ran**: the exact command, context and arguments.
2. **What you observed**: the actual output, not a summary, not a paraphrase, not "it passed."
3. **What you conclude**: drawn from (1) and (2), not from prior expectation.

Any one missing → the claim is asserted, not verified. The verified form: **I ran `<command>` and observed `<output>`. Therefore `<conclusion>`.** A claim that skips one of the three is soft language even without a banned phrase ("The endpoint works now" has the inference only).

---

## Forbidden language

| Banned phrase | What it usually masks | Replacement |
|---|---|---|
| "should work" | reasoned, not run | "I ran `<command>` and observed `<output line>`" |
| "seems to pass" | ran, did not read the output | "I ran `<command>` and the output's last line was `<exact text>`" |
| "probably fixed" | hypothesis, no evidence | "I reproduced the original failure with `<repro command>`, then ran `<fix verification command>` and observed `<output>`" |
| "I think it passes" | hedging an unverified claim | Either verify and remove the hedge, or state explicitly "I did not verify this; the next step is to run `<command>`" |
| "looks correct" | read the code, did not run it | "I ran `<command>` and observed `<output>`" |
| "this should be fine" | confidence without evidence | Either run the check, or admit "I have not checked X" |
| "likely works" | does not know | Either run the check, or write "unverified" explicitly |

**"I have not checked X" is allowed** and often necessary: it is evidence about what was not done, and gives the user a clear next action. The rule is "claim nothing works without evidence", not "claim everything works".

---

## Observation pitfalls

- **Summary instead of output:** a subagent's summary is not evidence; its raw output is. Ask for the raw output (prompt it to report the exact final lines of the test output and the exact diff stat) or run the command yourself and read the diff.
- **First or last line only:** read enough to know the relevant signal is there (a warning two lines above `1 passed` can mean the test hits a stub).
- **Remembering a prior run:** the question is whether it passes *now*, after the latest change. Re-run.
- **Wrong output / wrong suite:** confirm the command exercises what you claim (e.g. `npm test` may run only the unit suite, not integration).
- **Command quoted without output:** "I verified by running `npm test`" is half a claim. Quote the output lines.
- **Exit zero is not success:** a script can exit 0 and skip rows or hit the wrong table. Verify the post-state.
- **Different environment:** "tests pass locally" does not prove staging. Scope the claim to where it ran.

### Partial-output reads

Do not pour long output into the conversation. Send it to a file and read the file in three parts, all required:

```bash
<test command> > "$SCRATCH/test.log" 2>&1; echo "exit: $?"
tail -n 30 "$SCRATCH/test.log"                       # the summary line
grep -nEi "fail|error|skip|warn" "$SCRATCH/test.log"  # every signal in the middle
```

The exit code, the summary line, and every search hit are what "read the output" means here; quote them in the claim. The exit code catches a failure in a format the search misses. Reading only the head and the tail is still a partial read.

---

## Per-phase evidence

### Preflight
- **Verify:** git repo present, test runner detected (`package.json`, `Makefile`, `pyproject.toml`, or equivalent), its baseline run recorded, optional checkers noted: type checker (`tsconfig.json`, `mypy.ini`, `pyrightconfig.json`), linter (`.eslintrc*`, `biome.json`, `ruff.toml`, `.flake8`), UI driver (table below).
- **Forbidden:** "the environment looks fine."
- **Acceptable:** "I ran `git rev-parse --git-dir` and observed `.git`. I read `package.json` and saw `\"test\": \"vitest\"`."

### Clarify
- **Verify:** ambiguity checklist at 0 items, playback shown (`You decided:` / `My call:` / `Not doing:` / `Review focus:` lines), user's confirmation quoted.
- **Forbidden:** "requirements seem clear enough."
- **Acceptable:** "Ambiguity checklist after iteration 3: 0 items. Playback shown (3 decided by you, 2 my calls, 1 review focus). User confirmed: 'yes, proceed.'"

### Route (PLAN only)
- **Verify:** plan file path, and the plan compared with the confirmed playback. When Clarify was skipped: the user's confirmation of the plan, quoted.
- **Forbidden:** "the plan looks reasonable."
- **Acceptable:** "Plan written at `docs/plans/<github-id>/<slug>.md`. Checked against the playback: no departures."

### Build (per task)
- **Verify:** the failing test now passes, and the project's test command shows no failure beyond the Preflight baseline; every failure it shows is named. Quote the runner's summary line and the specific test's name and status.
- **Forbidden:** "the test passed", "tests are green."
- **Acceptable:** "Ran `pnpm test src/auth.test.ts`. Observed `✓ auth > rejects empty username (3 ms)`. Ran full suite `pnpm test`. Observed `Tests: 47 passed, 47 total`."

### Peer-review
- **Verify:** every Critical and Important finding listed by file:line with the action taken (fixed, with commit) or the user deferral. "Fixed" requires re-running the tests after the fix.
- **Forbidden:** "review findings handled."
- **Acceptable:** "Critical: src/auth.ts:42, fixed in commit `<sha>`, re-ran tests, observed `Tests: 47 passed`. Important: src/auth.ts:88, user deferred to follow-up issue."

### Verify
- **Verify:** typecheck (if available), lint (if available), full test suite, **and the UI surface driven** (if Preflight found one), every check green. If a skill named `verify` is available from the user or the repo, invoke it: it knows this project's launch commands, accounts and devices, and its procedure replaces the generic driver steps. Quote what it observed. Start the independent checks together, each writing to its own file. One line per check: command and observed summary line.
- **Forbidden:** "all checks pass"; stopping at terminal checks when Preflight reported a driver (a component can pass every unit test and still render blank).
- **Acceptable:**
  > Ran `tsc --noEmit`. Observed: no output (success).
  > Ran `eslint .`. Observed: `✨ 0 problems`.
  > Ran `pnpm test`. Observed: `Tests: 47 passed, 47 total`.
  > UI: ran `agent-browser snapshot -i` after submitting the form. Observed `[status] Saved` in the tree; console clean.
- **Acceptable (no surface):** the UI line is replaced by "No UI surface: the CLI was run against a sample input; observed <output>.".

### Finish
- **Verify:** `git status` shows the intended state (clean if committed; expected uncommitted files if Keep branch); rulings presented (or "No rulings this session" stated); the branch choice restated with its source (the user's answer, or the standing instruction by file).
- **Forbidden:** "branch is ready."
- **Acceptable:** "Ran `git status`. Observed: `nothing to commit, working tree clean`. User chose: 'open PR'."

---

## When the check cannot be run

### UI / visual changes

**A UI change is not automatically unverifiable.** Reach for the fallback only after confirming there is no driver.

| Surface | Detected by (Preflight) | Driver | What it observes |
|---|---|---|---|
| Web | `next`, `vite`, `react-dom`, `astro`, `svelte` in deps | `agent-browser` | accessibility tree, clicks, console, screenshots |
| Flutter (native) | `pubspec.yaml` | `integration_test` + `flutter drive`, or `patrol` | widget tree, taps, on-device state |
| React Native / Expo | `app.json` + `expo`, or `react-native` in deps | `maestro` | on-device flows |
| Flutter Web | `pubspec.yaml` with a web target | any web driver | it renders in a browser |
| CLI / server / library | none of the above | the runnable artifact itself | its real output |

If a driver exists, **drive it and quote what came back**; that is a real check (it catches console errors, failed requests, double-fired handlers, unresponsive controls).

- **Substitute evidence (no driver only):** before/after screenshot, ideally side by side, plus a description of what visibly changed. Offering a screenshot when a driver exists is a downgrade, not a substitute.
- **Still applies:** any behavior (event handlers, state transitions) gets a unit test under normal TDD, driver or not.
- **Forbidden:** "the layout looks better now."
- **Acceptable (driver):** "Ran `agent-browser click @e4` then `snapshot -i`. Observed: `[dialog] Delete this item?` present; console clean."
- **Acceptable (no driver):** "No driver installed for this surface. Before: <screenshot or description>. After: <screenshot or description>. The button is now centered within its parent container."

### Long-running suites
- **Substitute evidence:** run the targeted subset for the changed area; explicitly note the wider suite was not run.
- **Still applies:** the full suite runs before Finish or in CI, and every report of a subset run says it was a subset.
- **Forbidden:** "ran the relevant tests."
- **Acceptable:** "Ran `pnpm test src/auth/`. Observed: 14 passed. The full suite was not run in this session; CI will run it on push."

### Infra / external services
- **Substitute evidence:** dry-run or plan output (Terraform `plan`, migration `--dry-run`), sandbox/staging execution.
- **Still applies:** the actual change is verified against the actual environment before being declared shipped.
- **Forbidden:** "the migration should be safe."
- **Acceptable:** "Ran the migration in the staging environment. Observed schema change applied without error. The production migration is queued separately for the deploy window."
