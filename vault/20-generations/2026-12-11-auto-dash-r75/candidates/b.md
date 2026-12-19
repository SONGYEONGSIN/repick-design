Harbor — a dark, emerald-accented shared-inbox dashboard for support teams, built as a fixed-width ticket rail (sortable/filterable) driving a flex-1 detail pane, with a separately-pinned-ticket rollup card and a hover/keyboard crosshair sparkline as the two independently-scoped reactive surfaces beyond plain selection.

## 브리프에 없던 것

**① 구체적인 제품/도메인**
브리프는 "SaaS 대시보드 + master-detail"만 규정했고 어떤 업무 도메인인지는 정하지 않았다.
→ 고객 지원 티켓함(Harbor)으로 결정했다. Linear의 이슈 리스트, Superhuman의 이메일 리스트와 가장 구조적으로 가까운 실제 제품 카테고리가 지원 인박스이고, "리스트 선택 → 전체 디테일(대화 스레드) 로드"라는 동작이 억지스럽지 않게 자연스러웠다.
→ 이번 라운드의 다른 두 후보가 쓰지 않을 법한 도메인(인시던트/비용 트래커 계열이 이미 카탈로그에 흔함)을 고르려 했다.

**② emerald 셰이드와 그 대비 수치**
브리프는 "emerald, 구체적인 셰이드를 골라 자체적으로 대비를 검증하라"고만 했다.
→ 텍스트/아이콘용은 emerald-400(#34d399), 칠해진 버튼 배경(흰 텍스트)용은 emerald-700(#047857)으로 나눠 썼다.
→ zinc-950(#09090b) 위 emerald-400 텍스트 대비를 직접 계산하니 ≈10.35:1로 AA(4.5:1)를 크게 상회했다. 반면 흰 텍스트 위에 emerald-600을 칠한 버튼은 ≈3.77:1로 일반 텍스트 AA(4.5:1)에 못 미쳐(큰 텍스트 기준 3:1만 통과) — emerald-700(≈5.48:1)로 낮춰서 버튼 배경에 쓰고, hover도 더 어두운 emerald-800으로 내려 대비가 항상 올라가는 방향으로만 바뀌게 했다.

**③ 포커스 링 구현 방식**
브리프가 outline 계열의 "죽은 패턴" 3가지를 명시적으로 경고하며 box-shadow 대안을 제안했다.
→ `outline-none` + `focus-visible:shadow-[0_0_0_2px_#09090b,0_0_0_4px_#34d399]` 하나의 상수(`FOCUS_RING`)로 전체 라우트에 통일했다.
→ outline 유틸리티는 이 카탈로그에서 이미 두 번 "완전히 투명하게 칠해지는" 사고가 난 전력이 있어, box-shadow는 그런 상쇄 경로가 구조적으로 없다는 점 때문에 선택했다. 선택된 티켓 행의 좌측 강조 표시도 처음엔 인라인 `style={{boxShadow:...}}`로 넣었다가, 인라인 스타일이 `focus-visible:shadow-*` 클래스보다 항상 우선해 포커스 링을 가려버리는 걸 발견하고 `border-l-2`(색상만 토글, 너비는 항상 2px) 방식으로 바꿔 충돌을 원천적으로 없앴다.

**④ 선택(select) vs 고정(pin)의 blast-radius 분리 — 구체적으로 무엇을 narrower aggregate로 할지**
브리프는 "핀 전용의 더 좁은 롤업 카드를 만들라"는 방향만 제시했다.
→ 레일 밖, 레일 상단에 상시 노출되는 `PinnedSummaryCard`를 만들어 핀 개수 / 핀된 티켓의 평균 첫 응답 시간 / 핀된 티켓 중 SLA 위반 건수 / 핀된 티켓 중 최고 우선순위를 보여주도록 했다. 이 카드는 `selectedId`를 아예 읽지 않는다(행을 클릭해 디테일을 바꿔도 리렌더되지 않음).
→ 헤더의 "Queue stats"(전체 14건 기준 Open/Pending/Avg 응답/SLA 위반/CSAT)는 선택도 핀도 건드리지 않는 세 번째, 가장 넓은 집계로 남겨 — 선택 → 디테일 패널(가장 좁음) / 핀 → 롤업 카드(중간) / 전체 큐 통계(가장 넓음, 비반응)로 3단 분리를 명확히 했다.

**⑤ 차트의 "hover 전 상시 노출 값" 처리**
브리프가 "히어로 시각화는 hover 전에도 핵심 값이 텍스트로 보여야 한다"고 요구했다.
→ 스파크라인 위에 "latest value + 이전 터치 대비 추세 아이콘/수치"를 항상 렌더링하고, 크로스헤어(마우스 hover 또는 Tab+화살표키)는 그 위에 터치별 상세만 덧부이는 방식으로 분리했다. `role="img"` + 전체 수치를 담은 `aria-label`을 그대로 둬서, 상호작용을 전혀 안 해도 스크린리더 사용자가 6개 포인트 전부를 들을 수 있게 했다.

**⑥ 모바일(390px)에서 리스트/디테일 전환 메커니즘**
브리프는 "탭하면 디테일로 내려가고 돌아올 길이 있어야 한다"는 방향만 제시했다.
→ `mobileView: 'list' | 'detail'` state 하나로 lg 미만에서는 둘 중 하나만 `flex`, 나머지는 `hidden` 처리했다. 행 클릭 시 `selectedId` 변경과 동시에 `mobileView`를 `'detail'`로, 디테일 패널 안의 "Back to tickets"(lg:hidden) 버튼이 `'list'`로 되돌린다. `selectedId` 자체는 안 지워지므로 다시 디테일로 들어가면 마지막 티켓이 그대로 보인다.

**⑦ 폰트 굵기 3종의 배분**
브리프는 "정확히 3종"만 요구하고 어떤 역할에 어떤 굵기를 쓸지는 정하지 않았다.
→ 400(기본 본문/설명), 500(라벨·배지·내비·버튼), 600(카드 타이틀·h1·h2·숫자 강조)으로 고정하고, 텍스트를 담는 모든 요소에 셋 중 하나를 명시적으로 달아 "스타일 없는 기본 굵기"가 네 번째 값으로 섞여 들어오는 걸 막았다.

**⑧ 날짜/시간 데이터의 생성 방식**
브리프가 `new Date()`를 전면 금지했는데, "Dec 11 · 9:14 AM" 같은 라벨과 정렬을 위한 숫자가 동시에 필요했다.
→ 카탈로그의 기존 관례(r68/r70 등)를 따라 모든 티켓에 사람이 직접 쓴 라벨 문자열(`updatedLabel`, `slaLabel`)과 별도의 정수 정렬 키(`updatedSort`)를 쌍으로 저장했다. `Date` 객체나 타임스탬프 계산을 전혀 거치지 않으므로 서버/클라이언트 하이드레이션 불일치 위험도 없다.
