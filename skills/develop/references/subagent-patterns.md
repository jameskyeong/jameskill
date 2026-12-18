# Subagent Dispatch Discipline

The non-negotiable: **dispatching a subagent does not transfer responsibility.** The orchestrator owns the work product; a subagent's report is an input to audit, not an outcome to accept on faith. Peer-review's reviewer dispatch is covered in full in `references/peer-review.md`.

---

## When to dispatch vs do it inline

```
Will the work produce a lot of intermediate context the orchestrator does not need?
├─ Yes → dispatch (context hygiene)
└─ No → ↓

Will the orchestrator's prior decisions bias the current evaluation?
├─ Yes → dispatch (independence)
└─ No → ↓

Are there 2+ pieces of work that genuinely do not share state?
├─ Yes → dispatch in parallel
└─ No → ↓

Do it inline.
```

Most of develop's work is inline. Dispatch is for the cases above, not the default.

---

## Prompt construction

Every dispatch prompt contains:

1. **Role and negative constraint.** What the subagent is and what it does *not* have ("You have NOT seen the implementation process, only the diff and the spec"), so it does not assume absent context. Plus, on every dispatch: **"Do not invoke skills and do not dispatch subagents: do the task yourself and report."** (A subagent sees the same skill list; a prompt full of "fix" can trigger develop inside it.)
2. **Context.** Whatever the work needs: for research, the question, directories and search patterns; for an evaluation, the artifact and the criteria. Missing context gets fabricated from priors, fluent but wrong.
3. **Concrete inputs.** Named paths or patterns (`src/auth.ts`, `tests/auth.test.ts`), never "look at the auth code".
4. **Output format.** The exact shape of the response ("Severity / File:line / Issue / Suggestion", "numbered list of files with one-line justifications").
5. **Evidence requirements.** Raw evidence, not just conclusions: test runs give the final summary line and the passing/failing test names; file reads give the supporting lines with line numbers; searches give matched files and lines; diff analysis gives the hunk. The orchestrator reads that raw output before treating a claim as verified; a claim without it ("tests pass") is re-dispatched with a sharper prompt or verified inline. (This is `references/verification.md`'s "trust no agent's claim of success without raw output", applied to dispatched work.)
6. **Negative permission.** State that "I did not find X" or "I am not confident" are acceptable answers; otherwise the subagent fabricates rather than reports the gap.

---

## File-based handoffs: pass paths, not payloads

Large inputs (diffs, task text, logs, prior reports) are written to files and passed by path, never pasted: a paste parks permanently in the subagent's context (upstream measured a dispatch prompt at 42k characters, 99% of it pasted history the subagent never needed), and files keep the prompt to role, criteria and output format. Long subagent reports also go to files; the orchestrator reads the file.

---

## Explicit model selection

Every dispatch names its model tier. An unnamed one inherits the orchestrator's (usually the most expensive), multiplied by the number of dispatches (upstream: 26 reviewers all on the top tier because none was named).

- **Cheapest tier**: mechanical, fully-specified work (apply a spelled-out change, run a command and report output).
- **Mid tier as the floor for reviewers and prose-driven work**: a cheap model taking 2-3× the turns costs more *and* does worse.
- **Most capable tier**: architecture judgement and final whole-branch review.

---

## Fresh context, never a fork

Start every subagent with a fresh context: a named agent type, never a fork. A fork inherits the orchestrator's whole conversation, which breaks independence (it carries the author's bias), breaks explicit model selection (in Claude Code it ignores the model override), and spends the context budget dispatch was meant to save. Everything the subagent needs goes in the prompt or in files it is pointed at.

---

## Wait for what the next step consumes

When the next step **consumes** a report (a codebase fact a Clarify decision waits on), wait for it to return before taking that step, and never fill in a pending result from what you expect it to say. Background dispatch is for work nothing waits on. While waiting, do only work the report cannot change.

---

## Parallel dispatch

Works only when the pieces are genuinely independent: they read disjoint files, do not write the same files, share no in-flight state (branch, database row), and both results feed the orchestrator's next decision. Examples: search for pattern A and pattern B in parallel; audit module X and module Y; read CLAUDE.md and the glossary.

**Fan-in:** wait for all; list each finding by source agent; deduplicate real overlap. Contradictory conclusions on the same artifact are a signal (ambiguous artifact, under-specified standards, or a context gap): never silently pick one; surface the contradiction with both evidence chains.

---

## Anti-patterns

- **Dispatch as abdication.** Accepting a return without audit. "The subagent said so" is not evidence; read every return with the skepticism you apply to your own claims.
- **Parallel dispatch on shared state.** Parallel work needs disjoint write surfaces: reads overlap, writes cannot. Two agents modifying the same file run sequentially.
- **Dispatching work that is faster inline.** Under 3-5 tool calls inline: do it inline. 15+ tool calls with a small final answer: dispatch.
- **Vague prompts.** Every prompt names the scope (which files), the criteria (what counts as wrong), the output format, and the evidence requirement.
- **Cascading dispatch.** Subagents do not dispatch further subagents (rare exceptions for well-scoped recursive cases). Further fan-out comes back to the orchestrator, which dispatches the next layer.

---

## Edge cases

- **Partial completion** (timeout, tool error, ran out of context). Not complete: identify what is done and what is not, then re-dispatch with a narrower scope or finish the remainder inline.
- **Empty result.** May be lazy: large input but empty report, comprehensive standards never referenced, output format not followed. Re-dispatch naming specific files, criteria and evidence; if the sharper dispatch is also clean, trust it.
- **A question only the user can answer.** The subagent reports it with its context; the orchestrator asks the user (never answers on their behalf), then continues inline or re-dispatches with the answer.
- **Evidence contradicts the orchestrator's belief.** Neither capitulate nor dismiss: read the raw evidence against your own basis, then update or surface the contradiction to the user with both sides.

---

## Per-phase dispatch

- **Clarify**: rarely; only sub-tasks like searching for existing patterns that answer a question. The user channel stays with the orchestrator.
- **Route → PLAN**: inline.
- **Build**: mostly inline; dispatch research that informs the cycle (e.g. scan callers before a rename).
- **Peer-review**: see `references/peer-review.md`.
- **Verify**: inline; the independent checks run concurrently as commands, not subagents, and each output is read directly.
- **Finish**: inline.
