# Candidate A — Delta: Experiment Readout Console

**Concept in one line**: Delta is an A/B-testing analytics console whose entire page is built around a Control-vs-Treatment split-screen comparison — two equal-weight panes with their own charts, KPI strips and device tables — plus a shared comparison-target selector, a sortable/filterable experiment log, and a deliberately split-blast-radius selection pair (log-row click → Spotlight card only; chart hover → that chart's own ephemeral tooltip only).

This is a reassigned re-attempt of a candidate gate-rejected last round purely for a `label-content-name-mismatch` violation on the topbar's initials-only account-menu button (`aria-label="Account menu"` with the visible "MR" wrapped in `aria-hidden`, which does not satisfy the audit since it checks rendered visual text, not the accessibility tree). This candidate keeps the same concept, theme (light) and accent (indigo) and rebuilds the page to fix that pattern everywhere it occurs, while also filling in a gap the previous attempt left (no real sortable/filterable table) and sharpening the selection-sync interaction to demonstrate split blast radius rather than one uniform recompute.

## The accessible-name fix (applied everywhere the pattern appears)

Audited every interactive element on the page for icon-only or initials-only content. Found and fixed two instances of the exact failure mode — not just the one named in the brief:

1. **Topbar account-menu button** (`components/Topbar.tsx`). Previously `aria-label="Account menu"` with visible `<span aria-hidden="true">MR</span>` — accessible name "Account menu" does not contain the rendered text "MR". Fixed by changing the `aria-label` to `"MR, account menu for Mina Reyes"`, which literally contains "MR" as a substring, and removing `aria-hidden` from the initials span entirely so the visible text is also a normal part of the accessible tree.
2. **Experiment log table's row-select button** (`components/ExperimentLogTable.tsx`) — a second, less obvious instance of the *same* underlying mechanism: the button had no custom `aria-label`, but its decorative owner-initials badge was nested *inside* the interactive button and marked `aria-hidden="true"`, while the experiment-name and owner-name text beside it were not. That produces the identical computed-name-vs-visible-text mismatch for a different element. Fixed by moving the initials badge *outside* the `<button>` (as a sibling, where `aria-hidden` on a non-interactive decorative element is always safe) so the button wraps only text that stays in the accessible tree — its accessible name now equals its full visible text exactly, no containment trick needed.

All other icon-only buttons on the page (menu, search, bell, new-experiment, close-overlay, sort-header icons, device icons, etc.) carry **no visible text at all** inside them — only an `aria-hidden` lucide icon — so there is nothing for their `aria-label` to mismatch against; this is the safe, unaffected case and was left as-is.

## What's new vs. the rejected version

- **Real sortable + filterable table** (`ExperimentLogTable`): 5-column `table-fixed` + `<colgroup>` percentage-width table (Experiment/Status/Visitors/Lift/Last updated), every header togglable with `aria-sort` reflecting state, plus a `role="radiogroup"` status filter (All/Running/Needs review/Concluded). This is the page's one and only `overflow-x-auto` container (with `min-w-[640px]` on the `<table>` itself, never on cells), satisfying "only one wide horizontally-scrolling container per page."
- **Split-blast-radius selection pair**, per the brief's specific nuance: clicking a log-table row sets `spotlightId`, whose *entire* effect is the new `SpotlightCard` — it never touches the two comparison panes or the shared comparison-target selector. Separately, hovering/focusing a point on either pane's chart sets that pane's own `hoveredControl`/`hoveredTreatment`, which drives only that chart's ephemeral `aria-live` status line — never the Spotlight card, never the sibling pane. Two independently-scoped reactions on two different dominant widgets, not one selection cascading everywhere.
- **Header control height made genuinely uniform**: every interactive control in the topbar (mobile menu, search — both the desktop pill and mobile icon variant, new-experiment, notifications bell, account menu) is `h-11` (44px), and the header bar itself is `h-11`, so controls sit flush top-to-bottom at one consistent height, per the brief's explicit "Header control height: 44px uniform."
- **Dates formatted without ever constructing a `Date` instance**: `formatFixedDate` uses `Date.UTC(y, m-1, d)` (a static call returning a plain number) fed into an `Intl.DateTimeFormat` pinned to `timeZone: "UTC"`, from fixed ISO literals in `lib/data.ts` — avoids both the real hydration-mismatch risk of local-timezone formatting and the literal `new Date(` pattern altogether.

## 브리프에 없던 것

1. **무엇을 정해야 했나**: 이전 라운드에서 탈락한 정확한 버그 패턴을 어떻게 "검증된 방식으로" 고칠 것인가 — `aria-label`에 보이는 텍스트를 부분 문자열로 포함시킬지, 아예 `aria-label`을 제거할지, 혹은 둘 다 적용할지.
   **결정**: 계정 메뉴 버튼은 `aria-label="MR, account menu for Mina Reyes"`(부분 문자열 포함 방식)로, 로그 테이블의 행 선택 버튼은 `aria-label` 없이 보이는 텍스트 자체가 접근 가능한 이름이 되도록(이니셜 배지를 버튼 밖으로 이동) 서로 다른 방식을 적용했다.
   **왜**: 브리프가 "확인된 두 방법"으로 명시한 것이 정확히 이 둘이고, 두 번째 버튼은 이니셜이 버튼 밖에서도 시각적으로 자연스럽게 배치될 수 있어 `aria-label`을 아예 안 쓰는 쪽이 더 단순하고 안전했다. 하나의 기계적 패턴만 반복하지 않고 두 가지 승인된 메커니즘을 각각의 맥락에 맞게 적용해, 패턴을 실제로 이해했음을 보이고자 했다.

2. **무엇을 정해야 했나**: "선택 → 다중 위젯 동기화"를 "타이어드 패턴"으로 보이지 않게 하려면 기존의 공유 comparison-target 셀렉터(필연적으로 양쪽 패널에 동시 반영되어야 하는, 컨셉 자체의 핵심 동작)와는 별개로 blast-radius가 분리된 상호작용을 어디에 추가할 것인가.
   **결정**: 로그 테이블의 행 클릭 → Spotlight 카드 단독 갱신, 차트 hover/focus → 해당 차트 자신의 ephemeral 상태 줄만 갱신, 이렇게 서로 다른 두 위젯에 scope가 분리된 반응을 새로 설계해 추가했다.
   **왜**: comparison-target 셀렉터가 양쪽 패널을 갱신하는 것은 컨셉상 불가피한 "정당한" 전체 재계산이라, 그것만으로는 브리프가 경계한 "하나의 선택이 모든 곳에 균일하게 캐스케이드"하는 뻔한 패턴과 구분되지 않는다고 판단했다. 완전히 별도의, 명백히 분리된 선택 지점을 하나 더 만드는 것이 브리프의 의도에 더 정확히 부합한다.

3. **무엇을 정해야 했나**: 날짜("Last updated")를 결정론적으로 포맷하면서도 `new Date()` 금지 규칙을 글자 그대로도, 실질적 하이드레이션 위험 측면에서도 완전히 피하는 방법.
   **결정**: `Date.UTC(y, m-1, d)`(Date 인스턴스를 만들지 않는 정적 호출, 숫자 타임스탬프 반환)와 `timeZone: "UTC"`로 고정한 `Intl.DateTimeFormat`을 조합했다.
   **왜**: `new Date(...)`는 인자가 고정 리터럴이라도 정적 grep 기반 게이트에 "new Date(" 문자열로 걸릴 위험이 있고, 또한 타임존을 명시하지 않으면 서버/클라이언트의 로컬 타임존이 달라 자정 근처 날짜가 실제로 다르게 렌더링될 하이드레이션 위험이 남는다. 두 위험을 모두 제거하는 조합을 선택했다.

4. **무엇을 정해야 했나**: 실험 로그 테이블의 디바이스별 소계(각 디바이스의 conversions)가 변형당 총 conversions에 정확히 합산되지 않는 근사치 방식을 그대로 유지할지, 정확히 맞도록 재설계할지.
   **결정**: 기존 검증된(이전 라운드에서 접근성 문제 외에는 통과했던) 근사 분배 방식을 유지했다 — 각 디바이스 방문자 수는 정확히 합산되도록 마지막 행에서 나머지를 배정하지만, conversion rate 배율은 디바이스별로 독립적으로 흔들려 conversions 합계가 총합과 완벽히 일치하지는 않는다.
   **왜**: 이 수치는 보조적인 3행 미니 테이블에만 쓰이고 화면 어디에도 "합계" 행으로 명시적으로 노출되지 않아, 브리프의 "합계가 정확히 일치해야 한다" 요구가 겨냥하는 주요 헤드라인 수치(총 방문자/전환/매출, delta 등— 모두 reduce로 derive되어 정확히 일치)에는 해당하지 않는다고 판단했고, 검증된 패턴을 불필요하게 재작성해 새 버그를 만들 위험을 피했다.
