# Clarify Discipline: Grilling for Ambiguity

> Builds on Matt Pocock's grilling skill ([mattpocock/skills](https://github.com/mattpocock/skills), MIT): walking a decision tree, a recommended answer for each question, and the project glossary.

The non-negotiable: **ambiguity is a load-bearing signal, not friction.** Every question you do not ask now becomes a question you answer wrong later, in code.

---

## How to question

### One question at a time over the frontier

Map the open decisions as a tree before asking anything. Some questions stand alone; some depend on another question's answer. The **frontier** is every question whose prerequisites are already settled.

Each message asks **one** frontier question, the one whose answer changes the most of what gets built or unblocks the most other questions (only decisions that change the build qualify; see *Ask only what changes the build*). A second question may join it only when both block the build and neither answer can change the other. Never three. Each question takes a fixed shape:

> 1️⃣ **\<short title\>**: \<the question\>
> Why it matters: \<what changes in the build depending on the answer\>
> ➡️ Recommended: \<answer\>, because \<one-sentence why\>

When a second question joins, number it 2️⃣ and put a `---` line between the two. End the message with one line, `Questions left: about N`, counted from the current tree (an estimate: answers open new questions and close old ones).

- **Word each question so "yes" accepts the recommendation.** "Keep the cache on? (recommended)", not "Turn the cache off?" with "keep it on" recommended.
- **Ask in plain chat text** the user answers in their own words, not through a picker widget: pickers leave no room for the constraint the agent did not think of.
- **Dependent questions wait.** A question whose answer depends on another question still open belongs to a **later message**, never paired with its prerequisite.

Read the answer, redraw the tree, ask the next question. Continue until the frontier is empty.

**Unless the user asks otherwise.** When the user's instructions (CLAUDE.md, memory, or the conversation) ask for all questions at once, send the whole frontier in one message, numbered, with `---` between questions. When they ask for strictly one at a time, never pair. The checklist coverage does not change; only the delivery does.

### Intent before shape

When the request does not say **why** the user wants the change, the first message asks one open question about the purpose ("what will this let you do?"), with **no recommended answer**: a recommendation steers the user toward a plausible-sounding reason instead of their real one. This is the one exception to the recommended-answer rule. When the request already states its purpose, skip it. It is not a philosophical question: it asks the intent of this change, which every later decision is judged against.

### Ask only what changes the build

A frontier node becomes a numbered question only if a different answer would change what gets built, neither the request nor the project answers it, **and it is about scope, data (structure, what gets deleted), user flow, wording, looks, or security**. Those are where users overturn a recommendation; on order, task splitting and implementation they almost always accept it, so the question only costs them a stop. A stop class (`SKILL.md`, rulings) is still always asked. Otherwise make the call and state it, as `My call: <X>, because <Y>`, so the user sees it and can overturn it. Process choices (where a file goes, whether to write something up, how to show a result) are always the agent's calls: state them, do not ask them.

A stated call is not "answering your own question": it puts the decision in front of the user. Every call lands in the Clarify playback (see *The exit gate sentence*) before anything is built.

### Facts are the agent's job; decisions are the user's

Never put a *fact* question to the user: anything answerable by reading the codebase, the docs, or by dispatching a research subagent is the agent's legwork. A running lookup does not block asking: only the questions downstream of that fact wait for it; ask the next independent question now. What remains for the user is *decisions*: trade-offs, preferences, scope calls.

### Recommended answer, with reasoning

Every question carries a recommended answer and a one-sentence why (except the intent question). The user agrees, or names the constraint you missed.

Bad: "What should happen to a member's records when the member is deleted?"
Good: "I recommend keeping the records and removing only the name: the monthly report counts them, and deleting them would change past numbers. OK?"

### Read the codebase before asking

If the project answers a question (naming convention, existing pattern, type signature, prior decision, `package.json`), read instead of asking. Heuristic: if you can predict the answer with >80% confidence from a 30-second skim of the codebase, do the skim. Confirm with the user only when the codebase answer is ambiguous or contradicted by something in the prompt.

### Check `.out-of-scope/` before grilling

If the project has a `.out-of-scope/` directory (the rejected-proposal knowledge base; see `references/retrospective.md`), scan it at Clarify start. If the request overlaps a rejected concept, surface the prior rejection with its recorded reasoning before grilling further. If the user is knowingly reversing the decision, the reversal becomes an explicit Clarify item. Match by concept, not by wording: "night theme" overlaps a rejected `dark-mode.md`.

### Challenge user language that conflicts with the glossary

The project glossary is `GLOSSARY.md` if it exists, else `CONTEXT.md`. Read and write only the file that exists, so a repo never ends up with two glossaries; when neither exists, the first accepted glossary entry creates `GLOSSARY.md`.

The glossary is the authority on domain terms. When the user uses a domain word in a different sense than the glossary defines, surface the conflict; never silently translate:

> "The glossary defines `tenant` as the billing entity, but your message uses `tenant` for an authenticated user. Are you using the term loosely, or do you actually mean the billing entity here?"

When a term is introduced, redefined, or resolved (during Clarify or any later phase), write its glossary entry **inline at that moment** (format in `references/retrospective.md` channel 3) and say so in one line, rather than holding it for Retrospective. Retrospective's channel 3 remains the final sweep for terms that slipped through.

**No glossary yet:** use prior message context and the user's prompt as the working vocabulary. Notice term usage likely to vary (`user`, `tenant`, `account`, `org`, `team`, `customer`) and ask once. Write entries for resolved terms as usual; do not block this Clarify on starting a glossary.

---

## The 5-category ambiguity checklist, deepened

### 1. Scope boundaries: what is in, what is out

After the user describes the change, name the **three closest neighboring features** (the ones the user is most likely to assume by default) and ask whether each is in or out. For "Add user auth": password reset? email verification? OAuth? session refresh and logout? Not every possibility every time.

Common scope ambiguities: "frontend only" (backend exists, or add it too?), "just fix the bug" (regression test included?), "update the migration" (backfill existing rows, or only new rows?).

### 2. Edge cases: what about the weird inputs

Ask the edges *before* writing the test: **empty** (`""`, `[]`, `null`), **too large** (10x expected, limit + 1), **duplicate** (idempotent? conflict? first-wins?), **concurrent** (locking? last-write-wins?), **malformed** (does not parse, wrong shape, wrong values), **unauthorized** (silent skip? loud error?).

Ask only the edges that are *load-bearing for this change*. For a CRUD endpoint, "what if the row does not exist" is load-bearing; "what if the JSON is invalid" usually is not, because the framework handles it.

### 3. Term definitions: what does the word actually mean

Disambiguate words that mean different things in different conversations: "user" (authenticated person, database row, Stripe Customer?), "delete" (soft, hard, archived, purged?), "send" (sync, queued, scheduled, retried?), "active" (online now, last 30 days, paying?).

### 4. Conflicts with existing code

- **Overlap.** The new code duplicates or contradicts existing code: "Is there a `handleAuth` function already? Should this extend it or replace it?"
- **Breakage.** The new code changes a behavior other callers depend on: "This change to `formatUser` will affect every caller; do they all want the new format?"

Read the surrounding code to find overlap and breakage. Ask the user only when the codebase answer is ambiguous or the user's preference matters (extend vs replace is often a stylistic call).

**No existing code (a new project or a new app): how it gets made.** This category becomes the build choices: platform, language, framework, key libraries. Find out whether the user wants to own them. If they have views, ask (each changes what gets built); if they hand them over, make the calls and state them (`My call: React Native + Expo, because …`). Never pick silently: a session once designed an iOS app, never asked about platform, and built a web app.

### 5. Success criteria: how do we know it works

Ask: "what specific test would prove this works, and what would the failing version of that test look like?" If the user cannot describe the success test, the requirement is still vague and the exit gate is not met. The first RED test in Build should be one of the success tests Clarify named; if it cannot be written from Clarify's output, Clarify did not exit cleanly.

Agree **at which seam** (the boundary the test attaches to: a unit's public interface, an HTTP endpoint, a CLI invocation) each test lives. Per `references/tdd-discipline.md`'s pre-agreed-seams rule, Build writes tests only at agreed seams, so an unnamed seam is a Clarify gap that will stall RED. Seams are the agent's to choose: list each as a `My call:` line in the playback, so the user's one confirmation agrees them. Give each a one-line note on **what it catches, what it misses, and how fast it runs**:

> Unit interface: catches calculation errors, misses request wiring; fast.
> HTTP endpoint: catches request and response shape too, misses rendering; medium.

Also ask for **anti-goals**: what would make this a failure even if it technically works ("it passes but the page now takes 3 seconds", "it works but admins lose the old export").

| Vague | Sharp |
|---|---|
| "It should work" | "Calling `POST /login` with valid credentials returns a 200 and a token; with invalid credentials returns a 401 with no body" |
| "Make it faster" | "p95 latency on `/search` drops from current 800ms to under 300ms, measured on the production query workload" |
| "Looks better" | "Margin between header and content is 16px on mobile; the search bar is centered horizontally" |
| "Fix the bug" | "After the fix, the reproduction steps in issue #142 no longer produce the error" |

---

## Proposing approaches: the step between checklist-zero and Route

- **Two or three approaches, meaningfully different** in structure, dependency choice, or trade-off. If two candidates would produce nearly the same diff, they are one approach.
- **Lead with the recommendation** and its one-or-two-sentence reasoning.
- **Name the trade-off, not just the description.** "Approach B is simpler but couples the validator to the route handler", not "Approach B uses middleware".
- **Scale honestly.** When only one approach is genuinely viable, present it in 2-3 sentences and state *why* the alternatives are not viable ("a second approach would require the schema migration we excluded from scope"). The step shrinks; it does not disappear.
- **Who chooses.** Approaches that differ in data, flow, wording or looks: the user. Approaches that differ only in implementation: the agent, as a `My call:` in the playback that names what lost and why. The chosen approach is what Route sizes and what the plan file (PLAN route) encodes.

**Inevitable-single-option.** Presenting one approach as "the standard way" when real alternatives exist removes the user's decision. If you cannot name a second approach *or* explain why none exists, explore before presenting.

### Looks are chosen by looking

When an open question is about looks (layout, position, size, options that look different), do not ask it in prose. Render 2-3 mockups, put them on screen, and ask which one. A still mockup settles shape and position only: motion and touch feel are judged again on the real device after Build, and the playback says so.

When the *flow* itself is the open question and has to be tried to be judged, offer once: "Want two or three quick variations to try instead?" On a yes, the run takes the PROTOTYPE route (see `references/prototyping.md`): the variations are throwaway, and the chosen answer starts a fresh PLAN run. On a no, keep going in text and do not offer again in this Clarify. Do not offer it for questions a sentence settles.

---

## Anti-patterns

- **Shotgun questioning.** Dependent questions mixed with prerequisites, or the whole frontier numbered in one message. Fix: draw the decision tree first; if you cannot say which questions block which, you are not ready to ask any.
- **Vibes-based clarify.** "It looks clear enough" without running the checklist. Fix: write down each category's residual ambiguities, even if the answer is "none."
- **Answering your own questions.** Asking, then "probably you want X, so I'll just do that" in the same message. Fix: ask and wait, or do not ask (state a `My call:` instead).
- **Philosophical questions.** "What is your long-term architectural vision for auth?" Fix: size every question to the current change ("share the marketing site's session store, or its own?"); bigger questions belong in a PRD discussion.
- **Checklist as ceremony.** One question per category and done. Some categories have zero residual ambiguities, some five; the exit gate is "zero items remaining," not "five questions asked."

---

## Edge cases

### User says "skip clarify" early

- Prompt already specific (concrete inputs, outputs, success test): honor the skip. The request itself becomes the spec; on PLAN, the plan file is then confirmed once, since no playback was. On a new project, still state the build choices (platform, language, key libraries) in one line before building.
- Prompt vague: surface the risk in one sentence: "Skipping Clarify on a vague request usually produces work that has to be redone. The biggest unresolved item I see is X. Skip anyway, or address X first?"
- Never refuse the skip (the user owns the call), and never pretend it is fine when it is not. Surface, then defer.

### User pushes back on every question

Do not collapse and skip, and do not ask questions you do not need. Triage: send only the **most decision-blocking** question and turn everything you can decide into a stated call. Raise the per-question value; do not drop the discipline.

### Recurring user across many `/develop` sessions

A standing answer given repeatedly ("we always use Postgres for new schemas") belongs in the glossary or `CLAUDE.md`, not in a sixth question. If not captured yet, mention it ("Worth adding to the glossary?") without blocking the current Clarify.

### Mid-Clarify discovery that the request itself is wrong

Surface the conflict: "You asked for X. From the codebase, X would conflict with Y. Did you intend X knowing about Y, or did you not know about Y?" Do not silently substitute your version. If the user confirms X, the grill resumes on X; if they redirect, restart Clarify from the new feature's framing.

---

## The exit gate sentence

Before asking to proceed, show the **playback**: what will be built, in about 250 words or fewer, with every line marked by its source:

> **You decided:** \<only what the user actually said or chose\>
> **My call:** \<what the agent filled in\>, because \<why\>
> **Not doing:** \<what a reader might assume is included and is not\>
> **Review focus:** \<1-3 inputs or failure modes the spec implies but nobody named\>

This is the only confirmation before Build: the plan file that follows is not approved separately, so anything the user would want to veto has to be visible here. Data changes name the tables, fields or files they touch.

Only what the user said goes in as theirs; anything the agent filled in goes in as its call, never as something the user agreed to. Approval covers what was shown. Route has not run yet, so the playback always carries its Review focus lines: on PLAN they move into the plan's `## Review focus` and the decision lines into its `## Approach`; on other routes the approved playback is saved in the run file (see `references/run-log.md`) as the spec the reviewer reads.

The Clarify exit gate is the same evidence-based form used in `references/verification.md`:

> **Ambiguity checklist: 0 items.** Playback shown. User confirmed: "`<exact user quote>`."

Both halves are required: the checklist without a user confirmation is the agent declaring its own readiness; a confirmation without the checklist is the user trusting a vague sense that things are clear. If either half cannot be stated, Clarify has not exited: complete the missing half, or surface the blocker.
