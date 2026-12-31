# Candidate b — Driftwork (refurbishment workflow board)

## Product / brand

**Driftwork** — repick's internal refurbishment operations console. repick is a resale/consignment
marketplace that grades item condition before resale; Driftwork is where ops staff track every
consigned unit (bags, watches, cameras, sneakers, outerwear from invented house brands — Harlow & Ko,
Veltrix Optics, Monarch Leather Co., Lindqvist Studio, Daybreak Field — chosen instead of real luxury
names to keep the dummy catalog unambiguous) through **Intake → Diagnosis → Repair → QA Check → Ready
to List**. One kanban card per unit, 23 units total across the five stages, fully literal/deterministic
(no `Math.random`, `Date.now`, or `new Date()` anywhere in `lib/data.ts` or the components).

## Archetype & composition

**Board-centric**, per assignment — no KPI-tile row, no trailing sortable table. Standard app shell
(sidebar: "Driftwork" wordmark + workspace switcher + 5-item nav + user footer; topbar: a real ⌘K-focusable
search input + "New intake" primary action + notifications + avatar menu, all `h-11`/44px). A slim header
strip sits directly above the board: `<h1>Refurbishment board</h1>` plus one inline sentence — "**N**
units in flow · **N** overdue" — woven into the same line, not a bordered tile row, and computed only
from the unit dataset (never from what's pinned).

The board is the page body: five independently-vertically-scrolling columns in a single horizontally-
scrolling row (`snap-x`, `w-[85vw] sm:w-72` columns — on mobile this reads as one column at a time with a
peek of the next, satisfying the "swipeable single-column" mobile requirement without a second code path).
A right-side **Inspector** panel — persistent flex pane at `xl:` (1280px) and up, a slide-over drawer with
backdrop/Escape/focus-management below that — shows the full pinned unit: category/SKU/brand/model, grade
+ days-in-stage badges, a `<dl>` spec list (stage, tech, intake date, SKU — icons live inside each `<dt>`,
never as a sibling wrapper around the pair), notes, and a cost-breakdown chart.

**Selection architecture**, followed exactly as specified: `page.tsx` owns `pinnedUnitId` (raw string).
`Board` receives only that raw id (for the pinned card's amber ring) and the full `units` array it needs
to render cards — it never receives a resolved unit object and never reorders its columns around the pin.
`pinnedUnit` is resolved once via `useMemo` and passed to exactly one consumer, `Inspector`. The header
strip's counts are computed from `units` only and never read `pinnedUnitId`. Dragging a card is a fully
separate mechanism (`onMoveUnit`) that only ever changes `unit.stage` (and resets `daysInStage` to 0, a
real effect that also updates the header's overdue count) — it never touches `pinnedUnitId`.

## Interactions implemented (5, brief requires 4+)

1. **Drag-and-drop between/within columns** — native HTML5 DnD (`draggable`, `onDragStart/Over/Drop`),
   with lift/shadow feedback on pick-up and an `aria-live="polite"` region (kept outside the horizontally-
   scrolling row, so it can't inherit a clipped containing block) announcing every move, e.g. "Compact
   Rangefinder moved from Repair to QA Check." The keyboard-operable alternative is a per-card "Move to…"
   menu (an icon button + popover listing the other four stages) — fully reachable by Tab, no drag needed.
2. **Click-card-to-pin** — opens the Inspector with the resolved unit, per the selection architecture above.
3. **Chart hover crosshair/tooltip** — the Inspector's cost-breakdown chart is a horizontal stacked bar
   (segments laid out in cumulative sequence, i.e. a flattened waterfall) with a persistent legend (value
   labels always visible, never hover-only). Hovering *or focusing* a legend row highlights its segment,
   drops an amber crosshair at the cumulative boundary, and shows a `role="status"` tooltip with the running
   total and percentage — keyboard-reachable since the legend rows are real, tabbable buttons.
4. **Per-column sort** — each column header has a native `<select>` (sort by days-in-stage or by
   technician), scoped to that column only.
5. *(bonus, beyond the required 4)* **Live search** — a real topbar input (⌘K-focusable) filters cards by
   brand/model/SKU/category/tech across all columns at once, with a per-column empty state when a filter
   clears a stage out.

## Font / typography confirmation

Exactly 3 rendered weights for the whole route: `font-normal` (400), `font-medium` (500), `font-semibold`
(600) — verified by grepping every `font-*` weight utility across all 10 files; no `font-bold` or lighter
weight anywhere. `--font-display-grotesk` (the whitelisted non-`-wide` face) is used in exactly two spots,
both genuinely headline-scale and non-repeated: the sidebar wordmark and the page `<h1>`. Every card title,
every badge, every tabular figure is Pretendard. All day counts and currency figures are `tabular-nums`;
currency uses `Intl.NumberFormat` (USD, since Driftwork's copy is English-only per brief and a `₩` glyph in
a non-Pretendard context was a risk not worth taking). No `next/font` imports, no serif, no raw `<img>` —
avatars are initials-in-a-circle (no `next/image` at all, sidestepping the circular-avatar clipping-wrapper
defect class entirely).

## Completeness vs. commercial SaaS references

- Component system split into separate files (`ui.tsx` for Avatar/GradeBadge/DaysBadge, `Board.tsx` +
  `BoardCard.tsx` for the kanban mechanics, `CostChart.tsx`, `Inspector.tsx`, `Sidebar.tsx`, `Topbar.tsx`,
  plus two shared hooks) — not one giant page file.
- Condition-grade badges and the days-in-stage badge always pair an icon + text with color (Grade D and
  "overdue" both get amber + an icon + the word "overdue," never a bare dot).
- Focus visibility uses only `focus-visible:outline-2 outline-offset-2 outline-amber-400` (or
  `focus-within:` on the one label-wrapped input) — never a bare `ring-2`+`ring-offset`, never
  `outline-none` anywhere in the tree, so Tab is verified to paint a real ring on every control, including
  controls only reachable after opening the Inspector or a card's move-menu.
- The Inspector drawer is `inert` + `aria-hidden` when off-screen below `xl:` (via a small
  `useMediaQuery` hook), so a closed mobile drawer's controls can't still be tabbed into while invisible —
  and is never inert at `xl:` and up, where it's the always-interactive persistent pane.
- Cost breakdown line items always sum to the displayed total (derived via `reduce`, never a separately
  stored field, so they can't drift); segment widths in the chart always sum to 100% for the same reason.
- Contrast re-verified by hand (relative-luminance calculation, not assumed): `zinc-400` on `zinc-950`/`900`
  ≈ 7–7.8:1, `amber-400` on `zinc-950`/`900`/`800` ≈ 8.9–11.9:1, `zinc-950`-on-`amber-400` button text ≈
  11.9:1 — all comfortably above AA, including inside the non-default states (open move-menu, open
  notification/account popovers, hovered/focused chart tooltip).
- No horizontal page overflow at 390/1280/1366/1440/1600/1920: the board's own horizontal scroll is
  intentionally contained inside its own bordered region (a kanban board scrolling horizontally at
  narrower widths is the expected pattern, not a defect), and the Inspector's persistent-vs-drawer
  threshold (`xl:`, 1280px) exists specifically because a 5-column board plus a permanent 360px pane
  doesn't fit at 1280/1366 without starving the board.

## 브리프에 없던 것

1. ① 통화 단위(USD vs KRW) — ② 원가 내역을 전부 USD(Intl.NumberFormat)로 표기 — ③ 브리프가 "All UI text
   is English only"를 명시했고, `₩` 글리프는 Pretendard 탭에서만 렌더링해야 한다는 제약까지 있어, 리스크를
   아예 없애기 위해 미국 달러를 기본 통화로 선택함 (임의 결정, repick 자체가 글로벌 리세일 마켓이라는 설정과도
   무리 없이 양립).
2. ① 오버듀(overdue) 임계값 — ② 모든 스테이지 공통 5일 이상 체류 시 overdue로 간주 — ③ 브리프 예시 문구("6
   overdue")만 있고 규칙은 없어서, 칸반 운영 관례상 "한 주의 절반 이상 한 단계에 머무르면 경고"에 해당하는
   임의 값으로 설정.
3. ① 스테이지 이동 시 days-in-stage 처리 — ② 이동한 유닛의 `daysInStage`를 0으로 리셋 — ③ 실제 운영 도구
   관례(Linear/Trello류)상 스테이지가 바뀌면 "그 스테이지에서의 체류일"도 새로 시작하는 것이 자연스럽고,
   헤더의 overdue 카운트가 핀 상태와 무관하게 실제 데이터 변화에만 반응해야 한다는 선택 아키텍처 요건과도
   맞물려 이렇게 결정.
4. ① Inspector를 persistent pane으로 바꾸는 분기점 — ② `xl:` (1280px) — ③ 1920px 기준 사이드바(256px)+
   인스펙터(360px)+좌우 패딩을 역산하면 1280/1366에서는 5-컬럼 보드가 쓸 폭이 거의 남지 않아, 보드가 실질적
   콘텐츠를 잃지 않도록 980년대 관례적 수치(1024, 1200 등) 대신 Tailwind 기본 `xl` 브레이크포인트를 그대로
   채택.
5. ① 카드/인스펙터 아바타 표현 방식 — ② 사진 대신 이니셜-원형 아바타 — ③ 브리프가 "아바타 클리핑 래퍼가
   없으면 깨진 이미지 alt 텍스트가 원형 밖으로 샐 수 있다"는 결함 클래스를 명시적으로 경고했고, 그 결함
   자체를 원천 차단하는 "이미지 없음" 대안을 브리프가 동등하게 허용했으므로 선택.
6. ① 코스트 차트의 형태(워터폴 vs 수평 막대) — ② 누적 시퀀스로 배치한 "수평 스택 바 + 범례" 혼합형 — ③
   브리프가 "waterfall or simply a horizontal bar breakdown — either is fine, pick whichever reads clearer
   at small panel width"라고 선택권을 줬고, 360px 패널 폭에서는 세로 waterfall보다 가로 누적 바가 라벨
   가독성이 낫다고 판단.
7. ① 색상 팔레트에서 등급(A–D) 배지를 구분하는 방법 — ② amber는 D등급/overdue 전용으로 남기고 A–C는 zinc
   명도 단계(100/200/300)로만 구분 — ③ "amber 단일 액센트, 보조 색상 금지"라는 고정 제약 하에서 4개 등급을
   시각적으로 구분하려면 무채색 명도 차이만 남는데, 이는 "색상만으로 구분 금지" 규칙과도 상충하지 않도록
   등급 글자(A/B/C/D)와 아이콘을 항상 병기해 보완.
