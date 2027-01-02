# DECISION — auto-dash-r87 (target: dash)

## §0 라운드 수 · 타깃
이 실행은 오늘 밤 스케줄 루틴의 **2번째 invocation**이다(1번째 = `auto-landing-r81`, landing, 승자 c "Coverage Radar", 이미 커밋+푸시 `abf8b217`). `round-budget.mjs --explain "2"` → **N=1**(미채움 0종, 근거 동일). 타깃은 미채움 큐가 비어 있어 dash/landing/native 균등 난수 — `dash` 당첨(이번 실행에서 이미 생성한 `landing` 은 난수 자체가 자연히 피함, 별도 배제 로직 불요). 오늘(2027-01-01, 금요일)은 native 고정 주기(월요일)가 아니다.

## §1 RETRIEVE
읽음: dash-brief-v3.md, page-brief-core.md·page-brief-repo.md(1라운드에서 이미 로드, 세션 내 재사용), reassign-queue.md(dash "대기 중" 0건 — 배정 없이 진행), dash-deltas-provisional.jsonl(tail, r80/r81 최근 delta), curation-criteria.md(1라운드에서 로드), ux-guidelines.catalog.md·motion.catalog.md(1라운드에서 로드, dash 열 재확인), charts.catalog.md, colors.catalog.md, auto-ledger.jsonl(dash 최근 5개: r82~r86), catalog-variety.mjs 실행(dash banList — 창 3 기준 공백, 참고용으로 theme/accent/face 분포만 사용).

중복 금지: r83~r86 candidates/*.md 한 줄 컨셉(Routehive/Quantile/Backstop/Benchlight/Baleworks/Provenance/Signalhouse/Compline/Driftwork/Floodmark) + dash-brief-v3 §레이아웃 아키타입 다양화 목록.

## §2 GENERATE
3후보에 서로 다른 매크로 아키타입 배정(직전 4라운드 — r83 지도형 reassign·r84 캘린더·r85 캘린더reassign+수직타임라인+2페인대화형·r86 3페인마켓+칸반보드+히어로단일시각화 — 와 겹치지 않도록):
- **a** — **마스터-디테일** (Keyline, 신규 셀러 KYC 검증 큐)
- **b** — **피드 중심** (Custody, 리스팅 신뢰·사기신호 실시간 트리아지 콘솔)
- **c** — **KPI 히어로+인라인 스탯**(4카드 가로줄도 단일시각화 히어로도 아닌 비대칭 변형) (Payrail, 셀러 정산/정산대사 콘솔)

다양성: a=light/violet/grotesk, b=dark/violet/mono, c=light/indigo/none(pretendard). a·b가 동일 계열(violet)을 독립적으로 골라 중복됐으나(c는 이를 예견해 의도적으로 indigo 선택, 자체 문서화) 금지축 규칙 위반은 아님(이 레포의 banList는 "동일 라운드 내 중복 금지"가 아니라 "최근 승자 창 내 과다 사용 회피"이고, 해당 축은 창 내 공백이었다) — judge 렌즈1이 이 중복을 관측으로 기록.

## §3 HARD GATE
해시(1차, 수정 전): `5298fc82e75da2218d6caaea51cd6e228248cfbf`

**1차 공통 실패 — 3후보 전원 동일 결함 클래스**: "열릴 때/의존값 변경 시 상태 리셋" 로직을 `useEffect` 안에서 `setState` 직접 호출로 구현 — `react-hooks/set-state-in-effect` 하드페일(a: CommandPalette.tsx 1건, b: page.tsx 1건, c: BatchInspector.tsx+CommandPalette.tsx 3건). 서로를 모른 채 독립적으로 수렴한 실수.

**a는 복합 실패**(위 lint + a11y 96: `color-contrast` 3건(선택된 행 `bg-violet-50` 틴트 위 `text-zinc-500` 4.4:1, 표면톤 조건부 하한 미달) + `label-content-name-mismatch` 5건(계정메뉴 이니셜 vs 풀네임, 리스크차트 막대 4개의 SVG숫자+라벨 vs aria-label)).

**1-fix 진단 로그(세부는 SCORES.md)**: a는 2단계 수정이 필요했다 — 1차 수정 시도에서 `useEffect` 리셋을 `useRef` 기반 렌더-중 비교로 바꿨으나 **이 레포 lint 설정이 React 기본보다 엄격해 `react-hooks/refs`(렌더 중 ref 읽기/쓰기 금지) 새 위반을 만들었다** — `auto-dash-r36/b`·`r67/b` 선례와 동일 함정. 기존 검증된 관용구(`app/src/app/dash/d37/CommandPalette.tsx`의 `useState` 미러링 패턴)로 교체해 해소. 차트 막대 4개의 `label-content-name-mismatch`는 1차 수정(aria-label에 count 접두)으로도 재실패 — axe-core 소스(`labelContentNameMismatchEvaluate`)를 직접 읽어 원인 확정: 가시 텍스트는 **구분자 없이 연결**되므로("4"+"Low risk"→"4low risk") aria-label에 공백을 넣어도 문자열 포함 검사가 실패한다. SVG와 라벨 사이에 명시적 `{" "}` 텍스트 노드를 추가해 가시 텍스트 자체에 공백이 생기게 해 해소(`auto-dash-r85` "Benchlight" 선례와 동형 기법). b·c는 `useState` 미러링 패턴으로 1차 시도에서 바로 해소.

해시(2차, 수정 후): `c297ab9e4d0a5d9b752d9f36282f53264ba93e99`

3후보 전원 재게이트 10/10 클린 → §4 진행.

## §4 JUDGE (블라인드 3렌즈, 후보당 4프레임: -1440·-1440-s70·-1440-s100·-390)
- **렌즈1(브리프/DNA 준수)**: 1위 **c** · 2위 a · 3위 b. 근소한 차이 — 3후보 전원 하드 위반 없음. c가 진짜 KPI-히어로+인라인스탯(동일 카드 안 비대칭 스케일) + 재무 산술을 reduce 기반으로 직접 검증 + 색+패턴 이중 인코딩으로 최상위. a는 차트가 색상 전혀 안 쓰고 아이콘+텍스트+상시 subtotal=total 재귀 라인까지 갖춰 "색만으로 전달 금지" 최상급이나 그 외 항목은 c와 대등. b는 상시(호버 아닌) 차트 뷰가 색상만으로 4단계 심각도를 구분(범례·호버 텍스트는 별도 존재, 하드 위반은 아님)해 근소하게 3위.
- **렌즈2(상용 완성도)**: 1위 **c** · 2위 b · 3위 a. c의 재무 산술을 금액 단위까지 전량 손으로 검산해 전부 일치 확인("HELD $1,087.16" 등), 심각도를 색+해치/도트 패턴 이중 인코딩. b는 가장 풍부한 인터랙션(윈도우 토글+핀+독립 큐)이나 다크+고밀도가 "매일 쓰는 일반 운영자용"보다 "전문가용 콘솔"에 가깝다는 평. a는 "Queue composition" 차트가 4개 티어 전부 동일 회색이라(다른 곳은 색 배지 정상 사용) 프로토타입처럼 보이는 유일한 감점 포인트.
- **렌즈3(구조 차별성)**: 1위 **b** · 2위 c · 3위 a. 선택-파급 축 서열(전면재계산 < 단일축 부분 < 다축 독립 스코프)에서 b가 4개 독립/공유축(윈도우 공유, 핀→인스펙터만, 큐 자체스코프, 차트호버 자체스코프)으로 최상위, c는 3표면 독립(히어로/차트/테이블, 단 selectedBatch는 모달 하나만 건드려 b보다 한 단계 단순), a는 단일축(rail→detail)으로 가장 단순 — **단 이는 결함이 아니라 master-detail 자체의 정의상 형태**. 교차 후보 수렴 없음(세 매크로 골격·도메인이 명확히 다름), 전원 독립적으로 ⌘K 팔레트를 만든 것은 결함이 아니라 3종 전원 공유 스캐폴드 관례.

**집계**: 1위 표 — c 2표(렌즈1·렌즈2) vs b 1표(렌즈3) → **2:1 다수결로 c 승자**. 완전 3파전 동률 아님 — tie-break 예외 미적용.

## §3-1 판정 후 수정
3렌즈 전원 승자 c에 대해 **하드 규칙 위반을 지적하지 않았다**(렌즈1: "no hard violations found in any candidate") — 정제 조치 불요.

## §5 LEARN
격리 delta 1건 append (`dash-deltas-provisional.jsonl`, round auto-dash-r87, variant a,b,c, level L1) — 이 레포의 lint 설정이 `react-hooks/refs`로 "렌더 중 ref 읽기/쓰기"를 금지하므로, "의존값 변경 시 상태 리셋" 패턴은 React 공식 문서가 권하는 `useRef` 비교가 아니라 **`useState` 미러링**(현재값+이전값 두 state)으로 구현해야 한다는 것을 이번에도(3번째) 독립 재현 — `auto-dash-r36/b`·`r67/b` 계보에 합류. 또한 `label-content-name-mismatch`의 "가시 텍스트 무구분자 연결"(axe `visibleVirtual`의 `join('')`) 메커니즘과 `{" "}` 해소 기법을 `auto-dash-r85` 계보에 재현으로 기록.

## §6 지식 정제 게이트
위 두 메커니즘 모두 **이미 2회 이상 독립 재현된 기존 L1/L2 계보의 연장**(재귀 사례)이라 새 원칙 승격 판단 불요 — 기존 delta에 재현 사례로만 추가. 충돌 쌍·메타기준 정당화 불가 사례 없음. questions-queue 신규 질문 없음.

## §7 원장·커밋
- `variety`(script 실측): `{theme:"light", accent:"indigo", face:"pretendard"}` — 수동 보정 불요(스크립트가 정확히 인식).
- no-winner 아님. 정본 2개·`/dash`·`/v1~v26`·native 정본 무변경. jsonl append-only 유지.
