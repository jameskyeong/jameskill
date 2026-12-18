# Develop: Discipline References

This folder is develop's **discipline library**. `SKILL.md` is the orchestrator (which phase comes next, what the exit gate is). Each module here goes deeper on the discipline of a specific phase (the principles, the patterns, the anti-patterns, the edge cases) so that develop's depth no longer depends on external skills.

Reading the phase's module at phase entry is **mandatory**; `SKILL.md`'s reference-loading gate enforces it. These modules hold the anti-pattern tripwires the orchestrator deliberately omits, and a tripwire that is not in context cannot interrupt anything.

See [ADR 0005](../../../docs/adr/0005-forge-depth-references.md) for the rationale.

**Why the description is trigger-only.** `SKILL.md`'s frontmatter description names only when to use the skill; the pipeline summary lives in the body. A workflow summary in the description makes agents follow the summary and skip the body's gates.

## Phase mapping

| Develop phase | Reference module | One-line summary |
|---|---|---|
| Preflight | _(inline in SKILL.md)_ + [`verification.md`](verification.md) | Mechanical environment check; the UI surface and driver table lives in `verification.md` |
| **Clarify** | [`grilling.md`](grilling.md) | Ambiguity as load-bearing signal; frontier-round questioning; 5-category checklist deepened |
| **Route → PLAN** | [`planning.md`](planning.md) | Plan file as contract; task sizing; dependencies; out-of-scope as scope guard |
| **Route → DIAGNOSE** | [`diagnosis.md`](diagnosis.md) | Bug-first workflow: Reproduce → Minimize → Investigate → Fix → Regression-prevent |
| **Route → PROTOTYPE** | [`prototyping.md`](prototyping.md) | Throwaway exploration; TDD intentionally relaxed; Discard vs Promote-to-Plan |
| **Build** | [`tdd-discipline.md`](tdd-discipline.md) + [`run-log.md`](run-log.md) | RED/GREEN/REFACTOR exit conditions; anti-patterns; legacy / incidents / UI / integration edges. The run log's location and line formats |
| **Peer-review** | [`peer-review.md`](peer-review.md) | Independence vs author bias; two-axis review; sharpened severity definitions |
| **Verify** (cross-cutting) | [`verification.md`](verification.md) | Evidence before assertion; expanded forbidden language; per-phase evidence catalog |
| **Retrospective** | [`retrospective.md`](retrospective.md) | Compound-engineering deposit at session end; five channels (ADR / rules / glossary sweep / .out-of-scope/ / checks), per-channel thresholds, performative-deposit anti-patterns |
| **Finish** | [`finishing.md`](finishing.md) | The three-option branch menu plus request-only Discard; commit discipline; git-safety anti-patterns |
| _Any other dispatch_ | [`subagent-patterns.md`](subagent-patterns.md) | When and how to dispatch subagents outside Peer-review without abdicating responsibility |
| _Cross-cutting_ | [`communication-style.md`](communication-style.md) | Inline-gloss discipline for user-facing summaries; what to gloss, length budget, per-phase patterns, anti-patterns |

## Reading order

If you are new to `develop`, read in this order:

1. **`SKILL.md`** (in the parent directory): get the overall orchestration shape.
2. **[`verification.md`](verification.md)**: the cross-cutting gate that every other phase consults.
3. **[`grilling.md`](grilling.md)**, then **[`tdd-discipline.md`](tdd-discipline.md)**: the two phases daily development hits most often.
4. **[`peer-review.md`](peer-review.md)**: the independence discipline; self-contained for the reviewer dispatch.
5. **[`planning.md`](planning.md)**, then **[`finishing.md`](finishing.md)**: the phases that bracket a longer change.
6. **[`subagent-patterns.md`](subagent-patterns.md)**: the cross-cutting dispatch discipline.
7. **[`communication-style.md`](communication-style.md)**: the cross-cutting user-facing inline-gloss discipline.

If you are auditing a completed `/develop` run, the relevant module is the one for whichever phase you are auditing; each module ends with a section explaining how that phase relates to the others.

## What makes a reference module a reference module

- **One phase, one document.** Cross-cutting modules (verification, run-log, subagent-patterns) are clearly marked as such.
- **Load only what the phase uses.** A phase never loads a whole module for one section: a section several phases need becomes its own small module (run-log).
- **Gates in `SKILL.md`, depth here.** `SKILL.md` holds every gate, loop count and stop rule, small enough to survive compaction; the references hold the procedures' detail (templates, prompts) and explain why each step exists.
- **Anti-patterns are first-class.** Every module names the failure modes the discipline exists to prevent.
- **Edge cases have recommended responses.** Not "do what feels right," but specific guidance for the awkward shape.
- **Evidence-based exit sentences.** Each phase's exit gate is stated as a single sentence the orchestrator must produce.

## Future modules

Tracked in this plugin's repository under `docs/plans/`. Currently open:

- `architecture.md`: gated on a decision to promote PRD-scale architecture work to a supported route. ADR 0006 rejected ARCHITECT for v2.0 because PRD-level work exceeds develop's single-session responsibility scope. Revisitable if post-launch usage signals demand.

These modules will not be added until develop has a phase that consumes them. A module with no caller is documentation orphan; the references folder exists to back develop's orchestration, not to host orphaned discipline.
