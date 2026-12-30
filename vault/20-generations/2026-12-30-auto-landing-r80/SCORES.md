# SCORES — auto-landing-r80

Pre-gate freeze hash (all 3 candidates' source concatenated, before the §3-1-style 1-fix below): `610c87b71e5976c825a371e7c2c8808e6f3295a6`
Gate command: `node scripts/gate.mjs --target web --routes /landing-evolve/r80/a /landing-evolve/r80/b /landing-evolve/r80/c`

## 1st attempt

| Route | route | types | static | lint | weights | sweep | focus | console | a11y | perf |
|---|---|---|---|---|---|---|---|---|---|---|
| a | pass | pass | pass | pass | 4 faces (record) | pass | pass | pass | 100 | pass |
| b | pass | pass | pass | pass | — | pass | pass | pass | 100 | pass |
| c | pass | pass | pass | pass | — | pass | **FAIL (16)** | pass | 100 | pass |

**c failed `focus`**: 16 elements (nav links, CTA buttons, all 6 verify-cards, category-toggle buttons) had `outline-none` with no visible focus indicator. Root cause: `tokens.ts`'s shared `FOCUS_RING` constant combined `outline-none` with `focus-visible:outline-*` — this repo's documented Tailwind v4 dead idiom (`outline-none` sets `--tw-outline-style: none`, which the later `focus-visible:outline` utility also reads, self-cancelling — `page-brief-core.md` §2).

## 1-fix (orchestrator-diagnosed, rule-violation-only)

Removed the leading `outline-none` from `FOCUS_RING` in `app/src/app/landing-evolve/r80/c/tokens.ts` (single shared constant, used via template literal by every interactive element in this candidate — one fix resolves all 16 sites). No other change.

## 2nd attempt (final)

`pass: true`, **10/10 all 3 routes clean, 0 violations**.

## Screenshots

`scripts/capture-shots.mjs` per candidate — 4 widths (1280/1440/1920/390) × 4 scroll points (0/35/70/100%), scroll-through pass run before each capture to trigger `whileInView` reveals. 48 frames total, **0 blanks** (script-verified `blank:false` + non-background pixel ratio on all 48; orchestrator additionally visually spot-checked the 3 default 1440px renders via Read — all distinct, all rendering real content).

## Judge tally

| Lens | 1st | 2nd | 3rd |
|---|---|---|---|
| lens1 (brief/DNA) | c | a | b |
| lens2 (commercial completeness) | c | a | b |
| lens3 (differentiation) | c | b | a |

Clean 3-0 unanimous — **WINNER: c**. Full reasoning in `DECISION.md`.
