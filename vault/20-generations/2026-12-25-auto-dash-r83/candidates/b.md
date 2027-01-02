# Candidate b — Slipway

A dark, rose-accented infrastructure change-control console for a platform-engineering team: a six-lane kanban board (Proposed → Peer Review → Scheduled → Applying → Verified, plus a Reverted lane) is the single dominant surface, with each card carrying a blast-radius risk score, diff/commit stats, approvals, and author — backed by an always-visible stat strip (in-flight count, blocked count, avg time-to-verify with trend sparkline, risk mix bar) and a secondary sortable/filterable change log.

## Interactions (6/4+)

1. **Hover/keyboard tooltip** — focusing or hovering a board column header shows an ephemeral "N changes in this lane · median time in lane Xm" tooltip. Local, component-scoped `useState`, never lifted; disappears on blur/mouseleave/Escape.
2. **Real table sort/filter** — the Change log table's column headers (Risk, Diff, Updated) toggle `aria-sort` asc/desc, and a stage filter dropdown narrows rows; both recompute the rendered table in place.
3. **Environment segmented control** ("All / Production / Staging") drives a single shared axis across four surfaces at once — the board's visible cards, the stat strip's in-flight/blocked/risk-mix numbers, the time-to-verify sparkline, and the change-log table — a deliberate "selection driving a multi-widget update."
4. **⌘K command palette** — jump to a section, set the environment filter, or pin/unpin a specific change.
5. **Pin-to-inspect** — a pin button on every card opens/updates the one Change Inspector panel (see fan-out below), with tabs (Overview / Diff / Approvals) inside it.
6. **Move-to-stage popover** — a keyboard-operable "Move" menu on every card advances it to another lane without requiring native drag-and-drop (which is hard to make accessible in a kanban board).

## Selection fan-out

The board has two independent interaction scopes that deliberately do **not** share one `selectedId`-style state:

- **Scope ① — Pin (persistent, single-consumer).** Clicking the pin icon on a card sets `pinnedId` in the page component. The **only** consumer is `InspectorPanel`. The pinned card itself shows a visible "Pinned" chip (with a `Pin` icon) directly on the board card, so the persistence is legible on the board, not just inferable from the panel's content. Unpinning (via the panel's `PinOff` button or re-clicking the card's pin) clears it.
- **Scope ② — Column hover/focus (ephemeral, zero consumers outside itself).** Hovering or focusing a column header shows a lane-load tooltip. This state (`showTip`) lives entirely inside `BoardColumn` — it is never lifted to the page, never touches `pinnedId`, and is gone the instant the pointer leaves or focus moves. No component outside that one column header even knows it happened.

Concretely: pinning CH-4806 and then hovering the "Applying" column header will never make the Inspector show an Applying-lane card, and hovering a column never puts a "Pinned" chip on any card. The two are structurally incapable of cross-talk — one is a page-level `useState` read by exactly one component, the other is a leaf-local `useState` read by nothing else.

(The environment segmented control above is a third, separate kind of shared state — a genuine filter intentionally fanned out to several widgets — kept distinct from both selection scopes so it isn't confused with the "don't thread one selectedId everywhere" guidance.)

## Chrome-primitive deviation

The **workspace switcher** (sidebar, top of the nav) is deliberately not the catalog's usual `aria-haspopup="listbox"` floating overlay. It's built as an inline disclosure: the trigger toggles `aria-expanded` and the option list renders directly below it in normal document flow (pushing the nav links down), like an accordion rather than a layered popover — no `position: absolute`, no `role="listbox"`/`role="option"`, just a labelled set of plain buttons with `aria-current` on the active one. Still fully Tab-reachable and dismissible with Escape. All other chrome primitives (notification/account popovers, the `Popover`/`PopoverItem` pair, the segmented control) use the standard shape.

## 브리프에 없던 것

1. **결정해야 했던 것**: 브리프 예시(release/deploy pipeline, Queued→Building→Staged→Shipped)를 그대로 쓰면 같은 라운드 캐talog에 이미 존재하는 r54 "Gantry"(ML 모델 배포 승인 보드: Requested→Review→Approved→Canary→Live, 리스크 레벨, 체크리스트, p99 레이턴시, watch 버튼)와 거의 동일한 뼈대가 될 위험이 있었다. 또한 6-lane 보드를 2xl에서 몇 칼럼으로 펼칠지, 그리고 inspector 패널과 나란히 둘 때 1600px처럼 애매한 폭에서 칼럼이 너무 좁아져 뱃지 텍스트가 겹치는 문제를 어떻게 막을지도 브리프에 없는 결정이었다.
2. **어떻게 결정했는가**: 도메인을 ML 모델 배포가 아니라 "인프라 변경 관리(change control)"로 바꾸고, 리스크 레벨 라벨 대신 수치형 "blast-radius" 점수, 체크리스트 대신 diff add/remove·commit count, latency p99 대신 approvals/파일 목록을 쓰는 식으로 데이터 모양을 분리했다. 보드 칼럼은 `sm:2 → lg:3 → 2xl:4`로 설정해 1280/1366/1440(= lg 구간, inspector 패널과 분리되어 보드가 전체 폭을 차지)과 1600/1920(= 2xl 구간, inspector 패널과 나란히 서지만 칼럼 수를 4로 줄여 여유 폭 확보) 모든 필수 측정 폭에서 칼럼당 최소 200px 이상을 확보하도록 픽셀 단위로 역산했다. 리스크 뱃지 라벨도 "Low risk (22)"에서 "Low (22)"로 줄여 가장 좁은 칼럼에서도 겹침이 없도록 했다.
3. **왜 그렇게 결정했는가**: 카탈로그 중복(동일 뼈대 재탕)과 실제 렌더링 오버플로우는 둘 다 게이트에서 치명적인 감점 요인이기 때문에, 도메인 재구성과 픽셀 단위의 폭 계산을 생략할 수 없었다. 리스크 뱃지를 짧게 줄인 것도 같은 이유 — 카드가 flex-wrap 안에 있어도 뱃지 "한 덩어리" 자체가 칼럼 폭보다 넓으면 wrap으로 해결되지 않고 겹침이 발생하므로, 가장 보수적인 방향(좁은 라벨)을 선택했다.
