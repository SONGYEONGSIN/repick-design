# Candidate C — Floodmark (r86)

## Product / brand

**Floodmark** is repick's internal seller-payout anomaly monitoring console. repick grades
resale/consignment items and pays sellers out after sale; Floodmark is where finance ops watches
for payouts whose actual total diverges from the expected margin/fee calculation — sellers paid
too much (margin loss for repick) or too little (seller shortchanged) — and triages them before
they compound. Brand mark: a small rose-filled square with a `Waves` glyph, wordmark set in
Pretendard semibold, no secondary typeface.

## Composition (fixed archetype: hero + single dominant visualization)

- **App shell**: left sidebar (brand lockup, workspace switcher cycling NA/EU/APAC, six-item nav
  with an `Anomaly queue` badge count, initials-avatar user footer) + topbar (⌘K-focusable search
  field, "Export flagged payouts" primary action, notifications dropdown, account menu). Kept
  neutral/minimal per brief.
- **Hero band**: one north-star figure — `$X flagged across N anomalous payouts` — computed live
  from data (not hardcoded), with three smaller stats (Open / Investigating / Avg. resolution)
  woven into the *same row*, separated by a single left border rule, not individual bordered
  tiles. Deliberately not a 4-tile KPI grid.
- **One dominant visualization, full width**: an "Line + Highlights" anomaly-detection SVG chart —
  daily payout totals (actual, solid line) against the expected model (dashed line) over a
  30/60/90-day window. Anomalous days get both a triangle marker (▲ overpaid, ▼ underpaid — shape,
  not color, carries the over/under meaning) **and** a persistent compact-currency annotation
  (e.g. `+$3.11k`), staggered above/below the line by position so adjacent annotations never
  overlap even at the tightest 90-day zoom.
- **Docked anomaly queue**: a bounded-width (`max-w-[480px]`, `xl:w-[360px]`) companion panel
  beside the chart (stacks below it under `xl`, and fully below on mobile) — not a trailing
  full-width table. Below the queue list, in the same rail, a **Case detail** inspector panel.
  Nothing trails after the chart+queue block.

## Interactions implemented (5, 4 required)

1. **Hover crosshair tooltip** — moving/focusing a chart day shows a floating tooltip (actual vs.
   expected, delta if flagged) that changes no other state; keyboard-reachable via a focusable
   control per day (visible focus ring on `Tab`).
2. **Click-to-pin** — clicking a chart marker or a queue row sets one `pinnedAnomalyId` at the
   page level. The chart and the queue list are only ever handed that raw id (self-highlight: a
   halo ring on the chart point, a highlighted row in the queue). The fully-resolved `Anomaly`
   object is resolved once, in `page.tsx`, and threaded into exactly one consumer — the Case
   detail inspector.
3. **Time-range toggle** (30/60/90 days) recomputes which slice of the 90-day series and which
   anomalies the chart draws.
4. **Queue sort/filter** — sort by most-recent vs. largest delta; filter by status
   (all/open/investigating/resolved).
5. (Bonus) **Advance status** in the inspector (open → investigating → resolved) mutates the one
   shared `anomalies` state array, so the hero stats and sidebar badge count update live.

## Typography / font discipline

No `--font-display-*` override — Pretendard (`--font-sans`) end to end, including the hero
figure; hierarchy comes from size/tracking only. Exactly three rendered weights across the whole
route: `font-normal` (400), `font-medium` (500), `font-semibold` (600) — verified by grepping the
compiled class list (28 `font-medium`, 18 `font-normal`, 14 `font-semibold`, nothing else). SVG
`<text>` weights are the explicitly-exempted illustration case.

## Completeness vs. commercial SaaS references

- Dark surfaces strictly zinc-950/zinc-900, hairline borders at `white/10`, single rose accent
  reserved for one meaning (anomaly deviation) — status badges (open/investigating/resolved) use
  icon + neutral zinc instead of a second hue, so rose never gets diluted into a generic brand
  color.
- Every rose "bad" indicator pairs the color with a shape or icon (triangle marker + signed
  compact-currency text in the chart; `ArrowUpRight`/`ArrowDownRight` + signed amount in the queue
  and inspector) — never color alone.
- No fixed `max-w` cap anywhere in the main content column — fully fluid, so the ultra-wide-cap
  math (≤40px gap at 1920px) is satisfied trivially by construction rather than a guessed number.
- The chart measures its own container width (`ResizeObserver`) and renders the SVG at that exact
  pixel size (`viewBox` = measured px, not a fixed 1000-ish unit box scaled via `width:100%`), so
  axis/annotation text stays a true, legible fixed pixel size at *every* viewport instead of
  shrinking into illegibility on narrow screens — a defect class the brief specifically flagged.
- Chart/queue composition restacks at `xl` and again fully at mobile (390px); queue column stays
  width-capped even stacked, so it keeps reading as a companion panel, not a second full-width
  slab.
- No images anywhere (avoids the avatar-clipping defect class entirely) — initials-in-a-circle
  avatars only, `aria-hidden` on the glyph since the adjacent name text already carries the
  identity.
- `dl`/`dt`/`dd` in the inspector is exactly one level deep, each icon lives inside its own `dt`.
- Focus style is a plain `focus-visible:outline-2 focus-visible:outline-offset-2
  focus-visible:outline-rose-400` everywhere (no `ring-2`/`ring-offset` combo, no `outline-none`
  anywhere in the route) so it's guaranteed to paint, not silently cancel.
- All anomaly dollar deltas reconcile with the hero figure: the hero sums `|delta|` for
  unresolved anomalies in the last 7 days directly from the same `Anomaly[]` records the chart and
  queue render, computed once in `computeStats`, not hand-typed.

## 브리프에 없던 것

- ① 90일 결제 시계열의 구체적 달러 스케일(일별 1.5만~2.9만 달러대) ② 요일 계절성 + 완만한 상승 추세가 있는 범위로 고정 ③ "현실적인 더미 데이터"라는 요구만 있고 정확한 규모는 없었음 — 중소형 리세일 마켓플레이스의 일일 판매자 정산 총액으로 그럴듯한 자릿수를 임의로 선택.
- ① 이상치 판정 임계값(얼마나 벗어나야 "anomaly"인가) ② $600 ③ 브리프는 "anomaly" 존재만 요구; 자연 노이즈 진폭(최대 ~$13)과 명확히 분리되는 여유있는 임계값을 임의로 설정.
- ① 차트 범례의 "overpaid/underpaid" 방향을 삼각형 방향으로 매핑하는 규칙 ② 과다지급=위쪽 삼각형, 과소지급=아래쪽 삼각형 ③ 브리프는 "shape marker, not color alone"만 명시; 상승/증가=위, 부족/하락=아래라는 통상적 차트 관례를 그대로 적용.
- ① 90일 창의 달력 앵커링(어느 날짜가 index 89인가) ② index 89 = 오늘(2026-12-31), index 0 = 10월 3일 ③ 브리프에 날짜 범위 지정 없음; 세션의 "오늘"에 맞춰 `new Date()` 없이 수기 달력 산술로 고정.
- ① 사이드바 네비게이션 6개 항목의 구체적 명칭/아이콘 ② Overview/Anomaly queue/Payout ledger/Seller accounts/Reconciliation rules/Reports ③ 브리프는 "neutral/expected chrome"만 요구; 재무 정산 콘솔에서 통상 기대되는 섹션 구성을 임의로 채움.
- ① 히어로의 "이번 주" 정의 ② 90일 창의 마지막 7일(인덱스 83–89), 그중 미해결(open/investigating) 건만 합산 ③ 브리프 예시("7 anomalous payouts this week")는 숫자 예시일 뿐 정확한 윈도우 정의가 없었음; 이미 해결된 과거 이상치를 "아직 flagged"로 세면 안 된다는 논리로 미해결 건만 집계하도록 직접 결정.
- ① 차트를 컨테이너 실측 너비에 맞춰 1:1 픽셀로 렌더링하는 방식(고정 1000px 가상 좌표계를 `width:100%`로 스케일하는 기존 레포 관례 대신) ② `ResizeObserver`로 측정한 실제 px를 `viewBox`/`width`/`height`에 그대로 사용 ③ 브리프에 명시된 요구는 아니지만, 고정 viewBox + 퍼센트 너비 조합은 좁은 뷰포트에서 SVG 텍스트가 함께 축소되어 읽기 어려워지는 결함을 유발함을 직접 계산으로 확인했고, 브리프의 "annotation 가독성·레이아웃 squeeze 금지" 원칙을 지키기 위해 더 안전한 방식으로 대체.
