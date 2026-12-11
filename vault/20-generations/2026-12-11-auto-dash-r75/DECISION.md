# DECISION — auto-dash-r75

## 0. 라운드 수 / 타깃 확정 (§0)

- **라운드 수**: `node scripts/round-budget.mjs --explain 2` → **1** ("미채움 0종 — N≥2 의 근거(커버리지)가 없다"). 이번 실행이 `/dash-evolve 2`에 해당하는 동작을 호출했으나, 상위 스케줄이 이를 2회 연속 수행으로 해석해 이 세션 전체에서 **별도의 두 번째 호출**(auto-landing-r66)이 이미 먼저 돌았다 — 그것이 이 실행이 요청한 "2회 연속"의 실체다. 이 호출 자체는 1라운드만 돈다.
- **타깃**: 미채움 PAGE_TYPES 큐가 비어 있어 dash/landing/native 균등 난수로 **dash**가 뽑혔다(이전 실행에서 이미 landing이 나왔으므로 이번 무작위는 그와 무관한 독립 추첨).
- **Native 주기**: 오늘(2026-12-11)은 UTC 금요일(`getUTCDay()===5`)이라 월요일 고정 native 주기 해당 없음.
- **run id**: `auto-dash-r75`. run 디렉토리: `vault/20-generations/2026-12-11-auto-dash-r75/`.
- **§0-0 서브에이전트 가용성**: 이 오케스트레이터 세션은 Agent 도구를 실제로 보유(이 라운드에서 designer 3개·judge 3개를 실제로 블라인드 디스패치했다 — 아래 §2·§4 참조). 통과.

## 1. RETRIEVE

전문 완독: [[dash-brief-v3]](BRIEF) · [[page-brief-core]] · [[page-brief-repo]] · [[reassign-queue]]("대기 중" — dash 항목 #29 "Delta" 발견, 아래 §2에서 소비) · [[curation-criteria]] · `dash-deltas-provisional.jsonl`(전체, 최근 open 항목: label-content-name-mismatch 수정 메커니즘·ref-closure lint 트랩·focus-visible outline-style 죽은 관용구 3번째 사례·colgroup % 패딩 예산 불완전) · [[charts.catalog]] · [[colors.catalog]] · [[ux-guidelines.catalog]](Plat=web/both) · [[motion.catalog]](dash 열) · `auto-ledger.jsonl` dash 최근 5건(r70~r74, r74는 no-winner) · 다양성: `node scripts/catalog-variety.mjs` dash 23작품 — theme light13/dark10, accent indigo 최다(5), face pretendard 최다 이후 mono/grotesk 동률(3) wide(2) · `banList` 계산(최근 6라운드): face `mono` 금지(최근 6 중 4회) · 중복 금지: `/dash` 갤러리 23작품 + dash-evolve 매크로 버킷(마스터-디테일·3페인마켓·피드중심·캘린더/보드·히어로+단일시각화가 명명된 다각화 버킷).

## 2. GENERATE — 재배정 큐 소비 + 3병렬 실제 디스패치

**재배정 큐 #29 소비**: `auto-dash-r74/c` "Delta" (split/dual-comparison, light/indigo/no-display-face)를 candidate **a**에 고정 배정, 탈락 사유(`label-content-name-mismatch`의 `aria-hidden` 오진단)를 배정문에 그대로 명시. 라운드 종료와 무관하게 [[reassign-queue]]를 아카이브로 옮겼다(§7 참조).

**자유 탐색 (b, c)**: 다양성 금지축(mono 활자 금지, 최근 라운드 테마/액센트 회피)과 매크로 버킷 금지(이번 라운드 3후보 내 상호 중복 금지)를 반영해 배정:
| 후보 | 이름 | 매크로 골격 | 테마/액센트/활자 |
|---|---|---|---|
| a | Delta (재배정) | split/dual-comparison A/B 리드아웃 콘솔 | light / indigo / none |
| b | Harbor | master-detail (지원 티켓 레일+디테일) | dark / emerald / grotesk |
| c | Tideline | calendar/board-centric (캘린더↔칸반 토글) | dark / teal / wide |

designer 에이전트 3개를 **실제로 병렬 디스패치**(Agent 도구, 각자 독립 컨텍스트)했다 — 조립한 브리프 전문(링크 아님)을 프롬프트 본문에 그대로 옮겨 적었고, "선택→다중 위젯 동기화"의 축 서열(전면 재계산 < 단일축 부분재계산 < 다축 독립 스코프)과 `dash-deltas-provisional.jsonl`의 open 항목(라벨 불일치 수정 메커니즘·ref-closure 린트 트랩·죽은 focus 관용구 3종·콜그룹 패딩 예산)을 전부 지시에 포함했다.

**프리즈 해시** (1-fix 이후, 판정 대상 동결):
`4e8a6a99fe821cb2062fb5b1665d1b759eff8c26`

## 3. HARD GATE — 실제 `gate.mjs`/Lighthouse 전부 실행

상세는 `SCORES.md`. 요약: a는 1차부터 클린(재배정 사유 완전 해소, 1-fix 불요). b는 `landmark-one-main`(비하드페일) 선제 수정. c는 `color-contrast`(다크 표면 `zinc-500`, 7건)+`aria-prohibited-attr`(role 없는 `<span>`에 `aria-label`) 1-fix 후 재게이트 클린. **3/3 생존**(a11y 100/100/100, perf 88/98/95).

## 4. JUDGE — 3개 블라인드 렌즈, 각 1개 에이전트 (실제 디스패치)

후보당 3프레임(1440 scroll0 · 1440-s35 · 390; b는 스크롤 콘텐츠가 없어 1440·390 2장)을 골라 각 렌즈에 소스 경로+프레임만 제공(컨셉·순서 비공개). `candidates/*.md`·`DECISION.md`·`SCORES.md`는 차단.

**렌즈1 — 브리프/DNA 준수. 1위 c, 2위 b, 3위 a.**
c가 앱-셸·타이포·데이터 결정론·단일 h1 등 전 항목을 깔끔히 만족하면서 "선택→다중 위젯 동기화" 축을 가장 설득력 있게(3개 독립 상태 변수, 상호 간섭 0) 구현했다고 판정. b도 동등하게 클린(select/pin 분리, replace-vs-accumulate 상태 대비). a는 같은 축에서 가장 약하다고 판정 — 핵심: a의 차트 호버 상태가 실제로는 "같은 차트 자신의 상태 표시줄"만 갱신해 **다른 위젯을 구동하지 않으며**, 이는 브리프가 요구하는 기본 크로스헤어 툴팁과 기능적으로 동일하지 독립된 2번째 동기화 축이 아니라고 판단(코드 주석의 자기 서술과 실제 데이터 흐름이 불일치).

**렌즈2 — 상용 대시보드 완성도(Mercury/Asana/n8n/Coinbase급). 1위 b, 2위 a, 3위 c.**
b가 계층·컴포넌트 정밀도·앱셸·밀도 균형 전부에서 결점을 찾지 못한 유일한 후보. a는 가장 정밀한 컴포넌트 시스템과 가장 목적-정합적인 매크로 골격(비교 자체가 페이지 구조)을 가졌으나 h1 타이포 위계가 다소 평탄하고 390px에서 버튼 클러스터가 다소 빽빽함. c는 전반적으로 강한 위계·앱셸을 갖췄으나 **캘린더 자체의 핵심 목적(한눈에 스캔)과 정면으로 부딪히는 결함**(월 그리드 day-cell에서 전달물 제목이 "Brand col…" 식으로 심하게 잘려 판독 불가 — `c-1440.png`)을 지적해 3위.

**렌즈3 — 아키타입/구조 차별성. 1위 a, 2위 b, 3위 c.**
축 B(선택→다중 위젯 동기화 서열)를 실제 코드로 검증한 결과 셋 다 "진짜 독립"이었다고 확인(어느 쪽도 숨은 교차 오염 없음). 다만 a만이 브리프의 명명된 5개 매크로 버킷(마스터-디테일·3페인마켓·피드중심·캘린더/보드·히어로+단일시각화) **밖**에 있는 형태(mirrored twin hero, split/dual-comparison)라 축 A(매크로 골격 신규성)에서 유일하게 신규로 판정, 이것이 1위 근거. b/c는 각각 명명된 버킷의 설득력 있는 실행이지만 버킷 자체는 이미 알려진 다각화 목표라 신규성은 아님 — b와 c 사이에서는 b의 3축(교체/누적세트/에페메럴호버)이 c의 3축(선택/호버-장식적하이라이트/필터)보다 "각 축의 실질 정보 가치"가 더 뚜렷이 구분된다고 보아 b를 2위에 둠.

### 집계 — 완전 3파전 동률, tie-break 적용

렌즈1→c · 렌즈2→b · 렌즈3→a: **세 후보가 각자 정확히 1표씩** 받는 완전 동률. [[curation-criteria]] "주간 반증 판정 기준" ②항 — *"완전 동률 시 brief 렌즈 우선을 유지하되, archetype 렌즈가 그 후보를 최하위로 명시 판정했으면 동률 우승서 제외하고 나머지 중 brief 1위 재적용."*

brief 렌즈(렌즈1) 1위 = **c**. archetype 렌즈(렌즈3)는 c를 **3위/최하위로 명시** 판정했다("3rd = c (Tideline)"). → 예외 발동: **c를 제외**하고 나머지 {a, b} 중 렌즈1의 선호를 재적용 — 렌즈1은 b를 2위, a를 3위에 두었으므로 **b가 우승**.

**승자: b ("Harbor" — dark / emerald / grotesk, master-detail 지원 티켓 콘솔).**

이 라운드는 round 1(`auto-landing-r66`)과 **같은 tie-break 경로**(3파전 완전 동률 → archetype 렌즈가 brief 렌즈 1위를 최하위로 저격 → brief 렌즈 2위가 승격)를 다시 밟았다 — 같은 날 두 번째 사례.

## 3-1. 판정 후 수정
불필요 — b는 세 렌즈 모두에서 규칙 위반 지적이 없었다(렌즈3이 c 대비 "job-value 매칭"에서 2위를 준 것은 취향/완성도 평가이지 규칙 위반이 아니다).

## 5. LEARN
렌즈3의 발견(코드 주석의 "독립 축" 자기 서술이 실제 데이터 흐름과 불일치했던 a의 사례, 렌즈1도 같은 메커니즘을 독립적으로 재확인)에서 delta 1건을 추출해 `dash-deltas-provisional.jsonl`에 append — `round:auto-dash-r75, variant:a, level:L1, confidence:high`.

## 6. 지식 정제 게이트
- 재현/승격 주장 미해소 건 스캔: 없음(이번 라운드가 새로 적재한 delta 1건은 L1 최초 등재이고, 기존 100여 건 중 미해소 교차-라운드 재현 주장도 발견 못함).
- 강제 질문 생성: 해당 없음(①충돌 쌍도 ②meta-기준 정당화 불가 사례도 아님 — 단순 관찰).

## 7. 기록 + 커밋
- `auto-ledger.jsonl`에 entry append: `winner:'b', no_winner:false, judges:{lens1:'c',lens2:'b',lens3:'a'}, variety:{theme:'dark',accent:'emerald',face:'grotesk'}`.
- `vault/index.md` "세대 기록"에 등재.
- [[reassign-queue]] #29 소진·아카이브 이동(§2 참조).
- 후보 route 3개 전부 유지.
- `git add -A && git commit` → `evolve/dash` → `git push`.
