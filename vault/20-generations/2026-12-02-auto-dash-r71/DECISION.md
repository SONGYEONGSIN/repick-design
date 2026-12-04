# auto-dash-r71 — DECISION

## §0 — 편차 고지
없음. `Agent` 도구 가용 확인됨 — designer 3개·1-fix 중계·독립 judge 1개 전부 실 디스패치, `self_judged` 아님.
round-budget: `node scripts/round-budget.mjs --explain "2"` → `1 (미채움 0종)`. 스케줄 세션이 2회 연속을 요청했지만 이 라운드는 §0-0-1 스크립트가 그대로 적용된 **독립된 한 라운드**이며, 연속 2라운드째는 이 라운드가 append한 delta·reassign-queue를 읽은 상태로 별도로 수행한다(스킬 §연속 라운드 절 — 매 라운드 §0 재확인).
2026-12-02는 UTC 수요일 → native 주기(월요일 고정) 불발동. 미채움 0종 → dash/landing/native 균등 난수 → `dash`.

## §1 RETRIEVE 요약
- BRIEF: `dash-brief-v3.md` 전문 + `page-brief-core.md` 전문 + `page-brief-repo.md` 전문.
- reassign-queue "대기 중": 공란(마지막 소진 #27, r69) — 이번 라운드 배정 없음.
- DELTAS: `dash-deltas-provisional.jsonl` 중 `status:"provisional"` 87건, 최근(r44+) 26건을 designer 프롬프트에 지시로 직접 삽입(요약이 아니라 지시문). 조립한 브리프 전문을 designer에게 SendMessage 본문으로 전달(경로만 주지 않음).
- 참조 카탈로그: charts/colors/ux-guidelines/motion.catalog.md 전문 읽음(dash 행 기준).
- `scripts/catalog-variety.mjs` 실행 → banList(최근 3건: native-r65·dash-r70·native-r64) = `{theme:[],accent:[],face:[]}` — 강제 축 없음. 직전 dash 승자(r70: dark/cyan/mono)와 중복 회피 소프트 지시만 부여.
- 최근 5개 dash 라운드 매크로 버킷 선제 체크(r66-r70): 3-pane-market(r66a,r70b) · calendar-board(r66b,r67a 2연속) · railless-treemap(r66c) · network-graph(r67b) · hero+inline-stat(r67c) · master-detail(r69a,r70a) — 이번 라운드는 이 전부를 회피하고 feed-centric(a) · hero+funnel(b) · toggle-drawer workbench(c)로 배정.

## §2 GENERATE
3개 독립 `general-purpose` Agent 병렬 디스패치(서로 비공유, 블라인드). 배정:
- **a — "Tern"** (trust & safety 에스컬레이션 피드, feed-centric, light/teal/`-wide`)
- **b — "Pathlight"** (PLG 전환 퍼널 콘솔, hero+단일 funnel, dark/amber/`-grotesk`)
- **c — "Vetra"** (벤더 보안심사 워크벤치, 토글형 inspector drawer + box plot, dark/rose/`-mono`)

디스패치 완료 확인(산출물 생성 완료 보고 수신) 후에만 §3로 진행 — 비동기 완료 알림을 각각 기다림.

## §3 HARD GATE
상세 표는 [[SCORES]] 참조. 1차 결과: 3후보 전원 실패(a: static2+lint2+a11y88 / b: static1+sweep2 / c: lint7+sweep3+a11y92).

**1-fix 루프**:
- a: 9건 수정 지시 → static·lint 전부 해소, a11y 88→96이나 **재실패**(`color-contrast`·`label-content-name-mismatch` 잔존, 재측정으로 동일 결과 확인) → **탈락**.
- b: 3건 수정 지시 → static 해소, **sweep 재실패**(동일 26px/12px, 오케스트레이터가 `funnel.tsx`가 아니라 `cohort-table.tsx`의 `headerCell("activated"/"paid")` `hideMobile` 미설정이 진원인임을 재게이트 후 직접 특정) → **탈락**. 정확한 진단을 `reassign-queue.md` #28에 등재.
- c: 12건 수정 지시 → lint·sweep·a11y 전부 해소, 재게이트 **10/10 클린**(a11y 98, `landmark-one-main`은 비승격 감사) → **생존**.

Freeze hash(c, post-fix): `6e1f62e3fd3749d7e2251f88bf533ac13f42b036`.

## §4 JUDGE — 단독심사 (생존 후보 1개)
스크린샷: `c-{1280,1440,1920,390}.png` (scroll=0 전부 — `scripts/capture-shots.mjs`가 60% 스크롤 오프셋을 0과 동일하게 산출해 중복 프레임을 자동 스킵함 → 이 페이지는 문서 레벨 스크롤이 없고 내부 스크롤 영역만 존재하므로 단일 프레임으로 완전함).

독립 `general-purpose` Agent 1개를 신규 디스패치(디자이너와 컨텍스트 비공유, 블라인드) — 3렌즈(브리프 준수/상용 완성도/구조 차별성) 전부를 단독으로 적용해 **WINNER** 판정.

**판정 요지**:
- **렌즈1(브리프 준수)**: 박스플롯 5수치요약 상시 텍스트(호버는 outlier 상세만 추가) · drawer가 닫힘 시 `w-0`+콘텐츠 unmount로 실제 폭 반환 · 데스크톱/모바일 사이드바 동일 `SidebarBody` 공유로 두 마운트 포인트 동일 배선 · ⌘K 전체 구현(Escape/방향키/Enter) · 모든 파생값이 `ACTIVE_REVIEWS`/`COMPLETED_REVIEWS` 단일 배열에서 렌더 시 계산 · 렌더 웨이트 정확히 3종(400 기본+500+600) · 영문 전용 · 가짜 라이트/스큐어모픽 없음 — 전부 소스 인용으로 확인.
- **렌즈2(상용 완성도)**: Linear/Mercury급 타이트한 다크 크롬, 플로우지블한 더미 데이터. **경미한 완성도 결함 1건**(비결정적 사유 아님, 감점 불충분): 1920px에서 박스플롯 SVG가 고정 `VB_W=560`(1264-1280px 오버플로 회귀를 막기 위한 의도적 선택, 주석 있음)이라 카드 우측에 빈 공간이 남음 — 카드/그리드는 와이드 뷰포트에 늘어나는데 차트는 안 늘어남. 승패를 가르지 못함(no-winner 사유로 삼기엔 부족).
- **렌즈3(구조 차별성)**: 3영역(네비+큐레일+캔버스)이 겉보기엔 3-pane-market과 비슷해 보이지만, 우측 패널이 **닫힘 기본값 + 폭 반환 + 콘텐츠 unmount**인 진짜 토글이라 "항상 열린 3번째 페인"이라는 이 카탈로그의 포화 버킷 정의에 들지 않는다고 명시 판정. master-detail도 아님(큐레일+디테일만이 아니라 전체 분석 캔버스가 사이에 있음).
- **미확인 범위 자진 신고**: 실제 브라우저 상호작용 미실행(⌘K 키보드 동작·drawer 열기/닫기 클릭·AccountMenu/NotificationsMenu/NewReviewModal 실제 동작·스크린리더 aria-live 낭독·박스플롯 모바일 가로스크롤 폴백) — 전부 소스 추론. 하드게이트 수치(a11y 98·perf 88)는 given으로 신뢰. `assets/avatar-*.png` 내용 자체는 미검증(배선만 확인). `app/AGENTS.md`(저작 세션용 지시)는 읽기 전용 리뷰라 평가 대상에서 제외.

**집계**: 1위 표 c(단독, 비교대상 없음). no-winner 아님(렌즈2의 경미한 결함이 승패를 바꾸지 못함, 억지 승자 아님 — 판정 사유에 결함이 명시적으로 존재하고 그 경중이 진짜로 평가됨).

## §5 LEARN
delta 1건 적재: "토글형(닫힘 기본값+폭 반환+unmount) 우측 패널은 3-pane-market 포화 버킷의 '항상 열린 3번째 페인' 정의에 들지 않아 구조 차별성을 얻는다" — r51(콘텐츠 지배 유형 교체)과는 다른, 두 번째의 독립적인 포화 회피 메커니즘. `vault/00-principles/dash-deltas-provisional.jsonl` append.

렌즈2가 지적한 "고정 VB_W가 와이드 뷰포트에서 빈 공간을 남긴다"는 판정에 영향을 주지 못한 경미한 관찰이라(렌즈 간 비차별적, 1회 발생) delta로 적재하지 않고 여기 기록만 한다 — 재현되면(예: 다른 라운드의 고정폭 SVG가 같은 패턴으로 지적되면) 그때 delta화.

## §6 지식 정제 게이트
- 신규 delta는 r51 delta와 상호보완(충돌 없음, "두 번째의 독립적 메커니즘"으로 명시 연결) — 클러스터링 결과 병합하지 않고 별도 L1로 유지.
- 재현 주장 없음(이번이 1회차) — L2 승격 보류, 판정은 정상.
- 충돌쌍·메타기준 정당화불가 없음 — `questions-queue.md` 신규 등재 없음.

## §7 기록
- `auto-ledger.jsonl` append: target=dash, round=auto-dash-r71, winner=c, no_winner=false, hardgate={static,sweep,lighthouse}, judges={lens1:c,lens2:c,lens3:c}, variety={dark,rose,mono}.
- `vault/index.md` "세대 기록"에 `[[20-generations/2026-12-02-auto-dash-r71/DECISION|auto-dash-r71]]` 등재.
- `reassign-queue.md` #28 신규(b의 정확한 진단). a는 복합 미해결이라 큐 미등재(소스/컨셉만 보존, 위 섹션 참조).
- 정본(`dash-brief-v3.md`·`design-principles.md`·`page-brief-core.md`·`page-brief-repo.md`)·`/dash` 갤러리·`/v1~v5` 무변경.
- `dash-deltas-provisional.jsonl` append-only(1건). `main` 커밋 없음 — `evolve/dash`만.
