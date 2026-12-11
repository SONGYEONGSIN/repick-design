# c — Baseload

Baseload is a reserved-capacity trading desk for cloud compute commitments (GPU/CPU/memory pools bought under 6–12 month terms). Composition: a sticky white top bar (brand + at-risk count + a mobile pane switcher) over a fixed 3-pane shell at `lg+` — a 272px pool rail, a dominant flex-1 utilization chart, and a 336px detail pane (pinned-pool inspector + desk-wide activity feed) — collapsing to a single visible pane with a segmented tab switcher below `lg` (all three panes stay mounted; only `display` toggles, so there's no hydration branch). Interactions implemented: (1) rail sort (Name/Utilization/Spend, click-to-toggle direction) entirely local to the rail; (2) rail status filter (All/Active/At risk/Idle), also local; (3) chart period toggle (7D/30D/90D), local to the chart, recomputing its own peak/avg/overage-day stats; (4) chart crosshair via mouse-move ratio mapping and arrow-key stepping (role="slider", one shared in-SVG crosshair + one shared below-chart aria-live readout, no per-point tooltip elements); (5) an explicit pin action per rail row, distinct from the row's select action, that is the only thing that changes the inspector's pool; (6) activity-feed event-type filter (All/Transfers/Renewals/Incidents), local to the feed; (7) a "View in chart" button in the inspector that deliberately syncs selection on request (not automatically). Typography: Pretendard only, hierarchy built from size/weight/color/tracking with exactly three rendered weights (500 medium for body/labels, 600 semibold for headings/emphasis/toggles, 700 bold only for the chart's hero percentage and the H1) — no display-font variable is referenced anywhere. Completeness vs. real SaaS references: always-visible current-utilization headline (never hover-gated), committed-vs-used $ and units shown statically beside it, reconciled totals (rail footer's total committed spend is a `reduce` over the same pool array every row reads from, not a separate hardcoded figure), AA-verified sky-700/emerald-700/rose-700 text pairings on white and near-white surfaces, keyboard-reachable crosshair, no dead controls (every clickable-looking element has a real handler; the "commitment baseline" chip is deliberately non-interactive and unstyled as a control).

Independence: the **chart** and the **detail pane** both carry state/content that does not mirror the rail's current selection. The chart's `period` and `hoverIndex` are local `useState` set only by the chart's own period toggle, mouse-move and arrow keys (see the INDEPENDENCE NOTE comment in `UtilizationChart.tsx`) — picking a new rail row never resets or reads them. The detail pane's pinned-pool inspector reads `pinnedId`, which only changes via an explicit pin-icon click in the rail (a control separate from the row's select action) and starts on a *different* pool than the initial chart selection on load specifically to avoid reading as a 1:1 mirror (see `Inspector.tsx`); its activity feed additionally ignores both `selectedId` and `pinnedId` entirely, filtering a desk-wide event list by its own `filter` state (see `ActivityFeed.tsx`). Only the rail's sort/filter state is "rail-only" by definition; the chart and the feed/inspector pair are the two panes carrying the required independent axes.

## 브리프에 없던 것

- 무엇을 정해야 했나: 구체적인 제품 도메인 (3-pane market/terminal 버킷 안에서 자유 선택)
  무엇으로 정했나: 클라우드 예약 용량(GPU/CPU/메모리 커밋먼트) 트레이딩 데스크, 브랜드명 "Baseload"
  왜 그렇게 정했나: 브리프가 예시로 든 "cloud reserved-capacity / committed-spend trading desk"를 그대로 채택. 기존 카탈로그의 Portlane(화물)·Floorline(보상)·Fathom 계열(트레저리 캔들스틱, r20/b 선례) 과 도메인이 겹치지 않아 구조적 차별화에 유리했음.

- 무엇을 정해야 했나: rail/chart/detail 세 pane의 독립 축을 구체적으로 어떻게 분리할지
  무엇으로 정했나: rail은 sort+status filter(로컬), chart는 period toggle+crosshair hover(로컬), detail은 "pin" 이라는 별도 액션으로만 바뀌는 inspector + 자체 event-type filter를 가진 desk-wide activity feed
  왜 그렇게 정했나: 브리프가 명시한 "최소 2개 pane은 rail 선택을 그대로 미러링하지 않아야 한다"는 구조적 기준을 명확히 충족시키기 위해, select와 pin을 완전히 분리된 콜백으로 설계. 초기 selectedId와 pinnedId를 다른 풀로 설정해 로드 즉시 독립성이 시각적으로 드러나게 함.

- 무엇을 정해야 했나: 라이트 테마에서 상태(활성/위험/유휴) 색상을 브랜드 accent(sky)와 어떻게 분리할지
  무엇으로 정했나: sky는 브랜드/인터랙션 전용(선택, 포커스, 차트 라인, 버튼), 상태는 emerald-700/rose-700/zinc-500의 별도 세맨틱 페어로 분리
  왜 그렇게 정했나: "ONE accent color used sparingly" 규칙은 브랜드 accent를 가리키는 것으로 해석했고, 실제 참조 제품(Mercury/Coinbase)과 이 레포의 기존 선례(r20/b Fathom의 emerald/rose up-down)가 모두 상태색을 별도 축으로 두는 관행을 따름.

- 무엇을 정해야 했나: 크로스헤어/차트 인터랙션의 ARIA 역할
  무엇으로 정했나: `role="slider"` + `aria-valuemin/max/now/text`로 구현 (role="group"+tabIndex 조합은 eslint jsx-a11y의 no-noninteractive-tabindex에 걸리는 비대화형 역할이라 제외)
  왜 그렇게 정했나: 하루-스텝 탐색이라는 동작이 슬라이더의 의미 모델과 가장 가까웠고, "interactive ARIA role" 허용 목록에 포함되어 ESLint의 정적 분석도 통과함.

- 무엇을 정해야 했나: 세 칼럼의 높이를 맞출지, 각자 자연 높이로 둘지
  무엇으로 정했나: `items-stretch`(기본값)로 세 칼럼을 동일 높이로 맞추고, 내부 스크롤 리스트는 `flex-1 min-h-0 overflow-y-auto`로 가변 처리 (고정 `max-h` px 값은 제거)
  왜 그렇게 정했나: 고정 max-h를 쓰면 스트레치된 칼럼 안에서 리스트와 footer 사이에 빈 공백이 생기는 시각적 결함이 생김을 검토 중 발견; flex-1 기반으로 바꾸면 Mercury/Coinbase류 터미널처럼 패널이 가득 차는 느낌을 얻으면서도 뷰포트 높이 계산(vh 트릭) 없이 안전하게 구현 가능.

- 무엇을 정해야 했나: 모바일(390px)에서 3-pane을 어떻게 대체할지
  무엇으로 정했나: `lg`(1024px) 기준으로 3단 flex-row ↔ 단일 pane + segmented tab switcher(Pools/Chart/Activity) 전환, 세 pane 모두 항상 DOM에 마운트하고 `hidden`/`block`만 토글
  왜 그렇게 정했나: 조건부 마운트/언마운트는 하이드레이션 불일치 위험이 있고, 항상 마운트해두면 요구된 "실제 뷰포트 390px 겹침 0" 조건도 class 토글만으로 간단히 만족시킬 수 있음.
