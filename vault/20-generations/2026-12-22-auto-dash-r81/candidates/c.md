# Candidate c — Northlight

A customer-success "account health review" that reads as one continuous report — summary header, an inline bullet-style health gauge, a recent-signals timeline, a sortable/filterable risk-factor list, and recommended actions, one block after another in a single scrolling column inside the standard sidebar+topbar shell — instead of the grid/split/table shell this catalog has already converged on twice.

## 도메인 충돌 체크
`grep -ril "customer.health|account.health|churn.risk|csm\b" app/src/app/dash-evolve app/src/app/dash` 결과 `r47/c`(Northbound — 계정 랭킹 + 상세 패널 + 태스크 테이블, split형)와 `r67/c`(Ledgerflow — 빌링/매출), `dash/d53`(지원 티켓 큐)가 나왔다. 셋 다 "계정 랭킹 테이블+상세 패널"이거나 "티켓 큐"이지, "단일 계정을 게이지+타임라인+리스크리스트가 녹아든 하나의 리포트로 스크롤해 읽는" 구조는 없어 매크로/메커니즘 모두 겹치지 않는다고 판단해 진행. 브랜드명 "Northlight"는 두 디렉터리 전체에 걸쳐 내 파일 외 매치 0건.

## 인터랙션 (5/5 + 보너스)
1. **게이지 크로스헤어 툴팁** — 컴포짓 게이지 아래 Usage/Support/Renewal 가중치 바 위에 보이지 않는 `<button>` 3개를 겹쳐 올리고 hover/focus 시 정확한 서브스코어+설명을 크로스헤어 스타일 툴팁으로 노출 (완전 독립 스코프, 계정 재계산과 무관).
2. **타임라인 인라인 스파크라인 크로스헤어 툴팁** — "Health & risk" 섹션에 내러티브로 녹인 12주 사용량 스파크라인, 주차별 실제 `<button>` 오버레이로 키보드 탐색 가능한 크로스헤어+툴팁 (완전 독립 스코프, SlaChart 패턴 계승하되 자체 네이밍).
3. **리스크 팩터 실제 정렬/필터** — 심각도 칩(전체/Critical/High/Medium/Low)과 정렬 세그먼트(심각도/ARR영향/최신순) 조합, `<table>` 없이 `<ul role="list">`.
4. **계정 전환** — 우측 Book-of-business 레일 클릭 또는 헤더의 "Switch account" 드롭다운, 또는 ⌘K 팔레트 — 셋 다 같은 state로 수렴, 게이지+스파크라인+타임라인+리스크리스트+헤더가 전면 재계산(최하위 서열이라고 명시된 배선이므로 ①②③ 독립 스코프 인터랙션을 추가로 다축화함).
5. **최근 시그널 디스클로저** — 각 신호 항목에 "Show/Hide analyst note" 토글(`aria-expanded`), 독립 스코프.
6. (보너스) **Risk-tier 필터** — 레일의 전체/Critical/Watch/Healthy 칩이 "어느 계정의 리포트가 보일 수 있는지"를 좁힘 (브리프의 "필터가 리포트 전환 범위를 좁힌다" 요건 직접 충족).
7. (보너스) **Recommended action "Mark planned" 토글** — 계정별 로컬 상태, 타이틀 취소선 처리.
8. (보너스) **⌘K 커맨드 팔레트** — 계정 검색+점수 미리보기로 바로 전환.

## 폰트 확인
- 본문: `font-sans` (Pretendard, `next/font` 미사용, globals.css의 전역 변수 그대로).
- 디스플레이: `var(--font-display-grotesk)` — 브랜드 로고, h1 계정명, h2 섹션 제목(3개), 게이지 중앙 숫자, 레일/리스트의 tabular 숫자에만 적용. `-wide`/`-mono`는 사용하지 않음.
- 웨이트 정확히 3종 렌더: 400(본문 단락, 기본), `font-medium`=500(레이블·배지·버튼·네비), `font-bold`=700(h1/h2/숫자/강조). `font-semibold`(600)은 전 파일에서 0건으로 직접 grep 확인.

## 완성도 포인트
- 진짜 라이트: 캔버스 `bg-white`, 레일만 `bg-zinc-50`, 카드 `border-zinc-200`+`shadow-sm`, 틴트 배경 없음(선택 상태는 `border-violet-700`+흰 배경, 배경색 틴트 없음) — 세리프·양피지·스탬프·베젤 전부 없음.
- 스크롤 리빌 없음 — `whileInView`/시차 없이 전부 즉시 노출. `motion-reduce` 게이팅은 애초에 진입 애니메이션을 두지 않아 해당 없음(절제 원칙 그대로 준수).
- 헤딩 순서 h1(계정명) → h2(4개 섹션: Health & risk / Recent signals / Risk factors / Recommended actions) → 섹션 내부는 h3 없이 평문, 스킵 없음.
- 포커스: 모든 실제 포커서블 요소(버튼·링크·입력·탭)는 `FOCUS_RING = focus-visible:outline-2 outline-offset-2 outline-violet-700` — ring/ring-offset 미사용, Playwright로 탭 이동 후 스크린샷 captured(사이드바 nav 항목, 스파크라인 포인트 버튼 모두 실제 outline 페인트 확인).
- SVG 포커스 함정 회피: 게이지/스파크라인 둘 다 SVG 자체에는 `tabIndex` 두지 않고, 그 위에 투명 `<button>`(진짜 DOM 엘리먼트)을 좌표만큼 오버레이해 포커스/hover를 받게 함 — "요소 자신+조상 3+자손"만 보는 게이트 제약을 구조적으로 비껴감.
- 숫자: 전부 `tabular-nums`, ARR/점수/트렌드 델타 전부 우측정렬 또는 고정폭. 11px uppercase tracking 레이블 전 섹션 공통.
- 데이터: `Math.random`/`Date.now`/`new Date()` 0건(grep 확인). ARR-at-risk 헤더 숫자는 그 계정의 risk factor `impactArr` 합으로 **계산**되어 itemized 합과 항상 일치(중복 하드코딩 없음). composite 점수도 usage/support/renewal 3개 서브스코어에서 계산.
- 아바타: `next/image`만 사용, 고정 `width/height`+`aspect-ratio`+`bg-zinc-100` placeholder 예약.
- 1280/1366/1440/1600/1920+390 전 구간 Playwright로 `scrollWidth === clientWidth` 직접 확인, 모바일 드로어/계정 전환/⌘K/필터 전부 스크린샷으로 개별 검증.

## 브리프에 없던 것

**① `Intl({ notation: "compact" })`가 실제로 일으킨 hydration mismatch를 발견 후 직접 재작성**
① 처음에는 `formatCurrencyCompact`를 `Intl.NumberFormat({ notation: "compact", maximumFractionDigits: 1 })`로 구현했는데, Playwright로 첫 렌더를 찍자마자 콘솔에 실제 React hydration mismatch(`$180K` 서버 vs `$180.0K` 클라이언트)가 떴다.
② 원인은 Node(서버 렌더)와 Chromium(클라이언트)의 ICU가 compact-notation의 유효숫자 반올림 규칙을 다르게 적용하는 것이었다 — 통화값 하나가 아니라 "compact notation을 쓰는 모든 호출부"가 잠재적으로 같은 문제를 가진다는 뜻이라, `Intl.NumberFormat`을 아예 걷어내고 `toFixed(1)` 기반의 수작업 K/M 포매터로 교체했다(서버·클라이언트가 똑같은 순수 산술만 하도록).
③ 교체 후 같은 Playwright 스크립트로 재확인했고 `pageerror` 배열이 빈 배열로 나오는 것까지 직접 봤다 — 리포트형 페이지는 ARR 숫자가 헤더·레일·리스크리스트 세 곳에 반복 노출되므로, 이 버그를 못 잡았으면 세 곳 모두에서 재현됐을 것이다.

**② SVG에 `tabIndex`를 주는 대신 투명 `<button>` 오버레이로 크로스헤어를 구현**
① 델타 노트가 "게이트는 SVG 자손 요소의 포커스 표시를 못 본다(요소 자신+조상 3+자손만 본다)"고 경고했는데, 게이지의 서브스코어 세그먼트와 스파크라인의 12개 주차 포인트 둘 다 원래 설계는 SVG `<circle>`/`<path>`에 직접 `tabIndex`를 주는 쪽이 더 "자연스러운" 구현이었다.
② 대신 SVG는 순수 장식(hover 대상 아님, `aria-hidden` 없이 `role="img"`로 전체를 설명)으로 두고, 그 위에 실제 HTML `<button>`을 좌표/퍼센트 너비로 정확히 겹쳐 올려 포커스·hover·`aria-label`을 전부 이 버튼이 받게 했다 — 저장소의 기존 `SlaChart.tsx`(dash/d53)가 이미 같은 해법을 쓰고 있어 패턴 자체는 검증된 것을 확인하고 내 네이밍/구조로 재구현했다(파일을 가져오지 않고 직접 작성).
③ Playwright로 `button.focus()` 후 스크린샷을 찍어 바이올렛 2px outline이 실제로 페인트되는 것과 크로스헤어/툴팁이 동시에 뜨는 것을 함께 확인 — 이 조합(진짜 DOM 포커스+SVG 비주얼 피드백)이 "SVG 포커스 함정"을 구조적으로 피하면서도 시각적 크로스헤어 경험은 그대로 유지하는 유일한 방법이었다.

**③ 1920px에서 리포트 컬럼을 `mx-auto`로 가운데 두지 않고 왼쪽에 붙임**
① 처음 레이아웃은 `mx-auto max-w-[820px]`로 리포트 컬럼을 메인 영역(사이드바-레일 사이) 안에서 다시 가운데 정렬했는데, 1920px 스크린샷을 찍어보니 사이드바 바로 옆에 ~280px, 레일 바로 앞에 또 ~280px — 똑같이 비는 공백이 좌우로 쪼개져 "의도를 알 수 없는 이중 여백"처럼 보였다(브리프가 경고한 "과하게 비는 것"에 해당한다고 판단).
② `mx-auto`를 제거하고 컬럼을 `max-w-[880px]`로 소폭 넓힌 채 왼쪽 고정 패딩(`px-14` lg)만 주는 것으로 바꾸자, 남는 공간이 전부 레일 쪽 한 덩어리 거터로 합쳐져 "다음에 레일이 있다"는 의도가 읽히는 모양이 됐다 — 같은 1920px에서 재스크린샷해 비교하고 확정했다.
③ 셸/그리드 자체는 1920px에서 여전히 뷰포트 끝까지 차 있고(오른쪽 끝은 레일의 `px-4`만큼만 비어 ≤40px 규칙을 만족), 리포트 본문의 각 `<p>`는 별도로 `max-w-[65ch]`를 가지고 있어 "컬럼 폭"과 "줄 길이 65–75자 규칙"을 서로 다른 제약으로 분리해 둘 다 동시에 만족시켰다.
