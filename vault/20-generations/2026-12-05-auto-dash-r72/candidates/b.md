# b — Byline

Byline is an editorial/content-operations console for a marketing team running a multi-channel publishing calendar. Composition: a minimal top bar (wordmark + workspace tag + a wired "Jump to today" shortcut) over a static KPI strip (4 tiles: Scheduled this week, In review, Overdue, Published MTD — all derived live from one shared item list, never stored separately), then the two-pane macro layout: a full December 2025 month-grid calendar as the dominant surface (desktop ~70% width, semantic `<table>` with `<caption>`/`scope`/`colgroup` percentage columns so it never scrolls horizontally) and a narrower "Draft pipeline" rail (~30% width) with three real kanban lanes — Idea, Writing, Review — plus an owner-workload tally and a scheduled/published footer count. Mobile swaps the calendar grid for a genuinely different stacked agenda list rather than squeezing 7 columns into 390px.

Interactions implemented (5, each documented in-code with its exact scope):
1. **Cross-surface drag** — drag a pipeline card onto a calendar day: schedules it (date set, stage → Scheduled), recomputes that week's per-channel publish-velocity line and the KPI strip.
2. **Calendar-internal drag** — drag a *scheduled* (not published — published posts are read-only, not draggable) day chip onto another day: reschedules it, recomputes the velocity line and the Overdue KPI if moved into the past.
3. **Board-internal drag** — drag a card between Idea/Writing/Review lanes: recomputes lane counts and the owner-workload tally. A keyboard-reachable "Advance" button on every card mirrors this same transition (and the Review→Scheduled step, via a deterministic `nextAvailableSlot` slot-finder — no clock, pure function of current items + the fixed calendar) for users who can't drag.
4. **Day click** — opens a scoped "Day lineup" panel at the bottom of the calendar; this is the only thing it touches (not the KPI strip, not the pipeline, not other day cells), and it always lists the full day regardless of the channel filter.
5. **Channel filter chips** — toggles which channel's day-chips stay full-color vs. muted (border/fill swap, never opacity) inside the calendar only; doesn't touch the pipeline, KPIs, or the day-lineup panel.

Typography: body/UI on Pretendard throughout; the single display variable `--font-display-wide` (Archivo Display) is used only on two large Latin headline elements — the "Byline" wordmark (`h1`) and the "December 2025" calendar heading — applied via scoped inline `style`, never as a class that could leak onto body/Korean/data text. Exactly three rendered font weights across the whole route: 400 (inherited default body/paragraph text), 500 (`font-medium` — buttons, chips, labels), 700 (`font-bold` — headings, KPI numbers, badges). Accent: Tailwind `lime-500/600/100` used sparingly and only for state (today marker, active filter, primary logo chip, overdue badge, focus ring) — never as general decoration; all lime-on-white borders used for state indicators were bumped from `lime-500` to `lime-600` after checking non-text contrast (`lime-500` on white ≈ 1.98:1, `lime-600` ≈ 3.09:1).

Completeness vs. real SaaS references: sortable-feeling but genuinely functional drag-and-drop across two independent surfaces with visible, reconciling recomputation (not cosmetic); a semantic, caption/scope-correct table that never scrolls at any tested width; a true mobile-specific calendar view instead of a shrunk desktop grid; every clickable-looking element wired (day cells, channel chips, Advance/New-draft/close/jump-to-today buttons) with real `focus-visible` outlines (plain `outline-*` utilities, deliberately avoiding the `ring`+`ring-offset` and `outline-none`-before-`focus-visible:outline` dead-focus traps); a single `h1` with clean heading order (h1 → h2 × n → h3 × 3, never skipping a level); no `<dl>` anywhere (sidestepped the icon-inside-`dt` trap entirely); no raw `<img>`/emoji/`Math.random`/`Date.now`/`new Date()` anywhere — "today" is the hardcoded string `2025-12-10` and every date comparison is plain ISO-string comparison.

## 브리프에 없던 것

- 무엇을 정해야 했나: 캘린더와 보드, 둘 중 어느 쪽이 "주 surface"이고 비율을 몇 대 몇으로 할지.
  무엇으로 정했나: 데스크톱에서 캘린더 7 / 보드 3 (lg:grid-cols-10, 7:3 분할), 모바일은 세로 스택.
  왜 그렇게 정했나: 브리프가 "calendar-as-primary-75%-width with the board as a narrower side rail, or vice versa"를 명시적으로 제안했고, 기존작 Crewline(dispatch calendar+board)과 레이아웃 비율·도메인에서 확실히 구분하기 위해 70/30을 선택.

- 무엇을 정해야 했나: "today"로 쓸 고정 기준 날짜와 달 전체 그리드.
  무엇으로 정했나: 2025-12-10(수)을 today로, 2025-12-01~2026-01-04(35칸, 5주)를 하드코딩된 문자열 배열로 생성.
  왜 그렇게 정했나: new Date()/Date.now() 금지 규칙 때문에 Date 객체 없이 요일·주차를 계산해야 했음. 2025-12-01이 실제로 월요일이라는 점(외부 지식으로 검증)을 이용해 앞쪽 패딩 칸 없이 깨끗한 35칸 그리드를 만들 수 있었고, "YYYY-MM-DD" 문자열은 사전순 비교가 날짜 비교와 동일하다는 점을 이용해 모든 과거/미래/주차 판정을 순수 문자열 연산으로 처리.

- 무엇을 정해야 했나: 채널 분류와 채널별 아이콘.
  무엇으로 정했나: Blog/Newsletter/Social/Video 4종, lucide-react의 Newspaper/Mail/Megaphone/Clapperboard 아이콘.
  왜 그렇게 정했나: lucide-react 최신 버전에 Linkedin/Twitter/Instagram 같은 브랜드 아이콘이 더 이상 없음(직접 d.ts 확인). 특정 실제 브랜드를 흉내내지 않는 제네릭 채널 분류가 "실제 조직을 흉내내지 않는다"는 원칙에도 더 안전하다고 판단.

- 무엇을 정해야 했나: 보드 레일에 Scheduled/Published까지 5개 레인을 다 보여줄지, 백로그 3단계만 보여줄지.
  무엇으로 정했나: 레인은 Idea/Writing/Review 3개만 실제 드래그 타겟으로 두고, Scheduled/Published는 레일 하단에 합산 숫자(footer 한 줄)로만 표기. 캘린더가 Scheduled/Published의 "진짜" 전시 공간.
  왜 그렇게 정했나: 좁은 30% 레일에 5개 레인을 다 넣으면 각 레인이 너무 눌리고, 같은 데이터(이미 캘린더에 날짜로 꽂힌 아이템)를 두 군데서 다른 모습으로 중복 렌더링하면 동기화 버그 위험과 "장식적 보조 패널" 느낌이 커질 수 있다고 판단. 3레인 + 합산 숫자 조합이 "보드도 진짜 1급 콘텐츠를 가진 보조 surface"라는 요구와 구현 안전성을 동시에 만족.

- 무엇을 정해야 했나: 드래그가 마우스 전용 상호작용이라 키보드 사용자를 위한 대체 경로가 필요한지, 있다면 어떤 형태로.
  무엇으로 정했나: 모든 백로그 카드에 보이는 "Advance" 버튼(아이콘+텍스트, 포커스 가능한 실제 `<button>`)을 달아 Idea→Writing→Review→Scheduled 전이를 키보드로도 수행 가능하게 함. 다만 "이미 스케줄된 포스트를 다른 날짜로 재배치"(캘린더 내부 드래그)의 키보드 대체 경로는 구현하지 않음.
  왜 그렇게 정했나: 하드룰에 명시된 a11y 감사 목록(heading-order/definition-list/target-size/skip-link/color-contrast/button-name/label-content-name-mismatch)에 "드래그의 키보드 대체"가 직접 포함되어 있지 않아, 시간 대비 가장 중요한 경로(백로그→스케줄 승격)만 확실히 키보드로 커버하고 나머지는 마우스/터치 전용 보강 기능으로 남기는 것이 더 안전한 범위 설정이라고 판단. (알려진 한계로 이 문서에 명시.)

- 무엇을 정해야 했나: 채널 필터가 활성화됐을 때 "흐려 보이는" 아이템을 어떤 방식으로 표현할지 (ancestor opacity 금지 규칙 때문에).
  무엇으로 정했나: 매칭되지 않는 아이템 칩만 배경/테두리/텍스트 색을 통째로 `zinc-50/zinc-100/zinc-500`로 교체(= opacity가 아니라 실제 색상 토큰 치환).
  왜 그렇게 정했나: 규칙이 ancestor opacity가 자손 텍스트의 유효 대비를 체감상 낮춰도 각 색 토큰은 "통과"로 측정되는 함정을 명시적으로 지적했기 때문에, 처음부터 opacity를 전혀 쓰지 않고 색상 스왑으로만 muted 상태를 표현.

- 무엇을 정해야 했나: `lime-500`/`lime-600` 중 어떤 농도를 테두리(보더) 상태표시에 쓸지.
  무엇으로 정했나: 흰 배경 위의 모든 상태 표시 보더(오늘 표시, 드래그오버 하이라이트, 포커스 아웃라인)는 `lime-600`으로, 배경 채움(오늘 배지, 로고 칩)은 `lime-500`으로 분리.
  왜 그렇게 정했나: `lime-500` 테두리의 흰 배경 대비를 직접 계산(WCAG 상대휘도 공식)해보니 ≈1.98:1로 비텍스트 UI 컴포넌트 권장 최소 3:1에도 못 미쳤고, `lime-600`은 ≈3.09:1로 통과. 채움 색은 그 위에 `zinc-900` 텍스트를 올리므로(≈8.96:1) `lime-500`을 그대로 유지해도 안전해 용도별로 분리.
