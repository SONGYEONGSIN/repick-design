# Candidate A — Calibrate (reassignment of r80's "Arbiter", column-defect fixed at the source)

**Concept in one line:** Calibrate is repick's internal console for the ML Platform team to watch every live AI match-scoring model variant at once — a fixed watchlist rail of scoring variants drives a shared calibration/volume chart, while an independently-scoped ruling feed in the right pane can trace one score bin of that chart on its own, without ever touching which variant is focused.

## Why this is a reassignment, not a fresh build

Round `auto-dash-r80` built this exact 3-pane market concept as "Arbiter" and it was eliminated at the hard gate for a column-layout defect: a text-pill `OutcomeBadge` (icon + `gap-1` + `px-2` + an 11px status word up to "Disputed", 8 characters) had a rendered minimum width (~74–82px) that didn't fit any `<colgroup>` percentage split that also left the Score column its own minimum. The orchestrator's one allowed fix redistributed column percentages, which only traded "badge clipped" for "Score literally overlapping Outcome" — moving the shortage around instead of removing it.

This round's assignment was to rebuild the same concept but fix the actual defect at its source: change the badge/column relationship, not just re-split the same two columns. Per the reassignment brief's own naming-collision rule, the brand name itself was changed (Calibrate, not Arbiter) even though the concept and layout archetype are intentionally the same.

## The fix — VerdictMark (icon-only, `sr-only` label)

`ui/badge.tsx`'s `VerdictMark` replaces the old icon+text pill with a fixed ~24px icon-only circle; the status word ("Upheld"/"Reversed"/"Contested") is kept as `sr-only` text next to the (`aria-hidden`) icon, so the dual color+icon signal rule stays satisfied for sighted users and screen-reader users still get the word. The on-screen content that was the actual source of the old ~80px minimum is gone, so the Verdict column's floor drops from "longest status word" to "one icon's width" — and the Score column never has to be squeezed to make room for it. `StageChip` (the lifecycle badge in the left rail, which was never the defect — it has a whole fixed-width card per row) keeps the original icon+text shape.

Column split for the ruling table (`verdict-panel.tsx`), `table-fixed` + `<colgroup>` on the `<table>` itself (not on `<td>`, per the grid-craft rule): **Time 16% / Listing 44% / Score 22% / Verdict 18%**. Verdict's 18% buys the ~24px icon chip 2-3x its minimum at every container width tested, with the freed share (vs. r80's wide Outcome column) going to Score and Listing instead of fighting them for it. `min-w-[256px]` sits on the `<table>` element itself (not a decorative `<td>` attribute) as a readability floor safely under every rendered container width in range.

## Verification — 1264–1920px (the range that failed before), plus the full gate width set

Ran the repo's own `scripts/dash-sweep.mjs` measurement (the same `table-overflow`/`cell-overlap`/`page-overflow` detector the hard gate uses) directly against the running dev server at `:3100`, twice:

1. **Just the 12 widths in the 1264–1920px band** (`sweepWidths().filter(w => w >= 1264 && w <= 1920)` → 1264, 1280, 1350, 1366, 1424, 1440, 1520, 1536, 1664, 1680, 1904, 1920): **`pass: true`, 0 failures.**
2. **The full default sweep width set** (adds 390px mobile + the sub-1264 desktop widths): **`pass: true`, 0 failures.**

Also ran `evaluateFocus` at 1440px (default view **and** the palette/toggle-opened states the sweep probes automatically): **`pass: true`, 0 failures** — the SVG chart hit-rects' focus ring is painted via an inline `style.outline` set directly in the `onFocus`/`onBlur` handlers on the focused element itself (not a sibling shape, not a bare `outline-none` class), per the r77 lesson.

`fontWeights` measured by the sweep: exactly `[600, 500, 400]` — 3 rendered weights, none from SVG text (excluded by the rule).

Screenshots taken at 1264/1536/1920px confirm visually: Verdict column renders as a clean centered icon chip with real margin on both sides, Score is fully readable right-aligned, no clipping or overlap anywhere in the table at any tested width.

(Note: avatar thumbnails render as broken-image placeholders in this sandboxed self-check only because this session's own network proxy blocks `images.unsplash.com` outright — confirmed via a direct `curl`, 403 "network settings don't allow this host". `next.config.ts` already whitelists this hostname and prior shipped `/dash` candidates use the identical pattern; this is a sandbox artifact, not a code defect.)

## Interactions (5 real + 1 bonus, all `'use client'`)

1. Chart hover/focus crosshair tooltip on bin columns/points — keyboard-accessible (`tabIndex` + `onFocus`/`onBlur` mirroring mouse).
2. Real table sort (Time/Score, `aria-sort`) + verdict filter (segmented control) on the ruling feed.
3. Chart view toggle (Volume ⇄ Calibration) — a real period/view switch over the same per-bin data, different y-axis unit (counts vs. rate), not a rescale.
4. **Selection → synced multi-widget update, multi-axis** (see below).
5. "Register shadow variant" primary action — appends a real, deterministic preset variant (`tuned-collectibles-v2`) to the rail's live `variants` state, with its own stats/sparkline/2 rulings, then disables itself.
6. (Bonus) ⌘K command palette — jump to any variant or switch chart view.

### Multi-axis selection-sync, traced

- **Axis A — `focusedId`**, owned by `calibrate-console.tsx`, written only by `VariantRail`'s row click. Read by `ScoreChart` (swaps the entire dataset/stats) and `VerdictPanel` (swaps the entire feed) — the broad navigation axis.
- **Axis B — `tracedBin`**, also owned by `calibrate-console.tsx`, written only by `VerdictPanel`'s `onRowTrace` (a feed row's hover/focus), cleared on leave/blur. Read only by `ScoreChart`'s `tracedBin` prop, which paints a ring directly on that one bin's own column/point element. Never changes `focusedId`, never re-sorts/re-filters the feed.
- **Axis C — `hoveredBin`**, a plain local `useState` inside `ScoreChart` itself, never lifted. Drives only the chart's own crosshair tooltip.

Three different-shaped variables (a variant id, a bin index, a local-only bin index), set by different gestures (click vs. row hover/focus vs. direct chart hover/focus), touching different-sized subsets of the page.

## Theme, accent, type (this round's assignment)

- **Theme: light (forced this round)** — real light, not cream/paper: `bg-white` page canvas, cards `bg-white border-zinc-200 shadow-sm`, text `zinc-900`/`zinc-600`/`zinc-500`, muted/tinted surfaces (segmented tracks, tabs, pills) floor at `zinc-600`.
- **Accent: rose** (assigned). Solid-fill controls (segmented active pill, primary CTA, skip link) use `bg-rose-600` + white text — `(1.0+0.05)/(0.1737+0.05)≈4.70:1`, passes AA for normal text. On-white accent text (active nav, links, focus-ring color, chart's calibration line) uses `rose-700`/`rose-600` directly against white, `≈6.7:1`/`≈4.7:1`. Tinted status pills (`bg-{tone}-50 text-{tone}-700 ring-{tone}-200`) keep large luminance headroom since the tint itself is near-white.
- **Display face: `--font-display-mono`** (assigned) — used on the wordmark ("Calibrate") and the page `h1` only; everything else stays on Pretendard. Exactly 3 rendered weights measured by the sweep: 400/500/600.

## Dedup check (brand name + domain)

`grep -ril` across `app/src/app/dash-evolve`, `app/src/app/dash`, and `vault` for brand-name collisions before locking in "Calibrate": 0 hits anywhere (the 3 false-positive files found all used the common English word "calibrated" in unrelated prose, not as a brand name — confirmed by reading each hit in context). Also checked and rejected as candidate names for other reasons: `Drift`/`Threshold`/`Gauge`/`Ledger`/`Anchor`/`Verity` (all heavily reused across the catalog already), `Sentinel`/`Quorum`/`Vigil`/`Keel`/`Compass`/`Lumen`/`Prism` (a handful of unrelated hits each). "Arbiter" itself was intentionally dropped per the reassignment brief even though it returned 0 new hits, since reusing it would read as the same r80 candidate rather than a fixed reattempt.

## 브리프에 없던 것 (3 things not specified in the brief, decided independently)

1. **무엇을 정해야 했나:** 아이콘 전용 Verdict 칩이 테이블 안에서 차지할 정확한 colgroup 퍼센트 분배(Time/Listing/Score/Verdict 4열). → **무엇으로 정했나:** 16% / 44% / 22% / 18%. → **왜:** 브리프는 "칩이 아이콘 폭만 필요하다"는 원칙만 주고 숫자는 안 줬다. r80의 실패 원인(배분폭 < 콘텐츠 최소폭)을 반대 방향으로 과잉보정하지 않기 위해, 넉넉한 20%대였던 r80의 Outcome 배분 일부를 Verdict(18%, 아이콘 실제 최소폭의 2배 이상 여유)로 줄이고 남는 폭을 Score(22%, r80의 12%보다 훨씬 넉넉)에 재분배했다 — 임의 수치가 아니라 `dash-sweep.mjs`의 `cell-overlap`/`table-overflow` 계측으로 1264–1920px 전구간 0건을 실측 확인한 뒤 확정했다.
2. **무엇을 정해야 했나:** SVG 차트 히트-rect의 포커스 표시 구현 방식(클래스 vs 인라인 스타일). → **무엇으로 정했나:** `onFocus`/`onBlur` 핸들러에서 포커스된 요소 자신에 인라인 `style.outline`을 직접 쓰고 지운다(Tailwind `focus-visible:outline-*` 클래스에 의존하지 않음). → **왜:** 이 라운드 브리프에 명시된 r77 학습(별도 형제 요소나 CSS 의사클래스에 의존하면 게이트의 포커스 계측이 못 볼 수 있다)을 가장 보수적으로 해석해, 계측이 신뢰하는 "포커스된 요소 자신의 실제 페인트 변화"를 JS로 직접 보장하는 쪽을 택했다. `evaluateFocus`로 1440px에서 기본 뷰+확장된 상태(팔레트/토글) 전부 0건 실측 확인.
3. **무엇을 정해야 했나:** 차트 통계 스트립의 컨테이너 쿼리 분기점(몇 px부터 4열로 펼칠지). → **무엇으로 정했나:** `@min-[540px]`. → **왜:** r80이 쓴 560px 선례가 있었지만 그대로 베끼지 않고, 가운데 패널이 좌/우 레일 폭(228~272px / 320~380px)에 눌려 가질 수 있는 실제 최소 렌더 폭을 좌표로 역산해 비슷한 자리(500대 px)에서 독립적으로 재설정했다 — 뷰포트가 아니라 "이 패널 자신의" 렌더 폭에 반응해야 한다는 같은 이유(가운데 패널은 셸의 유동 구간이라 뷰포트 폭과 패널 폭이 분리된다)에서 나온 선택이라 메커니즘은 같고 숫자만 독립적으로 정했다.
