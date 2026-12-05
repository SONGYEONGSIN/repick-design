# auto-landing-r61 — SCORES

Target: landing. Round: 61 (next after r60, 2026-11-27). This is round 2 of this scheduled session's
2 requested back-to-back rounds (round 1 was `auto-dash-r71`, same session) — run as its own
independent §0-7 pass per the skill's sequential-rounds requirement, reading r71's appended delta
and reassign-queue state.

## Round-budget / target determination (§0-0-1, §0)
- `node scripts/round-budget.mjs --explain "2"` → `1\t미채움 0종`. Independent re-confirmation for
  this round (매 라운드 §0 재확인) — same result as round 1.
- 2026-12-02 UTC Wednesday → native 주기 불발동.
- target draw (uniform over dash/landing/native) → `landing`.
- `reassign-queue.md` "대기 중": only #28 (target: dash, from r71) — no `target:landing` entry, so
  all 3 candidates are free exploration this round.
- `catalog-variety.mjs` banList, recomputed with the updated last-3 catalog entries
  (`auto-dash-r71`→dark/rose/mono · `auto-native-r65`→undefined · `auto-dash-r70`→dark/cyan/mono):
  `{theme:[], accent:[], face:["mono"]}` — **`--font-display-mono` is this round's avoid axis**
  (used by both of the last 2 completed rounds). All 3 candidates assigned non-mono faces
  (grotesk/wide/none) accordingly.

## Device + variety assignment (avoiding recent landing-evolve forms r56-r60 and `/v0-v5`)
- **a — "Protect Bundle"** (non-monotonic 3-toggle coverage bundle, dual receipt+stacked-bar
  representation, light/emerald/grotesk)
- **b — "Verification Ratchet"** (continuous scrub + high-water-mark/ratchet cumulative state,
  dark/indigo/wide)
- **c — persona reframe toggle** (binary input, page-wide propagation breadth axis — deliberately
  simple input vs. the catalog's usual complex-input tests, light/amber/Pretendard-only)

## Hard gate — 1차

| 후보 | static | lint | types | weights | sweep | focus | console | a11y | perf |
|---|---|---|---|---|---|---|---|---|---|
| a (Protect Bundle) | pass | **FAIL** 1 (react-hooks/immutability) | pass | pass 3종 | pass | **FAIL** 1 (Sign in link, outline-none poisoning focus-visible) | pass | pass 100 | pass 86 |
| b (Verification Ratchet) | pass | **FAIL** 1 (no-unused-vars) | pass | pass 3종 | pass | **FAIL** 3 (range input + 2× "Browse verified listings" links, same outline-none trap) | pass | pass 98 (landmark-one-main 비승격) | pass 99 |
| c (persona toggle) | pass | **FAIL** 1 (react-hooks/set-state-in-effect) | pass | pass 3종 | pass | pass | pass | **FAIL** 96 (color-contrast) | pass 95 |

## 1-fix 루프 — 전원 해소, 전원 생존 (이번 라운드는 r71과 달리 3후보 전부 재게이트 클린)

- **a**: `cursor +=` 외부 변수 재할당 → `reduce` 누적값으로 교체. `outline-none`이 뒤의
  `focus-visible:outline`을 취소하는 Tailwind v4 죽은 관용구 → `outline-none` 제거(유지가 아니라
  삭제가 해법, 각주와 동일 처방). **재게이트 10/10 클린** (a11y 100, perf 87).
- **b**: 미사용 변수 제거. 동일한 `outline-none`+`focus-visible:outline` 공존 트랩이 3곳(스크럽
  input 포함)에 반복 — 전부 `outline-none` 제거로 일괄 해소. **재게이트 10/10 클린** (a11y 98,
  `landmark-one-main` 비승격 기록만, perf 91).
- **c**: `setIndex(0)` on persona change in effect → `<Carousel key={persona}>` 리마운트 패턴으로
  교체(effect 완전 제거). color-contrast — 자가진단으로 실제 위반 발견: `ProductCard.tsx`의
  취소선 "before" 가격 텍스트가 `zinc-400`(2.56:1 on white, 미달) → `zinc-500`(4.83:1, 하한
  정확히 충족). 부수적으로 아이콘 색도 tier 규칙에 맞춰 `amber-600`→`amber-700` 보정.
  **재게이트 10/10 클린** (a11y 100, perf 88).

## 생존 후보
**a, b, c 전원 생존** — r71(1개 생존)과 달리 3파전 정식 블라인드 패널 적용(§4).

## Freeze hash (post-fix, pre-judge)
- a: `d42dec0b28e7280ef11e7ca641bd5199041a68b2`
- b: `458e90ceb16777af1b0f134fb943b54100ca0eae`
- c: `1a5cce5edf5abda0bcaf3ed164f95d535a6e5ec0`

## Screenshots
`vault/20-generations/2026-12-02-auto-landing-r61/shots/{a,b,c}-{1280,1440,1920,390}.png` (scroll 0)
+ `{a,b,c}-{1440,390}-s{50,100}.png` (mid/late scroll, non-blank, confirms scroll-reveal content
renders — landing allows scroll storytelling unlike dash). 0 blanks across all 24 frames.
