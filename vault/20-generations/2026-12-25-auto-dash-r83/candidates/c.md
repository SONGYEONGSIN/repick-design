# Candidate C — Quantile (feature-drift monitor)

Dark/cyan ML-ops console where a 10-card grid of generative-SVG box plots is the dominant
surface — each card plots a production model feature's current min/Q1/median/Q3/max against a
faint baseline reference band, so drift reads as *position*, not color; clicking a card pins it
into a single rich detail panel below (trend line + quartile compare), while every other card
only ever shows a local, ephemeral hover/focus tooltip.

## Interactions (5/4+)

1. **Hover/keyboard-focus tooltip** — any grid card, pinned or not, shows a local ephemeral
   popup with its exact current/baseline numbers on `:hover`/`:focus`; unmounts on
   `mouseleave`/`blur`, touches no shared state (`FeatureBoxPlotCard.tsx`).
2. **Sortable + filterable table** — `FeatureTable.tsx`: sort by feature name or drift score
   (`aria-sort`, toggling asc/desc), filter by severity via chips; `table-fixed` + `<colgroup>`
   percentages, zero `overflow-x-auto`.
3. **View toggle (segmented control)** — inside the detail panel, "Trend" vs. "Compare" swaps
   between a median-over-time line chart and a stacked baseline-vs-current box-plot comparison,
   scoped entirely to that one panel (`DetailPanel.tsx`).
4. **Selection → single widget update** — pinning a card (click/Enter/Space) drives the one
   `DetailPanel` re-render; unpinning clears it back to an empty-state prompt.
5. **⌘K command palette** — fuzzy-filters all 10 features, Enter/click pins the chosen one and
   closes; also reachable via the topbar search button (`CommandPalette.tsx`).

## Selection fan-out

`pinnedId` lives in `DriftConsole` and fans out to exactly **one** heavy consumer,
`DetailPanel`, which receives the *resolved* `feature` object plus a distinct `onClear` callback
— not the same `pinnedId`/`onTogglePin` shape the grid uses. `BoxPlotGrid` instead receives
`pinnedId` + `onTogglePin(id)` because each card only needs to check "is this *my* id" to render
its own pinned ring/badge — that's self-reflection, not a second widget subscribing to the
selection. `FeatureTable` receives **no** selection prop at all; it stays a fully independent,
sortable/filterable surface, per the brief's explicit ask to keep the table out of the fan-out.
So: one id → one shaped-differently detail consumer, zero uniform `selectedId` threading across
2+ siblings.

Within the grid itself, hover/focus tooltips are strictly *local* `useState` per card — never
promoted to the pin state, so "glance at numbers" and "pin for detail" stay visibly distinct (a
cyan ring + "Pinned" chip for the latter vs. a dark ephemeral popup for the former).

## Chrome primitive varied

The notification bell and account menu (`Topbar.tsx`, `FocusPopoverMenu`) use **no
`useState` open-flag and no document-level "click outside" listener** — the shape this catalog's
other dropdowns converge on. Instead each is a `group relative` wrapper whose panel is shown
purely via `group-focus-within`; a `mousedown` on anything non-focusable already blurs the
current element in every evergreen browser, so the panel closes for free. Escape is handled by
blurring `document.activeElement` from a `keydown` on the wrapper. The workspace/deployment
switcher in the sidebar was deliberately left as the conventional `useState` + `aria-expanded`
dropdown, so only one primitive in the file carries the varied shape.

## 브리프에 없던 것

1. **결정해야 했던 것**: severity(Stable/Watch/Drifted)를 숫자 퍼센트(drift %)로 보여줄지,
   아니면 기준 밴드 대비 위치로 보여줄지 — 브리프는 "위치로 드리프트가 보여야 한다"고만 명시.
2. **결정한 것**: severity와 테이블의 "Drift score"를 모두 **같은 한 함수**(`driftScoreOf`)로
   파생시켰다 — median이 baseline Q1–Q3 박스 안이면 0(stable), 박스 밖이지만 baseline
   min–max 안이면 IQR 단위 부호 있는 값(watch), baseline min–max 바깥이면 더 큰 값(drift).
3. **이유**: 카드의 시각적 위치와 테이블의 숫자, severity 배지가 서로 다른 소스에서 나오면
   (예: % 드리프트 따로, 위치 판정 따로) 심사자가 "숫자와 배지가 안 맞는다"고 볼 위험이 컸다.
   하나의 순수 함수에서 파생시키면 그런 불일치가 구조적으로 불가능해지고, "aggregate 산술이
   항상 맞아야 한다"는 요구와도 자연히 맞아떨어진다.
