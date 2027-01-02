# Candidate b — Cumulus (cloud cost / spend-allocation console)

Route: `app/src/app/dash-evolve/r70/b/page.tsx` (+ `_components/`, `lib/`, `data.ts` in the same folder).
Page type: `dashboard`.

## Product

**Cumulus** — a platform-engineering console for cloud spend allocation. The name leans into the
"cloud" domain without borrowing a real vendor's name or mark. Tagline used in copy: *"cloud cost
intelligence."* Persona: Nadia Reyes, Platform FinOps, looking at November 2026's bill across
6 teams, 6 services, and 4 regions.

## Macro shell (as assigned)

- **App shell** (outer chrome, standard across the catalogue): `w-64` fixed left sidebar with the
  Cumulus wordmark, a cost-focused nav, and a bottom account control; sticky top bar with a ⌘K
  search trigger, an "Export CSV" primary action, notifications, and an account menu. Mobile: the
  sidebar becomes a drawer.
- **Content-area macro shell** (the assigned, distinguishing one): inside `<main>`, a SECOND,
  fixed-width rail — `lg:w-[320px]` — lists the 6 cost centers (teams) plus an "All cost centers"
  row, each with its own compact stat (amount, MoM delta, 6-month sparkline). Beside it, a fluid
  `flex-1 min-w-0` main pane. The main pane opens directly into a segmented control ("By Service /
  By Team / By Region") — **no hero number block** anywhere above it. That segmented control
  drives a **treemap** (dominant visualization), with a small "Biggest movers" side panel next to
  it on an explicit `grid-cols-12` (treemap `col-span-8`, movers `col-span-4`), and a filterable,
  sortable breakdown table full-width below.
- Below `sm` (phone width), both the treemap and the table intentionally change *representation*,
  not data: the treemap becomes a full-width, proportional-bar list (every row keeps full text
  width for its label + amount regardless of share) and the table becomes stacked row-cards. The
  rail itself stacks full-width above the main pane below `lg`. This was the only way to honor both
  "no horizontal scrollbar on desktop" and "every tile's headline label + amount is always visible,
  never truncated" down to 390px — see the treemap floor discussion below.
- No max-width cap anywhere in the content area. At 1920px the only gap between content and the
  viewport edge is the page's own `lg:px-8` (32px) padding — comfortably under the 40px ceiling —
  so a cap was never needed; the layout is simply fluid.

## Data

One 36-row leaf dataset (6 teams × 6 services), each leaf carrying a region, a prior-month amount,
a derived MoM delta, a budget, and a derived usage/status. The three groupings — by service, by
team, by region — are produced by summing that *same* array at render time (`groupBy()` in
`data.ts`), so subtotals always reconcile to the grand total exactly; there's no second hand-typed
total that could drift. All amounts/regions are hardcoded tables; deltas and budgets are computed
from fixed per-team/per-service factor tables (plain multiplication + rounding) — deterministic,
no `Math.random`/`Date.now`/`new Date()` anywhere. `Intl.NumberFormat` (with
`trailingZeroDisplay: "stripIfInteger"` on the compact-notation instance) and a small `formatPct`
helper do all the display formatting.

## Interactions (5, all real `'use client'` state)

1. **Treemap hover/focus detail** — tiles are real `<button>`s (mouse + keyboard reachable). The
   headline label + amount are permanent text on every tile; hovering/focusing a tile adds, in a
   single shared `aria-live` "Inspector" strip below the treemap (never a per-tile floating
   tooltip), the exact dollar figure, share of the current view, MoM trend, and budget status —
   strictly additive, never replacing the always-visible headline.
2. **Real table sort + filter** — every `<th>` has `aria-sort` **and** a visible chevron icon
   (`ChevronUp`/`ChevronDown`/`ChevronsUpDown`), toggled by a real click handler; a text search and
   a status dropdown (custom listbox button) filter the same row set.
3. **Segmented view toggle** — "By Service / By Team / By Region" recomputes the treemap's,
   table's, and movers panel's grouping dimension.
4. **Selection → multi-widget sync, intentionally split into two independent axes** — (a) the rail's
   cost-center selection narrows the leaf dataset feeding the treemap *and* the table (one axis,
   two widgets); (b) the "Biggest movers" panel reads the segmented-view axis only and stays
   company-wide regardless of the rail selection, so it keeps answering "what's moving overall"
   even while the treemap/table are zoomed into one team. Two different widgets intentionally live
   on two different selection scopes, rather than one selection fanning out to everything.
5. **⌘K command palette** — real keyboard shortcut (`Cmd/Ctrl+K`, intercepted globally), arrow-key
   navigation, Enter to commit, Escape to close; actions actually call the same `setView` /
   `setFocusedTeamId` state as the segmented control and rail, not a separate fake state.

Also wired, not decorative: **Export CSV** builds and downloads a real `Blob`/`<a download>` of the
currently-filtered rows; the notifications panel's three lines are computed from the live
aggregates (`groupBy("team", null)`), not hand-typed prose, so they can't drift from the dataset
shown elsewhere on the page.

## Font / accent / theme

- **Theme**: pure light — `bg-zinc-50` canvas (app shell), `bg-white` cards, `border-zinc-200`,
  `shadow-sm`. No cream/paper tint anywhere.
- **Display font**: `--font-display-grotesk`, used **only** on the "Cumulus" wordmark in the app
  shell. Nothing else — including the page's own `<h1>` — uses it, since this page deliberately
  has no hero number for it to headline, and stretching "wordmark + hero/headline numbers" to cover
  a plain section title felt like overreach of the allowance. Everything else is `--font-sans`
  (Pretendard). Exactly 3 rendered weights across the route: 400 (default body), 500
  (`font-medium`), 600 (`font-semibold`) — no `font-bold`/700 anywhere.
- **Accent**: emerald, with the shade split by job, each checked against its actual background
  (formula: WCAG relative luminance from sRGB, `contrast = (L_light + 0.05) / (L_dark + 0.05)`):
  - `emerald-700` (`#047857`) on white/`emerald-50` → **5.48:1** — used for all emerald *text* and
    for solid emerald *fills with white text* (buttons, the primary nav's active state text).
    Passes body-text AA (≥4.5:1) with margin.
  - `emerald-600` (`#059669`) on white → **3.77:1** — below the 4.5:1 text floor, so it is used
    **only** non-textually: decorative chart/progress-bar fills and borders, where the 3:1
    non-text-contrast rule applies (passes).
  - `zinc-600` (`#52525b`) on the treemap's tinted tiles — checked against the *darkest* tile tone
    actually used, `emerald-300` (`#6ee7b7`) → **5.08:1**; lighter tiers (`emerald-50/100/200`) are
    all lighter still, so all pass with more room. This directly follows the brief's documented
    floor for "tinted treemap tile backgrounds if light-colored" (zinc-600, not zinc-500).
  - `zinc-500` (`#71717a`) is used only on `white`/`zinc-50` surfaces (→ ~4.73–4.83:1 on those two),
    never on any tinted/muted (`zinc-100+`, segment track, pill) surface — those get `zinc-600`
    (segmented-control inactive label on `zinc-100` → 7.23:1).
  - A second semantic color, `amber` (500/800), is used only for budget-status "over" states —
    kept separate from the one decorative accent, the way destructive/warning tokens conventionally
    sit alongside a single brand accent rather than inside it.
  - "Spend increased" is deliberately **not** colored as bad (it's the common case as usage grows);
    only a spend *decrease* gets the emerald accent, so the same accent consistently means "the
    good direction" everywhere it appears (delta tags, budget-usage bars).

## Treemap completeness (the specific lesson this round called out)

- Hand-written layout (`lib/treemap.ts`): a balanced slice-and-dice — split the value-sorted items
  wherever the two sub-sums are closest to even, cut the box along its longer side, recurse. For
  the ≤7 items this dataset ever produces this avoids sliver tiles without a full squarified
  bookkeeping pass. No trigonometry is involved (rectangles only), but all coordinates are still
  rounded to 2 decimals before leaving the module.
- **Minimum-tile-size floor, built in from the start, as data, not rendering**: any group under 8%
  of the current view's total is folded into one "Other" tile *before* layout runs
  (`buildDisplayItems` in `Treemap.tsx`). This is exercised live, not just theoretical — e.g.
  filtering the rail to "Mobile Apps" then viewing "By Service" merges Observability (5.7% of that
  team's spend) into "Other (1)"; filtering to "Payments" merges Data Transfer (5.8%). Every
  surviving tile's headline label + compact `$` amount is guaranteed enough room to render as full,
  untruncated permanent text — never hidden, never hover-only, never mid-digit-truncated.
- Belt-and-suspenders for the narrowest phone widths where even an 8%-floored tile would be too
  narrow for text: below `sm` the treemap swaps its *representation* (full-width proportional bars)
  rather than relaxing the floor or hiding text.

## Other completeness points aimed at the commercial bar

- `min-w` issue avoided by construction: the breakdown table uses `table-fixed` + `<colgroup>` %
  widths sized from the actual (short) label strings used (team/service/region all render their
  abbreviated form, e.g. "Observ.", "US-East"), measured against the narrowest mandated desktop
  width (1280px) rather than guessed — comfortable slack at every one of 1280/1366/1440/1600/1920.
  No `min-w` was needed on `<table>` at all once the content was sized to fit; mobile instead swaps
  to row-cards, so there is **zero** `overflow-x-auto` anywhere on the page (no "two wide
  scrollers" risk, no `sr-only`-inside-a-clipped-scroller risk).
  - 설계 당시 검토: 처음에는 "모바일만 로컬 가로 스크롤 허용 + `min-w`를 `<table>`에 건다"는 교훈을
    그대로 따르려 했으나, 1280px(가장 좁은 필수 데스크톱 폭) 실측을 먼저 해보니 메인 페인 가용폭이
    사이드바 256 + 레일 320 + 양쪽 패딩/카드 패딩을 빼면 약 576px밖에 안 남았다. `min-w-[640px]`
    같은 통상적인 값을 걸면 **데스크톱 1280px에서조차 스크롤바가 뜨는** 조합이 되므로, 코드를 쓰기
    전에 그 경로를 포기하고 축약 라벨(short name) 전략으로 바꿔 아예 `min-w` 자체가 필요 없게
    만들었다.
- Every focus-visible style is `outline` + `outline-offset`, never `ring-*`/`ring-offset-*` (the
  documented dead Tailwind v4 combination), and never preceded by a cancelling `outline-none`.
- The "Export CSV" icon-only-below-`sm` button uses `sr-only sm:not-sr-only` for its label (not
  `aria-label`), per the specific button-name pitfall called out for this exact pattern.
- No clickable-looking dead ends: the sidebar's non-"Overview" nav items (Allocations / Budgets /
  Anomalies / Settings — there is nowhere for them to go in this single-route prototype) are
  rendered as plain, `aria-disabled` `<div>` rows with a muted "Soon" tag and no hover affordance,
  not as buttons that would do nothing. The header's notification bell and account avatar, which
  previously had no handler, are wired to real (data-driven, in the bell's case) popovers.
- Motion is limited to hover/focus color transitions, a `prefers-reduced-motion`-checked smooth
  scroll-to-top on the sidebar's active nav item, and the segmented control's instant state swap —
  no parallax/scroll-scrub/glow.

## 브리프에 없던 것

1. **제품명/브랜드 "Cumulus"와 페르소나(Nadia Reyes, Platform FinOps)** — 브리프는 "제품명 자유
   발명"만 요구. 클라우드 도메인과 자연스럽게 맞물리는 구름 모티프 이름을 택했고, 사이드바 하단
   사용자 카드를 채우기 위해 가상 인물을 하나 만들었다.
2. **실제 달러 수치 전부(36개 리프 행의 amount, region 배정, 팀/서비스 델타·예산 팩터 테이블)** —
   브리프는 "현실적·결정론적 더미, 부분합=총합"만 요구. 하드코딩한 금액 매트릭스 + 고정 팩터로
   deltaPct/budget/status를 **런타임에 계산**하게 만들어, 집계가 어긋날 수 있는 손계산 구간을
   최대한 없앴다(세 가지 그룹핑 모두 같은 36행을 다르게 reduce한 결과라 항상 정합).
3. **트리맵 최소 타일 비중 8%** — 브리프는 "플로어를 두라"고만 했지 숫자를 주지 않았다. 1280px(가장
   좁은 필수 데스크톱 폭)에서 메인 페인 실측 가용폭(~576px)을 역산해, 병합 없이 남는 최소 타일이
   간결한 라벨+컴팩트 금액을 여유 있게 담을 수 있는 지점으로 8%를 정했다.
4. **트리맵 레이아웃 알고리즘(균형 분할 slice-and-dice, 전체 squarified 아님)** — 브리프는 "생성형
   SVG/CSS, 결정론"만 요구하고 알고리즘을 지정하지 않았다. 아이템 수가 항상 ≤7개인 이 데이터셋
   규모에서는 완전한 squarified 북키핑 없이도 슬리버 타일을 충분히 피할 수 있다고 판단해 더 단순한
   쪽을 택했다.
5. **390px 미만에서 트리맵→비례 바 리스트, 테이블→카드 리스트로 표현을 바꾸는 반응형 전략** —
   브리프는 "헤드라인 텍스트 항상 노출"과 "데스크톱 가로 스크롤 금지"만 요구했고 모바일 전략은
   비워뒀다. 8% 플로어만으로는 폰 폭에서 모든 타일/셀에 항상 충분한 텍스트 공간을 보장할 수 없어,
   데이터는 그대로 두고 **표현만** 바꾸는 쪽으로 풀었다.
6. **에메랄드 색조의 용도별 분리(700=텍스트/솔리드 채움, 600=비텍스트 장식 전용, 50–300=타일 틴트)
   와 그 대비 계산** — 브리프는 "AA 4.5:1 검증, 근거를 콘셉트 파일에 적으라"고만 했다. 실제로
   `emerald-600`은 백색 위에서 3.77:1로 본문 텍스트 기준에 못 미쳐, 텍스트 용도에서는 전부
   `emerald-700`으로 올리고 `600`은 텍스트가 아닌 곳에만 쓰도록 역할을 나눴다.
7. **지출 증가=나쁨이 아니라는 색상 의미 규칙** — 브리프의 "단일 액센트 원칙"만으로는 "증가/감소를
   어떤 색으로 표시할지"가 정해지지 않는다. 지출이 느는 것은 사업 성장의 일반적 결과이지 그 자체로
   나쁜 신호가 아니므로, **감소만** 액센트(좋음)로 표시하고 증가는 중립 zinc로 두어 액센트의 의미를
   페이지 전체에서 일관되게 유지했다.
8. **사이드바 비활성 네브 아이템의 "Soon" 비활성 처리와 헤더 알림/계정 버튼의 실제 배선** — 브리프는
   "클릭되는 것처럼 보이면서 아무 동작도 안 하는 컨트롤 금지"만 요구했다. 이 라운드는 단일 라우트라
   Allocations/Budgets/Anomalies/Settings로 갈 곳이 없어, 그 네 항목은 버튼이 아닌 비활성 행으로
   되돌리고, 헤더의 알림 벨·계정 아바타는 실제 데이터 기반 팝오버로 배선했다.
9. **CSV 내보내기 기능 자체** — "Export" 류 1차 액션이 있어야 한다는 암묵적 완성도 기준은 있지만
   무엇을 export할지는 정해져 있지 않았다. 현재 레일 필터가 적용된 리프 행을 CSV로 즉시
   다운로드하게 만들어, 버튼이 "진짜로 뭔가" 하도록 했다.
10. **알림 패널 3줄의 문구를 손으로 쓰지 않고 집계에서 계산** — 완성도 기준상 알림 패널 내용은
    자유였지만, 손으로 쓴 수치가 실제 데이터와 어긋날 위험을 피하려고 `groupBy("team", null)`
    결과에서 "예산 초과/최대 상승/최대 하락" 팀을 그때그때 뽑아 문장을 만들게 했다.
