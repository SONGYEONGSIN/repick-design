# auto-landing-r75 — SCORES

## candidate a — "Proof Sheet" (drop-zone/upload photo teardown, dark/violet/grotesk)

| gate | result |
|---|---|
| route | pass |
| types | pass |
| static | pass |
| lint | pass |
| weights | pass (3종, 렌더 실측) |
| sweep | pass |
| focus | pass |
| console | pass |
| a11y | pass (96 — `listitem` 실패, 승격목록 밖·기록전용) |
| perf | pass (99) |

**verdict: pass (clean, 1차부터). Judge panel: 1st/2nd/2nd (lens1/lens2/lens3) — not promoted (2-1 majority went to c).**
- lens1 1st: uniquely passes the hero-proof-containment rule (per-item teardown IS the hero device). Real nit: `hero.tsx:164` `<ul role="group">` overrides implicit list role → explains the `listitem` a11y miss.
- lens3: drop-zone mechanism real but pointer-only (no touch/pointer-event fallback; mobile silently reverts to the already-explored discrete-click-select axis).
- Environment note: `images.unsplash.com` blocked by this sandbox's network policy (precedented, not a code defect) — hero/thumbnail photos render as broken-image glyph + alt text, correctly contained (no layout collapse, no alt-text overflow).

## candidate b — "Regional" (service-area hexagon map selector, light/rose/wide)

| gate | result |
|---|---|
| route | pass |
| types | pass |
| static | pass |
| lint | pass |
| weights | pass (4종 — 기록전용) |
| sweep | pass |
| focus | pass |
| console | pass |
| a11y | pass (100) |
| perf | pass (96) |

**verdict: pass (clean, 1차부터). Judge panel: 2nd/3rd/3rd — not promoted.**
- lens1: fails hero-proof-containment rule (hero shows only regional aggregates, no graded/matched listing) — but best-in-class surface-tone-conditional contrast tiering and reduced-motion handling.
- lens2: real reproducible bug — `hero.tsx:36` renders "resaledoesn't" (missing space) at every tested width, byte-verified in source as correct, a rendering/whitespace-collapse artifact. Also real photos (not placeholders, correcting the judge brief's error) but broken-image fallback shows no visible glyph/alt text (weaker robustness than a/c, inconclusive sandbox-vs-real-bug).
- lens3: the "map" is a radiogroup/tablist skin (own code comment confirms decorative-only hexagon clipping) over the catalog's already-saturated discrete-single-select axis; a second fully redundant table selector underscores this.

## candidate c — "Dockline" (future-date booking/availability calendar, dark/amber/mono)

| gate | result |
|---|---|
| route | pass |
| types | pass |
| static | pass |
| lint | fail (1차) → **1-fix** → pass (재게이트) |
| weights | pass (3종, 렌더 실측) |
| sweep | pass |
| focus | pass |
| console | pass |
| a11y | pass (100) |
| perf | pass (93) |

**verdict: pass (1차 `lint` `react-hooks/set-state-in-effect` 실패 — `reveal.tsx:29` `useMounted`의 effect 내 동기 setState. 오케스트레이터가 이 레포 기존 확립 패턴(`r34/a/useMounted.ts`의 `useSyncExternalStore`)으로 치환, 로직/값 변경 없음. 재게이트 10/10 클린). Judge panel: 3rd/1st/1st — WINNER (2-1 majority, lens2+lens3 vs lens1).**
- lens1 3rd: fails hero-proof-containment rule (hero shows only scheduling/pricing proof, no graded/matched listing — same gap as b) + incomplete reduced-motion gating on several hover/transform interactions outside `Reveal`. Real, citable rule violation.
- lens2 1st: most rigorous state-survival threading (literal same `ctaLabel` variable reused hero→closing, not just matching values); arithmetic hand-verified exact; richest live-interaction count (5, incl. a real booking-confirmation `aria-live` flow).
- lens3 1st: genuinely distinct mechanism and domain vs. the catalog's existing "30-Day Price Heatmap" (toggle-driven past-history recolor vs. click-driven future-booking) — confirmed by direct source comparison, not just trusting the designer's own claim.

**No post-judgment fix applied (§3-1 not invoked)** — see DECISION.md for reasoning (the hero-proof-containment violation is structural, shared with non-winning candidate b, and would require substantial content restructuring to resolve, which falls outside §3-1's narrow "rule-violation resolution only, no ranking-affecting rewrites" scope, consistent with this catalog's established precedent).

All 3 candidates survived to JUDGE. Frozen-state SHA-1 (pre-gate): `a03738c3aa8864cbd4133f7925d4258309e36ea4`. Full 48-frame screenshot set (4 widths × 4 scroll points × 3 candidates), 0 blanks.
