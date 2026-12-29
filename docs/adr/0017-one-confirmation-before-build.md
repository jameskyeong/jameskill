# One confirmation before Build, and deposits that do not ask

`/develop` stopped for the user at four planned points: the Clarify playback, the plan file, each Retrospective deposit, and the branch menu. In the maintainer's own runs, plan approvals and deposit prompts were accepted every time, while the playback was the one place where decisions were regularly overturned, mostly on data structure. A prompt that is always answered yes protects nothing, and it holds a long run until someone comes back to the keyboard.

## Decision

- **One confirmation.** The playback is the only planned stop before Finish (PROTOTYPE keeps its user review, and a run that skipped Clarify confirms its plan file instead). It carries `Not doing:` lines and names the data it touches, because nothing after it is approved separately. The plan file is still written, and a plan that departs from the playback goes back to the user on that point alone.
- **Questions cover scope, data, user flow, wording, looks and security.** Order, task splitting, test seams and implementation are stated as `My call:`. Looks are chosen from rendered mockups.
- **Retrospective writes without asking, to the right home.** Traps in the code go to the repo; one person's way of working goes to that person's own files; unsure goes to the personal side. Finish quotes every sentence written. A permission is never deposited.
- **A standing instruction is a branch choice.** When the user's instruction file says what happens to finished work, Finish follows it and skips the menu. Memory does not count, because the agent writes it: together with unprompted deposits it would let the agent grant itself a merge. Another person's PR, a production branch, a one-way door and a failing check are never covered.
- **A `verify` skill, if one exists, runs in Verify.** The orchestrator stays project-neutral; launch commands, accounts and devices live with the project or the user.

The four stop classes (irreversible, security, outside the working tree, a broken plan), both circuit breakers and the independent review are unchanged.

## Relation to ADR 0007

ADR 0007 rejected depositing without a prompt (its Option D) because it would flood the repo. That option had no threshold. Here every channel keeps its threshold and its named trigger, the home test keeps personal habits out of shared files, and the session report makes each shared deposit visible and easy to take back.

## Consequences

- A wrong deposit can land before the user reads it. It is quoted in the same session's report and removed in a new commit.
- A thin playback now costs more than it did, since no second approval catches what it left out.
