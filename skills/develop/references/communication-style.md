# Communication Style: Inline-Gloss Discipline

The non-negotiable: **a user-facing summary is for the user, not for the code.** If the reader cannot follow the change without opening the file, the summary failed, regardless of how technically accurate the identifiers are.

---

## The core principle

Do not dumb the content down: **carry the identifier's meaning forward in the prose** so the reader does not have to re-derive it. A glossed summary has three components:

1. **The identifier**: exact, copy-pasteable, so the user can grep for it.
2. **A short parenthetical**: 5–15 characters in the response language, naming what the identifier *is* in this codebase.
3. **The action or claim**: what was done, decided, observed.

If component 2 is missing on first mention, the summary is asserting expertise the reader does not yet have.

---

## What counts as "non-obvious"

| Category | Examples | Gloss? |
|---|---|---|
| Internal function (project-specific) | `combineQuality`, `analyzeStroke`, `applyMigration` | **Yes** |
| Internal variable / parameter | `dirCos`, `curvDiffAbs`, `zeroPx`, `guideKAbs` | **Yes** |
| Single-letter or symbol | `κ`, `θ`, `Δt`, `λ` | **Yes** |
| Project-coined abbreviation | `RLS`, `anon-key`, `webhook-sig`, `RED/GREEN` | **Yes** |
| Domain term introduced this session | "spiral bleed", "corner leniency" | **Yes (first time)** |
| Standard programming term | `test`, `import`, `commit`, `null`, `branch` | **No** |
| Common framework API | `useState`, `fetch`, `console.log` | **No** |
| Term already used earlier this conversation | (any) | **No (already established)** |
| Term defined in the repo glossary the user already read | (any) | **No (gloss optional)** |

When uncertain, gloss.

---

## Gloss-length budget

The gloss is a **navigation aid, not a definition**.

- **5–15 characters** in the response language. Korean: roughly 3–7 syllables.
- One concept per gloss. If you need two clauses, the parenthetical is too long; split the sentence instead.
- No nested parentheses inside the gloss.
- No re-introducing the identifier inside its own gloss (see *Pseudo-explanation*).

| Identifier | Good gloss |
|---|---|
| `combineQuality` | `(품질 등급 결합 함수)` |
| `dirCos` | `(방향 코사인 유사도)` |
| `κ` | `(곡률)` |

When the natural gloss exceeds budget, **lift the explanation into the prose itself**:

```
🟥 combineQuality(거리·방향·곡률을 종합해 등급 매기는 함수) 에서 curvature 분기 제거
✅ combineQuality(품질 등급 함수) 에서 curvature 분기 제거. 이제 거리와 방향 두 축만으로 판정함
```

---

## Per-phase patterns

The rule applies at every phase boundary:

- **Clarify:** gloss internal terms in questions so the user can answer without grepping.
- **Build:** gloss test names and newly introduced identifiers in RED / GREEN / REFACTOR summaries.
- **Peer-review:** gloss symbols in severity claims, or the severity is unparseable.
- **DIAGNOSE:** gloss each link of an identifier chain in root-cause explanations.
- **Retrospective:** gloss in the deposit proposal *and* in the prose around it.
- **Finish:** no gloss in the commit subject line (project convention), but the user-facing summary around the commit is glossed.

```
✅ Clarify: analyzeStroke(stroke 분석 함수) 가 spiral-bleed(나선형 잔존 신호) 도 거르나요?
✅ RED: test_no_user_kappa_required(곡률 인자 제거 회귀 테스트) 작성 완료
✅ Important: guideKAbs(가이드 곡률 절대값) 기본값이 0 일 때 corner-leniency(코너 판정 완화) 분기 누락
✅ Built: combineQuality(품질 등급 함수) 단순화. 커밋했음.
```

---

## Anti-patterns

- **Identifier soup.** Three or more consecutive un-glossed internal identifiers in one bullet or sentence (`combineQuality 에서 curvDiffAbs 인자를 빼고 analyzeStroke 에서 dirCos 계산만 유지`). Fix: gloss the first occurrence of each, or split into separate bullets.
- **Jargon cascade.** Soup's prose form: the only non-jargon words are connectives (`analyzeStroke 의 user κ 의 노이즈로 combineQuality 의 curvature 분기가 false-bad 를 유발`). Fix: rewrite with verbs and glosses that carry meaning.
- **Pseudo-explanation.** Glossing an identifier with itself or a trivial rephrasing (`combineQuality(combineQuality 함수)`). Fix: name what the thing *does* or *represents*.
- **Glossing the obvious.** `test(테스트) 를 import(임포트) 하고`. Fix: gloss only the table's "Yes" categories.
- **Gloss inside code blocks.** Code blocks stay valid code; put the gloss in the surrounding prose (`위 시그니처에서 dirCos(방향 코사인 유사도) 인자는 그대로 유지됨.`, then the unglossed block).
- **Gloss drift.** The same term glossed differently across sessions. If the glossary (`GLOSSARY.md` or `CONTEXT.md`) defines it, use the glossary's wording; if not, propose adding it during Retrospective Channel 3. Glossary terms: when in doubt, gloss the first occurrence in this response and skip later ones.

---

## Edge cases

- **The user pre-established the term** (wrote it in their message or an earlier turn): treat it as established; no gloss on your first mention.
- **Long identifier names** (e.g., `validateStrokeAgainstGuideShape`): either **trust the name** when it reads as plain English and explain its *role* in the surrounding prose, or **alias it**: gloss once (`validateStrokeAgainstGuideShape(검증 함수)`), then say "검증 함수".
- **Subagent output** (Peer-review, DIAGNOSE) enters user-facing text: gloss any unglossed identifiers before relaying. Never pass identifier soup through.
- **Non-Korean responses:** the gloss matches the response language (`combineQuality (the quality-grade combiner) drops the curvature branch`). The budget is in the language's natural units: characters for CJK, 1–3 words for English-style languages.
- **Diff narration** (Peer-review, Verify): every identifier in the narration follows the rule; the diff itself, in a code block, does not.
