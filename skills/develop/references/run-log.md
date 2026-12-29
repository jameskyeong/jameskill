# The Run Log

Every run keeps one log on disk. Conversation memory does not survive compaction; the log does. Finish builds its report from it, and a resumed session starts from it.

**Where it lives.**

- **PLAN:** the plan file's `## Progress` section, appended from Build on and committed with each task. Everything above `## Progress` is the contract and changes only through a recorded plan update.
- **Other routes:** the **run file**, `$(git rev-parse --git-dir)/develop/<slug>.md`: untracked, so it never lands in a commit, yet on disk, so it survives compaction and a new session. Its first lines are `BASE: <sha>` and the approved Clarify playback, or the request itself when Clarify was skipped (the spec the reviewer reads).
- **Ratchet upgrade (DIRECT → PLAN):** copy the run file's lines into the new plan's `## Progress` first, so the report keeps the rulings made before the upgrade.

**Log lines**, one per event:

- `Task N: complete, commit "<message>" (red: <the failure line RED showed> → green: <the test command's summary line>)`, written only after the passing run was observed. The red line is what the PR's before-and-after evidence quotes later.
- `Ruling: <what> | why: <why> | cost if wrong: <cost>` for every ruling made from Build through Verify.
- `Ruling (declined to judge): <behavior>: <decision> | why: <why> | cost if wrong: <cost>` for each behavior the reviewer set aside.
- `Minor (deferred): <finding>` for each Minor review finding left for later.
- `Deposit: <path> | <the sentence added>` for each sentence written to a shared file, inline glossary entries included. `Deposit (personal): <path>`, without the sentence, for the user's own files: on PLAN this log is committed.
- `Retrospective: <number of deposits, or "no compounding-worthy artifacts this session">` once, when Retrospective exits; Finish reports it.
- `Follow-up: <check> (<hook point>)` for each automated check logged in Retrospective (Channel 5), also written to `$(git rev-parse --git-dir)/develop/follow-ups.md` so the next run's Preflight finds it.
- `Review snapshot (round N): <tree sha>` before each review round (see `references/peer-review.md`).
- `Resume check: <n> interfaces confirmed, <m> mismatches` when a plan is resumed.
