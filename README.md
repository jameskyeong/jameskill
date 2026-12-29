<p align="center">
  <img src="docs/banner.jpg" alt="jameskill" />
</p>

<p align="center">
  <em>A self-contained development orchestrator for <a href="https://developers.openai.com/codex">Codex</a> and <a href="https://claude.ai/claude-code">Claude Code</a></em>
</p>

<p align="center">
  <a href="#installation"><img src="https://img.shields.io/badge/install-codex%20%7C%20claude%20plugin-1a1a1a?style=flat-square" alt="install" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-1a1a1a?style=flat-square" alt="MIT" /></a>
</p>

<p align="center">
  <b>English</b> | <a href="README.ko.md">한국어</a>
</p>

---

<img align="right" src="docs/jameskill-hero.jpg" width="220" alt="jameskill character" />

Built on two pillars: **`/develop`** — a self-contained development orchestrator that drives the full flow from one command — and **compound engineering** baked into the structure, so every session deposits artifacts that lift the next one.

<br clear="right" />

## Do you really need this?

Maybe not. With a frontier model at high effort (Claude Opus class and up, or GPT Astra class, as of December 2026), a message with three things in it is often enough: **what you want, what to leave alone, and how you will know it works.** Tone and grammar don't matter, as long as all three are in there.

```text
I can never remember who paid the club fee. make me a page, just names and amounts.
no login, it's only for me. what I typed has to still be there when I close it and come back.
tell me how to open it when it's done
```

```text
the save button worked yesterday, today I click it and nothing happens.
tell me why first, in plain words, then fix it. only that, don't touch anything else.
run the tests after, and tell me what to click so I can check it myself
```

```text
the settings page is way too bright at night. add a dark mode switch.
don't touch the light colors, don't install anything new. if it resets on refresh it's not done.
show me screenshots of both when you're finished
```

```text
the first screen is kinda boring. make me 3 totally different versions.
I'm still deciding so keep them out of the real app.
show me all 3, I'll pick one, then you delete the other two
```

Know what you want but not the rest? Add this line at the end.

```text
before you start, ask me anything you need to know, one question at a time, in plain words
```

**If spelling that out every time is hard or tedious, use `/develop`.** You can start with just `/develop add dark mode`. It asks for the missing parts one question at a time, each with a recommended answer, then shows you what was decided and waits for your OK before it builds. It only runs in a git repository that has a test runner.

It can also help when you:

- run a smaller model (Claude Sonnet, GPT Sol, GPT Luna) or a lower effort
- want a second agent to review the work before it is called done
- want decisions and rejected ideas written down in the repo

This section is the author's experience and expectation, not a benchmark result.

## How `/develop` works

One command runs the whole flow. Clarify settles what to build, Route picks one of four phase orders, and every run that builds code ends by keeping what the next run needs.

```mermaid
%%{init: {"flowchart": {"wrappingWidth": 320}, "themeVariables": {"useGradient": true, "gradientStart": "#8b93ff", "gradientStop": "#4fc3b4"}, "themeCSS": ".node rect, .node polygon, .node path { fill: var(--bgColor-muted, #f6f8fa) !important; filter: drop-shadow(0 6px 16px rgba(99, 102, 241, 0.18)) !important; } .node rect { rx: 10px; ry: 10px; } .cluster rect { fill: var(--bgColor-default, #ffffff) !important; filter: none !important; rx: 14px; ry: 14px; } .cluster-label, .cluster-label span, .cluster-label p { color: var(--fgColor-muted, #59636e) !important; } .edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: var(--bgColor-default, #ffffff) !important; color: var(--fgColor-muted, #59636e) !important; }"}}%%
flowchart TD
    A(["/develop + your request"]) --> B["Preflight<br/>git repo, test runner, type checker, linter"]
    B --> C["Clarify<br/>one question at a time, each with a recommended answer"]
    C --> D{"Route"}
    D -->|"small change"| E["DIRECT<br/>build with strict TDD"]
    D -->|"medium feature"| F["PLAN<br/>plan file, then build task by task"]
    D -->|"something is broken"| G["DIAGNOSE<br/>reproduce, minimize, investigate, fix"]
    D -->|"open design question"| H["PROTOTYPE<br/>time-boxed variations, relaxed TDD"]
    E & F & G --> I["Peer-review<br/>a fresh subagent reads the diff"]
    I --> J["Verify<br/>run it and observe the output"]
    J --> K["Retrospective<br/>write down what is worth keeping"]
    K --> L["Finish<br/>commit, then you pick: merge, PR or keep the branch"]
    H --> M["You decide<br/>Discard (default), Promote to a fresh PLAN run, or Re-Clarify"]
```

## Why `/develop` is one skill, not a toolbox

The common shape for agent skills is a toolbox: one skill per discipline — brainstorm, plan, test, review — and it's on you (or the model) to invoke the right one at the right moment. Each invocation starts fresh, and a discipline that never gets called never protects you. `/develop` inverts both halves:

### Pillar 1 — One command, smart pipeline

1. **One command, full pipeline.** You type `/develop` (or `/develop fix the login bug`). Develop runs the whole flow — you never pick which sub-skill to call next.
2. **Auto-routing by intent.** After Clarify, `/develop` *infers* what kind of work this is and picks one of 4 routes. You don't choose; it decides.
3. **Different phase shapes per route.** DIAGNOSE writes the reproduction test before the fix. PROTOTYPE relaxes TDD on purpose. These aren't relabeled flows — they're different phase orders.
4. **No-soft-language verification.** Every phase boundary rejects "should work", "seems fine", "looks good". Verification means running the command and observing the output.
5. **Self-contained.** Zero external skill dependencies — every discipline lives inside `skills/develop/references/`, versioned with the plugin and editable per project. See [ADR 0001](docs/adr/0001-self-contained-orchestrator.md).

### Pillar 2 — Compound engineering, in one skill

Each `/develop` session deposits durable artifacts in your repo so future sessions start ahead. **Seven channels, all automated — bundled into one orchestrator**, no skill composition required. Discipline runs as part of the same flow that builds the code:

```mermaid
%%{init: {"flowchart": {"wrappingWidth": 320}, "themeVariables": {"useGradient": true, "gradientStart": "#8b93ff", "gradientStop": "#4fc3b4"}, "themeCSS": ".node rect, .node polygon, .node path { fill: var(--bgColor-muted, #f6f8fa) !important; filter: drop-shadow(0 6px 16px rgba(99, 102, 241, 0.18)) !important; } .node rect { rx: 10px; ry: 10px; } .cluster rect { fill: var(--bgColor-default, #ffffff) !important; filter: none !important; rx: 14px; ry: 14px; } .cluster-label, .cluster-label span, .cluster-label p { color: var(--fgColor-muted, #59636e) !important; } .edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: var(--bgColor-default, #ffffff) !important; color: var(--fgColor-muted, #59636e) !important; }"}}%%
flowchart LR
    S(["A /develop run"]) --> W & P
    subgraph W ["Written as part of the work"]
        W1["Plan files<br/>PLAN route"]
        W2["Regression tests<br/>DIAGNOSE route"]
    end
    subgraph P ["Written when it clears the bar"]
        P1["Glossary entries<br/>the moment a term settles"]
        P2["ADRs"]
        P3["Discipline rules"]
        P4["Rejection records"]
        P5["Automated checks"]
    end
    W & P --> R[("Your repo")]
    R --> N(["The next run starts ahead"])
```

<details>
<summary><b>The seven channels in detail</b></summary>

| Channel | How `/develop` deposits | What compounds |
|---|---|---|
| **Plan files** | Auto — PLAN route writes `docs/plans/<github-id>/<feature>.md` | Resumable contracts. `/develop docs/plans/<github-id>/<feature>.md` re-enters from the first incomplete task across sessions. |
| **Regression tests** | Auto — DIAGNOSE route adds the *minimized* reproduction test to the suite permanently | Bugs compound into protection. The net grows with every fix. |
| **Domain glossary** | Inline — a glossary entry (`GLOSSARY.md`, or an existing `CONTEXT.md`) is written the moment a term resolves, in any phase; Retrospective sweeps for stragglers | Language stays consistent across sessions and contributors. |
| **ADRs** | Auto — **Retrospective phase** writes an ADR when a decision passes the triple gate (hard to reverse · surprising without context · real trade-off) | Decision history accumulates in `docs/adr/`. Future sessions know *why*. |
| **Discipline rules** | Auto — Retrospective appends to the repo's own rule files (e.g. `.claude/rules/<area>.md`) when a new failure mode surfaces | In-repo, editable discipline the next review enforces. Not vendor-locked. |
| **Rejection records** | Auto — Retrospective writes a `.out-of-scope/<concept>.md` when the user rejects a proposal with a load-bearing reason | Clarify reads them at session start — rejected ideas stop getting re-proposed. |
| **Automated checks** | Auto — Retrospective logs a lint rule, hook, or test when a mistake this session was mechanical; it becomes the next run's first task | Mechanical mistakes stop needing a reviewer. |

The Retrospective phase runs between Verify and Finish, checks each channel against a threshold, and writes what qualifies without stopping you. Lessons about the code go to the repo; how you personally like to work stays in your own files. Finish quotes every sentence it wrote, so nothing lands unseen. See [ADR 0007](docs/adr/0007-retrospective-phase.md) and [ADR 0017](docs/adr/0017-one-confirmation-before-build.md).

</details>

> Your repo gets *easier to work in* over time. That's the compound part.

## Picking a route

After Clarify, `/develop` picks **one** route based on the kind of work. Each route is a meaningfully different phase shape — not the same flow renamed.

```mermaid
%%{init: {"flowchart": {"wrappingWidth": 320}, "themeVariables": {"useGradient": true, "gradientStart": "#8b93ff", "gradientStop": "#4fc3b4"}, "themeCSS": ".node rect, .node polygon, .node path { fill: var(--bgColor-muted, #f6f8fa) !important; filter: drop-shadow(0 6px 16px rgba(99, 102, 241, 0.18)) !important; } .node rect { rx: 10px; ry: 10px; } .cluster rect { fill: var(--bgColor-default, #ffffff) !important; filter: none !important; rx: 14px; ry: 14px; } .cluster-label, .cluster-label span, .cluster-label p { color: var(--fgColor-muted, #59636e) !important; } .edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: var(--bgColor-default, #ffffff) !important; color: var(--fgColor-muted, #59636e) !important; }"}}%%
flowchart TD
    Q1{{"Is something broken?"}} -->|"yes"| DG["DIAGNOSE"]
    Q1 -->|"no"| Q2{{"Still choosing a design?"}}
    Q2 -->|"yes"| PT["PROTOTYPE"]
    Q2 -->|"no"| Q3{{"How big is the change?"}}
    Q3 -->|"1 to 4 commits"| DR["DIRECT"]
    Q3 -->|"5 to 15 commits"| PL["PLAN"]
    Q3 -->|"bigger"| PRD["Split it into a PRD<br/>and several sessions"]
```

When in doubt, `/develop` takes the heavier route. A DIRECT run that turns up hidden dependencies stops at a clean point, writes a plan file for the rest, and continues as PLAN.

<details>
<summary><b>What each route does differently</b></summary>

| Route | When | Phase shape | Why it's different |
|---|---|---|---|
| **DIRECT** | Small contained change. 1-4 commits, tightly-grouped files. | Build → Peer-review → Verify → Retrospective → Finish | Skips plan file. No ceremony for a one-shot change. |
| **PLAN** | Medium feature. 5-15 commits, 2-4 files with shared state. | Plan file → sequential Build | Plan file becomes the contract; cross-session pickup runs off it. |
| **DIAGNOSE** | Bug-first work. Reproduction steps, error messages, "it's broken". | Reproduce → Minimize → Investigate → Fix → Regression-prevent | The reproduction test is written *first* and stays in the suite as the regression net. |
| **PROTOTYPE** | Throwaway exploration. "How should this work", "try a few approaches". | Time-boxed variations (relaxed TDD) → user reviews → Discard or Promote | TDD is intentionally relaxed. Prototype code parks under `prototype/<name>` as a primary source — never merged. Promote = restart as a fresh PLAN run, not a graduation. |

</details>

### Flexible entry & resume

- **Resume mid-flow** — `/develop docs/plans/<github-id>/<feature>.md` re-enters the plan, skips Clarify+Route, picks up from the first incomplete task.
- **Skip Clarify** — say "skip clarify" or "requirements are clear" when you've already specced the work.

### What every run holds to

- **Relentless clarification, one question at a time**: each message asks the one or two decisions that matter most right now, each with why it matters and a recommended answer, and says how many are left; the 5-category ambiguity checklist must reach 0 items before Route.
- **Strict TDD** (except PROTOTYPE) — RED → GREEN → REFACTOR for every unit. No skipped tests, no commented-out tests, no "TODO: add test later". Tests must be falsifiable: name the production change that would break each one.
- **Independent peer-review subagent** (except PROTOTYPE) — fresh perspective on the diff, free from author recency bias, with a built-in 12-smell baseline and a 3-round fix-loop circuit breaker.
- **Autonomous where it's safe** — from Build through Verify, non-catastrophic calls are decided and logged as rulings instead of stalling the session; irreversible or security-sensitive decisions still stop and ask.
- **Retrospective** — writes ADR / rule / glossary / `.out-of-scope/` / automated-check deposits when the session produced learnings worth keeping, and quotes the shared ones in the final report. Silent exit otherwise.
- **Branch finish is explicit** — local merge / open PR / keep branch. Write your choice in an instruction file such as `CLAUDE.md` and it follows that without asking, except for someone else's PR, a production branch, an irreversible step, or a failing check. Discard never appears on the menu: it runs only on explicit request, gated on typing the word `discard`.

> Decision history: [ADR 0001](docs/adr/0001-self-contained-orchestrator.md) (self-contained), [ADR 0005](docs/adr/0005-forge-depth-references.md) (depth via references), [ADR 0006](docs/adr/0006-forge-route-expansion.md) (DIAGNOSE + PROTOTYPE), [ADR 0007](docs/adr/0007-retrospective-phase.md) (Retrospective).

---

## Installation

**Codex**

```bash
codex plugin marketplace add jameskyeong/jameskill
codex plugin add jameskill@jameskill-marketplace
```

Start a new Codex session after installing. The Codex IDE extension does not load plugins; use the Codex CLI or the ChatGPT desktop app.

**Claude Code**

```bash
claude plugins marketplace add https://github.com/jameskyeong/jameskill.git
claude plugins install jameskill
```

## Quick start

```bash
$jameskill:develop add a password-reset flow           # feature → DIRECT or PLAN route
$jameskill:develop fix: login 500s on empty email      # bug → DIAGNOSE route
$jameskill:develop prototype the onboarding layout     # exploration → PROTOTYPE route
$jameskill:develop docs/plans/<github-id>/<feature>.md # resume a plan mid-flight
```

In Claude Code, type `/develop` in place of `$jameskill:develop`.

## Requirements

- [Codex CLI](https://developers.openai.com/codex) or [Claude Code](https://claude.ai/claude-code)
- A project with a git repository and a test runner. If either is missing, `/develop` stops at its first step.

No other skills or plugins are needed.

## Credits

`/develop` began as a wrapper around two public skill collections, and its references still carry their ideas. Both are MIT licensed.

- **[superpowers](https://github.com/obra/superpowers)** by Jesse Vincent: the discipline behind `tdd-discipline.md`, `verification.md`, `planning.md`, `peer-review.md`, `finishing.md` and `subagent-patterns.md`.
- **[Matt Pocock's skills](https://github.com/mattpocock/skills)**: the questioning style in `grilling.md` (walking a decision tree, a recommended answer for each question, a project glossary), the feedback-loop menu in `diagnosis.md`, and the LOGIC and UI split in `prototyping.md`.
- **[Compound Engineering](https://github.com/EveryInc/compound-engineering-plugin)** by Every: the idea that each unit of work should make the next one easier.

Upstream changes are reviewed from time to time and adopted item by item; the decisions are in `docs/plans/jameskyeong/upstream-adoption-*.md`. Their license notices are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## License

[MIT](LICENSE)
