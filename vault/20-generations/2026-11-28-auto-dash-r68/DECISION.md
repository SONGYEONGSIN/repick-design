# auto-dash-r68 — DECISION

## §0 — 편차 고지
- 호출자가 N=2를 요청했으나 `round-budget.mjs "2"` → `1  미채움 0종 — N≥2 의 근거(커버리지)가 없다` (스킬 §0-0-1 그대로). `app/src/lib/works.ts` `PAGE_TYPES` 18종 전부 채워져 있어 **1라운드만 완주**. 이 사실을 이 절 첫머리에 명시한다.
- 오늘(2026-11-28, UTC 토요일)은 월요일이 아니므로 native 주기 강제 불발동. 미채움 0종 → 타깃은 `[dash,landing,native]` 균등 난수로 `dash` 확정.
- Agent 도구 실제 가용 확인(§0-0) — 정상 존재. designer 3개·judge 3개 전부 독립 블라인드 서브에이전트로 실제 디스패치. **self_judged 아님.**
- 재배정 큐 대기 항목 #26("Tendril", target: dash) 확인 → candidate a에 그 형태 + 수정 지시 그대로 고정 배정. b/c는 자유탐색(매크로버킷: b=feed-centric, c=hero+inline-stat — 둘 다 최근 과소사용 버킷으로 선제 배정, 직전 2라운드 승자 버킷인 3-pane market/calendar-board와 중복 회피).

## 라운드 설정
- target: dash · round: auto-dash-r68 · date: 2026-11-28
- run dir: `vault/20-generations/2026-11-28-auto-dash-r68/`
- dash-deltas-provisional.jsonl 최근 비반증 delta ~15건 읽음(r51~r67) — GENERATE 프롬프트에 주요 항목(Intl compact notation hydration mismatch, ancestor-opacity 대비 곱연산, 선택축 다축분리 원칙, 테이블 포맷변경시 실측폭) 직지시로 반영.
- catalog-variety.mjs banList(최근 3라운드: r67 light/lime/grotesk · r66 dark/indigo/wide · r65 light/orange/mono) = 전부 빈 배열(연속 2회 미달·반복 2회 미달) — 강제 금지축 없음. 직전 승자(r67/a) 축만 회피 권고로 전달.
- variety 배정: a=dark/violet/mono(재배정 고정) · b=light/blue/wide · c=dark/teal/grotesk — 활자 3종 전부 상이.

## §2 GENERATE
3개 독립 `general-purpose` 서브에이전트 병렬 디스패치(조립 브리프 전문 전달, 경로만 주지 않음):
- **a** — "Tendril" 벤더 종속성/집중위험 콘솔. 3-링 방사형 노드-링크 그래프(38노드) + 완전동등 adjacency-table 폴백. dark/violet/mono. 재배정 #26 형태 고정 + useState 미러링 지시 포함.
- **b** — "Relay" 워크플로 자동화 실행 콘솔. feed-centric(라이브 실행 피드 히어로 + 독립 2위젯 좌측 + 독립 2상태 우측). light/blue/wide.
- **c** — "Tarn" SRE 신뢰성 콘솔. hero+inline-stat(단일 지배 시각화 없음, r52/b 변주 재현 관찰 목적). dark/teal/grotesk.

3개 모두 완료 확인(파일 존재 아닌 실제 완료 응답 수신) 후 §3 진행. `candidates/{a,b,c}.md` 전부 기록(브리프 구멍 절 포함).

## §3 HARD GATE
dev 서버 3100 정상(.next 캐시 손상 없음, 재기동 불요). 각 후보 `node scripts/gate.mjs --target web --routes /dash-evolve/r68/<v>` (env `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium CHROME_PATH=... PW_NO_SANDBOX=1` — 이 환경 고유 Chrome 경로, Lighthouse·Playwright 둘 다 필요).

| | 1차 | 1-fix | 2차 | 결과 |
|---|---|---|---|---|
| a | fail — a11y `label-content-name-mismatch`(계정메뉴 이니셜 vs 설명형 aria-label 불일치) | `aria-label` 제거 + 가시 이니셜 옆 `sr-only` span 추가 | 10/10 클린(a11y 100, perf 88) | **생존** |
| b | fail — a11y(`label-content-name-mismatch`+`target-size`) · sweep(`table-overflow` 6~19px · `page-overflow` 8px@390) · focus(팔레트 6건 미표시) | a11y·table-overflow·focus 정확히 해소 — **but `page-overflow` 오진단**(WorkflowTable 원인으로 보고 고쳤으나 실제 원인 아님) | sweep `page-overflow` 8px@390 **재실패** | **탈락**(2차 실패, §3 규칙상 판정 미진입) → reassign-queue #27 등재 |
| c | fail — sweep(`cell-overlap` ×18@390 · `page-overflow` 39px@390) | `overflow-x-auto sm:overflow-visible` + `min-w-[900px] sm:min-w-0` on `<table>` 자체(colgroup 불변, 데스크톱 무영향) | 10/10 클린(a11y 100, perf 87) | **생존** |

b 2차 실패 후 오케스트레이터가 Playwright로 390px 직접 재측정(`getBoundingClientRect` 전수 스캔) → 진짜 원인은 `AppShell.tsx` 헤더 검색 버튼(`flex-1` 단독, `min-w-0` 부재)이 축소되지 못해 우측 Bell+Account 클러스터(96px)를 뷰포트 밖(`right:398`)으로 미는 것. 1-fix 에이전트의 진단(WorkflowTable bleed)은 그 자체로는 옳았고 실제로 `table-overflow`는 해소했으나, **독립된 두 번째 오버플로 원인**을 놓쳤다. 순수 구현 실수(헤더 1줄) — 폼(feed-centric, 다축분리) 자체는 전 항목 무위반. `reassign-queue.md` #27에 정확한 진단+지시로 등재, #26(Tendril)은 이번 라운드 소진으로 아카이브 이동.

생존 후보 freeze hash(a+c 소스 이어붙임, post-fix): `614a26c550ef29b7781306cd9a8ab3ea07de754a`

상세: `SCORES.md`

## §4 JUDGE (생존 2후보 — a vs c)
스크린샷: a(단일뷰 앱셸, 스크롤 없음 — 4폭×1프레임), c(16프레임: 4폭×4스크롤지점), 둘 다 blank 0건. judge에는 후보당 3~4프레임만 지정(frame budget).

3개 독립 블라인드 `general-purpose` judge 병렬 디스패치(컨셉·순서 비공개, 코드+스크린샷만):

| 렌즈 | 승자 | 핵심 근거 |
|---|---|---|
| 렌즈1(브리프 준수) | **a** | 모바일 테이블: a는 `hidden sm:table-cell`로 완전 가시(제로 클립) vs c는 `min-w-[900px]`+스크롤인데 스크롤 힌트 없이 Owner 이름 중간절단 + 4열 화면 밖(`c-390-s100.png`); a는 재사용 가능한 `DropdownMenu<T>`(listbox+outside-click+Escape) 보유, c는 4개 개별 핸드롤 팝업(Escape 미배선). 둘 다 폰트 규율·12-col·44px·영문카피·state-branch 대비 전부 통과.
| 렌즈2(상용완성도) | **c** | 히어로+4스탯타일 전부 트렌드+스파크라인 동반(얕은 "숫자+라벨" 아님), 스크롤 시 서비스 디렉토리 테이블+인시던트 패널로 자연스러운 드릴다운 서사 확인(`c-1440-s70.png`), 모바일 재구성이 진짜 적응(스택, 전 콘텐츠 보존). a는 1920px에서 Node Inspector 카드 하단 빈 공간 과다 + 390px에서 38노드 그래프가 350×350px로 밀집(가독 리스크) + 스크린샷 미제공 구간(Spend 카드들)에 hover-게이트 카피 존재(`CategorySpendStrip` "Hover a row for share & owner" — 2차 완성도 축 한정 관찰, 규칙 위반 아님).
| 렌즈3(아키타입 차별성) | **a** | a는 재배정 형태(네트워크 그래프, 카탈로그 희소)를 재구현 중 축 순도를 오히려 개선(테이블이 pin을 읽지 않도록 변경)해 3축 독립성 코드추적 확인; c는 자체 `candidates/c.md`가 이전 유일 성공 사례(hero+inline-stat)의 2축 구조를 그대로 재사용했다고 자인 — 위젯 실행 수준 차별화는 있으나 축-아키텍처 수준은 재현일 뿐. 둘 다 fake-N-pane 함정 없음, 최근 승자(Gridwell 3-pane·Siteframe calendar) 미중복.

**집계: a 2 : c 1 — 2:1 다수결, 완전동률 아님. tie-break 불요. 억지 승자 아님(전원 하드게이트 클린·전 렌즈 유효 판정).**

### 판정 커버리지 자진신고 (judge 자체 보고 종합)
- a의 Spend-by-category/Spend-trend 카드(스크롤 없음 단일뷰라 스크린샷 미제공 구간 — 실제로는 `TendrilClient.tsx` 108-141에 존재)는 전 렌즈가 소스로만 확인, 렌더 스크린샷으로 미확인.
- c의 1280/1920px 변형, 1440/390의 s35·s100 스크롤 지점은 일부 렌즈만 확인(렌즈2가 1920·390-s100 추가 확인).
- 3렌즈 전원 상태분기(필터/토글 뒤) 대비·포커스는 소스 로직으로만 판단, 실브라우저 상호작용 미실시(스크린샷+소스 기반).

## §3-1 판정 후 수정
없음 — 승자(a)는 1-fix 이후 재게이트 10/10 클린으로 판정에 진입, 판정 후 추가 수정 없음.

## §5 LEARN
delta 1건 적재(L1, provisional) — `dash-deltas-provisional.jsonl` 최신 줄. 요지: 모바일 전용 가로스크롤 테이블(브리프상 합법)도 스크롤 힌트 없이 콘텐츠가 중간절단되면 반응형 열숨김(`hidden sm:table-cell`) 대비 judge 레벨에서 완성도 열위로 판정된다 — 양쪽 다 하드게이트는 동일 통과, 기계가 못 보는 craft 축.

## §6 지식 정제 게이트
- 신규 delta는 재현 주장 없음(단일 라운드 관찰) → L1 유지, 재현 시 L2 승격 대상.
- 충돌쌍 없음 — 기존 "모바일 로컬 가로스크롤 허용" 조항과 모순 없이 보완(허용되지만 힌트 없으면 완성도 감점이라는 조건부 뉘앙스 추가일 뿐, 하드페일 아님).
- meta-기준 정당화불가 항목 없음 — questions-queue 신규 등재 없음.
- 재배정 큐: #26(Tendril) 소진→아카이브, #27(Relay) 신규 등재(정확한 진단+지시 포함).

## 정본 변경
없음 — `dash-brief-v3.md`·`design-principles.md`·`page-brief-core.md`·`/dash` 갤러리·`/v1-v5` 전부 무변경. `dash-deltas-provisional.jsonl` append-only(1건). `reassign-queue.md` append(구조 유지, #26→아카이브, #27 신규). main 커밋 없음 — 전부 `evolve/dash`.

## 승자
**a ("Tendril") — 2:1.** 승격 후보로 `auto-ledger.jsonl`에 기록, `/dash-falsify` 사후 반증 대상.
