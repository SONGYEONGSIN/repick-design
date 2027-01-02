## Candidate b — Hooksmith endpoint builder

**Concept.** Hooksmith is a webhook-delivery platform for a fictional ledger product ("Northfield Ledger"); the page is its in-product "New webhook endpoint" console, built as a genuine 8-step wizard (Trigger events → Destination → Authentication → Payload shape → Retry policy → Delivery filters → Review & test → Activate). The dominant surface is a 12-col triad — a vertical step rail (col-span-3), the active step's real form content (col-span-6, Card + fields + Back/Next), and a persistent live-preview pane (col-span-3: a tabbed SVG flow diagram / sample-JSON payload, a validation checklist for all 8 steps, and a workspace delivery-latency benchmark chart) — sitting inside a standard app shell (sidebar with workspace switcher + nav + user menu, topbar with ⌘K search, primary action, notifications, avatar). A "Recent endpoints" sortable/filterable table sits full-width below. Interactions implemented: ① step-rail forward/back navigation with real per-step validation (`validateStep`) gating which steps are reachable, computed fresh from state every render so re-editing an earlier step can re-lock later ones; ② a keyboard-accessible delivery-latency bar chart (arrow-key roving tabindex) whose active bar drives a persistent (non-hover-only) text readout; ③ real table sort (`aria-sort`, 4 sortable columns) + status segmented-control filter; ④ a Flow-diagram/Sample-payload tab toggle inside the preview pane; ⑤ selection→multi-widget sync — picking trigger events, a filter condition, a payload template or a destination simultaneously re-renders the SVG flow-diagram node text, the live JSON sample, and the validation checklist from one shared `WizardState`; ⑥ a bonus ⌘K command palette (arrow-key nav, Enter to run, jumps to any unlocked step or lists endpoints). Typography: Pretendard body throughout; `--font-display-mono` used exactly once, on the page's single `<h1>`; exactly three rendered weights (400 default, 500 `font-medium` on all labels/buttons/nav, 600 `font-semibold` only on the h1). Dark zinc-950/900 surfaces, white/10 borders, rose-600 as the sole accent (semantic emerald/amber/rose reused for success/warning/error, matching the convention already established elsewhere in this catalog). Completeness points aimed at Asana/n8n-level production feel: real local component system (Card, SegmentedControl, Tabs, Select, Checkbox, Progress, StatusBadge, SortIcon, dropdown menus with outside-click + Escape handling), deterministic dummy data with `Intl.NumberFormat` for currency/percent, sums/labels that reconcile (event counts, success-rate formatting, retry-window arithmetic), and an audited focus-visible/contrast pass across every wizard step, not just step 1.

## 브리프에 없던 것

1. **무엇을 정해야 했나**: 위저드의 구체적 도메인(결제 라우팅 vs 데이터 동기화 vs 웹훅 등 브리프가 예시로만 제시).
   **무엇으로 정했나**: 아웃바운드 웹훅 엔드포인트 설정(Hooksmith)으로 확정.
   **왜**: 이벤트 선택 → 목적지 → 인증 → 페이로드 → 재시도 → 필터 → 테스트 → 활성화의 8단계가 각 단계마다 "진짜" 검증 가능한 필드를 자연스럽게 가지면서도, 플로우 다이어그램 + 샘플 JSON이라는 시각적으로 명확한 라이브 프리뷰를 만들기 좋은 도메인이라 판단.

2. **무엇을 정해야 했나**: 스텝 잠금/해제 규칙 — "forward 네비게이션은 검증을 통과해야 진행 가능"을 구체적으로 어떻게 구현할지(브리프는 "real per-step validation gating"이라고만 명시).
   **무엇으로 정했나**: `unlockedUpTo`를 매 렌더마다 1단계부터 순서대로 재계산(앞 단계가 전부 valid해야 다음 단계 도달 가능)하고, 이전에 통과한 단계를 되돌아가 깨뜨리면 레일에서 즉시 "error" 상태로 표시되도록 함. Next 버튼은 `disabled`로 막지 않고 항상 클릭 가능하게 하여, 클릭 시 해당 스텝을 touched 처리하고 인라인 에러를 드러내는 방식 채택.
   **왜**: `disabled` 버튼은 네이티브 포커스 대상에서 제외되어 키보드 사용자가 "왜 못 넘어가는지" 알 방법이 없어지므로, 항상 포커스 가능한 버튼 + 인라인 에러 노출 쪽이 완전한 키보드 접근성과 더 잘 맞는다고 판단.

3. **무엇을 정해야 했나**: 모바일에서 "step rail collapses to a horizontal progress bar"를 정확히 어떻게 구현할지 — 처음에는 레일 전체를 `overflow-x-auto`로 가로 스크롤시켰으나, 이는 브리프의 "두 개의 독립적으로 스크롤되는 overflow-x-auto 컨테이너를 같은 페이지에 두지 말 것" 규칙과 충돌(하단의 엔드포인트 테이블이 이미 그 역할을 가짐).
   **무엇으로 정했나**: 모바일에서는 스크롤 없이 8개의 작은 원형 점(아이콘만, `flex-1`로 균등 분배)으로 축약하고, 그 위에 이미 있는 `Progress` 바 + "Step n of 8" 텍스트를 "수평 진행 바"로 간주.
   **왜**: 뷰포트 390px에서 8개 스텝 레이블을 가로 스크롤 없이 모두 노출할 폭이 없고, 가로 스크롤 컨테이너를 두 개 두는 것은 하드 게이트가 명시적으로 금지한 패턴이라 더 안전한 비-스크롤 대안을 택함.

4. **무엇을 정해야 했나**: "selection → multi-widget sync" 인터랙션을 구체적으로 무엇과 무엇 사이에 구현할지.
   **무엇으로 정했나**: 하나의 `WizardState`에서 파생된 순수 함수(`eventsSummary`/`filterSummary`/`transformSummary`/`destinationSummary`/`buildSamplePayload`)를 라이브 프리뷰의 SVG 플로우 다이어그램 노드 텍스트, 샘플 JSON 페이로드, 검증 체크리스트 세 곳에 동시에 공급.
   **왜**: 브리프가 "HOW가 중요하다"고 강조했으므로, 단순히 한 값이 한 곳에 반영되는 것이 아니라 동일 입력이 시각적으로 다른 세 위젯(다이어그램/코드/체크리스트)에 동시에, 서로 다른 표현으로 반영되는 것을 보여주고자 함.

5. **무엇을 정해야 했나**: "accent는 rose 하나만" 규칙과 상태 의미색(성공/경고/실패) 사용이 충돌하는 부분을 어떻게 풀지(브리프는 명시하지 않음).
   **무엇으로 정했나**: 이 카탈로그의 기존 레퍼런스(r70, r81)와 동일하게, rose는 브랜드/CTA/포커스링 전용으로 유지하고 emerald(성공)·amber(경고)는 별도의 의미색으로 허용, error는 rose 계열을 재사용(브랜드 accent와 "에러=빨강"의 의미가 자연스럽게 겹치므로).
   **왜**: 완전히 단색만 쓰면 상태 배지의 의미 전달이 "색만으로" 이루어지게 되어 오히려 접근성 규칙(색만으로 의미 전달 금지)과 충돌할 위험이 있고, 이미 이 레포에 정착된 관례를 따르는 것이 일관성 있다고 판단.

6. **무엇을 정해야 했나**: 폰트 두께 예산을 정확히 몇 단계로, 어디에 배정할지(브리프는 "정확히 3단계"만 요구).
   **무엇으로 정했나**: 400(기본 본문/인풋), 500(`font-medium`, 거의 모든 라벨·버튼·네비·배지), 600(`font-semibold`, 페이지의 유일한 h1에만) 세 단계로 고정하고 사이드바 워드마크에는 디스플레이 폰트/굵은 글씨를 쓰지 않음.
   **왜**: 브리프의 델타 지침이 "display face는 오직 진짜 headline급 요소에만"이라고 강조했으므로, 반복적으로 렌더되는 작은 브랜드 텍스트(사이드바 로고)에 모노스페이스 디스플레이 폰트를 쓰는 것은 규칙 위반으로 판단해 제외함.
