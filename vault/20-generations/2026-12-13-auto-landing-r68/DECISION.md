# DECISION — auto-landing-r68

## 0. 라운드 수 확정 · 스케줄 편차 고지

`node scripts/round-budget.mjs --explain "2"` → `1\t미채움 0종 — N≥2 의 근거(커버리지)가 없다`. `app/src/lib/works.ts`의 `PAGE_TYPES` 18종 전부 채워져 있음을 직접 확인(unfilled=[]). 스케줄 프롬프트는 "/dash-evolve 2"에 해당하는 전체 실행(§0~§7을 처음부터 끝까지 2번 반복)을 요청했고, 이는 **오케스트레이션 층위에서 §0~§7 전체 패스를 독립적으로 두 번 수행**하는 것으로 해석했다 — 매 패스가 round-budget 을 다시 확인하므로 각 패스는 그 자체로 정상적인 N=1 라운드다(이 레포의 실제 야간 이력도 같은 패턴 — 서로 다른 타깃의 두 독립 /dash-evolve 실행으로 매일 2라운드를 구성해 왔다. 예: `auto-dash-r76`+`auto-landing-r67`(2026-12-12), `auto-dash-r74`+`auto-native-r70`(2026-12-10)).

**이번 세션의 1라운드째**는 `auto-dash-r77`(별도 fork 세션이 수행, DECISION 별도, `self_judged: true` 로 disclosure — 해당 fork가 Agent 중첩 한도에 걸려 3 designer·3 judge 디스패치가 전부 거부되어 오케스트레이터 본인이 3후보를 직접 작성·직접 판정함. 커밋 `712c282d`). **이번은 2라운드째**이고, 그 한계를 피하기 위해 톱레벨 세션(depth 0)이 직접 오케스트레이션해 designer 3개·judge 3개를 전부 실제 `Agent` 서브에이전트(`general-purpose`, 3 designer 병렬 + 3 judge 병렬, 상호 블라인드)로 디스패치했다 — `self_judged` 아님.

**타깃 결정**: `app/src/lib/works.ts`의 `PAGE_TYPES` 미채움 큐 재확인 결과 여전히 0종. 미채움이 없으므로 기존 3종(dash/landing/native) 균등 난수로 복귀하되, **이번 세션(이번 실행)에서 이미 생성한 타입 `dash`를 제외**(1라운드째가 `dash`를 생성했으므로)하고 `{landing, native}` 중 난수 선택 → **`landing`**. 오늘(2026-12-13)은 UTC 일요일이라 native 주간 고정(월요일 강제) 해당 없음.

- Agent 도구 가용성: 톱레벨 세션에서 직접 확인 완료(실사용 — designer/judge 전원 실제 서브에이전트 디스패치).
- reassign-queue.md "대기 중": landing 타깃 live 항목 **0건**(29번은 이미 소진·아카이브됨, 그 외 "대기 중" 서술은 전부 dash 타깃이거나 아카이브 각주). → 후보 3개 전원 자유 탐색.
- 라운드 번호: ledger에서 `landing` 최대 라운드 `r67` + 1 = **r68**.

## 1. RETRIEVE

전문 읽음: `design-principles.md`(랜딩 DNA 전문) · `page-brief-core.md`(기계 검증 규칙+접근성·견고성 전문) · `page-brief-repo.md`(카피 언어 영문 전용 등 레포 바인딩) · `curation-criteria.md`(정제 기준 축적분, Q6·Q24·Q29 등) · `ux-guidelines.catalog.md` · `motion.catalog.md`(landing 열) · `landing-deltas-provisional.jsonl` 꼬리(r57~r67, 미승격 최신분) · `reassign-queue.md`(landing 대기 0건 확인) · `vault/30-ledger/auto-ledger.jsonl` landing 최근 5개(r63~r67) · `scripts/catalog-variety.mjs`로 banList 직접 계산.

**다양성 금지 축** (최근 3 landing 승자 r65/r66/r67, window=3): `{"theme":[],"accent":[],"face":["wide"]}` — face=`wide`가 2회 이상(r67·r65) 사용돼 이번 라운드 금지. theme·accent는 비강제.

**디스플레이 활자 배정**(서로 다른 것 배정 + wide 제외): a=`--font-display-grotesk`, b=`--font-display-mono`, c=`--font-display-none`(미사용 권고).
**accent 배정**(제안, 강제 아님): a=teal, b=amber, c=emerald — 최근 5승자(rose/cyan/blue/violet-hex/orange)와 안 겹치게.

**중복 금지 목록**: 승격 갤러리 `/v6~/v26`(r2~r23 아키타입 요약) + 미승격 누적 r57~r67 delta 요약을 각 designer 프롬프트에 조립해 전달(r24~r56 구간은 상세 문서화가 이 RETRIEVE 범위 밖이라 그 사실을 designer에게도 명시 고지).

## 2. GENERATE

3 designer 서브에이전트(`general-purpose`, 병렬, 상호 블라인드 — 서로 다른 candidate 폴더를 열람하지 않음) 디스패치. 각자에게 조립한 브리프 전문 전달(경로만 주지 않음) — Voice/Layout/Color(+대비 계산 의무)/Typography(+0.44em 상수·ch 금지)/구조 5단/금지/에셋·인터랙션/기계검증 규칙/카피언어/중복금지 목록/다양성 배정/3렌즈 동시만족 지시/브리프구멍 보고 의무.

- **a — "Query Ledger"**(자유 텍스트 검색 → 토큰 매칭 점수 실시간 재계산, 8개 고정 매물, dark/teal/grotesk)
- **b — "Two Signatures"**(연속 슬라이더 1개 → 판매자 주장 점수 vs 검수 점수 가중평균 블렌드, 9개 고정 매물, tilting SVG 저울, dark/amber/mono)
- **c — "Fleet Floor"**(4단 조건등급 스테퍼 → 2중 레이더차트(현재 등급 vs 함대 베이스라인), 10개 고정 자전거, dark/emerald/no-display-face)

Freeze hash(후보 소스 전체, 게이트 직전): `055c16fedeb7099f8815bc6245ec9214c90ae667`(c의 1-fix 반영 후).

## 3. HARD GATE

`node scripts/gate.mjs --target web --routes /landing-evolve/r68/<v>` 개별 실행(3100 dev 서버, 이번 라운드가 기동·종료). 상세는 [[SCORES]].

- a: 1차부터 클린(a11y 96 — `aria-prohibited-attr` 기록용 실패, 승격 하드페일 목록 밖).
- b: 1차부터 클린(a11y 100).
- c: 1차 `sweep` 3건 실패(390px +166 · 1264px +42 · 1280px +34). 1-fix(`RadarLegend.tsx`+`Hero.tsx` 그리드 `1fr`→`minmax(0,1fr)`+`min-w-0`) 후 재게이트: 1264/1280px 2건 해소, **390px 1건이 수정 전후 완전 동일 수치(166px)로 재실패** → 1-fix 규칙상 탈락. [[reassign-queue]] #30에 구체 재진단(바깥 패널 그리드 자체를 `sm:` 미만 1열로 스택할 것)과 함께 등재.

**생존 후보 2개(a, b)** — §4 "생존 후보 2개 이상" 정상 경로로 진행(1개 미만 아님).

## 4. JUDGE 패널

스크린샷: 각 후보 4폭(1280/1440/1920/390)×4스크롤(0/35/70/100%), blank 0건. judge에게는 후보당 4프레임(1440-s0·1440-s70·390-s0·390-s100)만 선별 전달(프레임 예산). 3 judge 서브에이전트(`general-purpose`, 병렬, 블라인드 — candidates/*.md 열람 금지) 디스패치.

| 렌즈 | 1위 | 2위 | 핵심 근거 |
|---|---|---|---|
| 렌즈1(브리프/DNA 준수) | **b** | a | 390px 모바일 폴드에서 b는 제품증명 배지 4종 전부(한 줄 래핑 레이아웃) 가시, a는 2줄 분리 레이아웃이라 매치%만 겨우 보이고 등급·인증·할인은 폴드 밖 — 구조 기본형 1번("제품+증명은 첫 폴드에") 하드 요구사항에서 직접 갈림. b의 연속 슬라이더가 "조작=가치체감"의 더 직접적인 구현이라는 점도 보조 근거. |
| 렌즈2(상용 완성도) | **b** | a | b의 메커니즘(신뢰도 블렌드)이 제품의 핵심 신뢰축(AI 검증 등급)을 직접 조작하는 반면 a의 검색은 매치%·태그만 움직이고 등급/인증/할인은 정적 — "조작=가치체감"이 제품 핵심 약속과 더 깊이 결속된 쪽은 b. a에는 도달 불가능한 데드코드(빈 검색결과 분기)도 발견됨. |
| 렌즈3(아키타입 차별성) | **a** | b | a의 자유 텍스트 검색×토큰매칭은 카탈로그에 없는 입력축. b의 "슬라이더→재정렬+집계타일" 축은 v21·v22 조합과 구조적으로 겹침(저울 SVG 자체는 신규지만 입력×출력 축은 재조합). 단, 두 후보가 히어로 골격·클로징 카피 처리·SocialProof 구조·디스클로저 버튼 마크업까지 거의 동일하다는 수렴도 별도 발견(순위에는 미반영) — [[questions-queue]] Q60 계보에 귀속, 재현 기록.

**집계**: 1위 표 — b 2표(렌즈1·렌즈2), a 1표(렌즈3). **2:1 다수결로 b("Two Signatures") 승자.** no-winner 표 0 — 억지 다수결 아님, 자연 발생.

## 5. LEARN

`landing-deltas-provisional.jsonl`에 L1 delta 1건 append(`round: auto-landing-r68, variant: b`) — 390px 모바일 폴드 제품증명 가시성이 배지 레이아웃의 줄-수(1줄 래핑 vs 2줄 분리+오프셋)에 직접 좌우된다는 관찰, 렌즈1·렌즈2가 독립적으로 스크린샷 근거로 지목.

## 6. 지식 정제 게이트

클러스터링: 신규 delta는 기존 r57/r60/r61(모바일 폴드 예산) 계보와 같은 상위 주제지만 원인(배지 줄-수)이 서로 다른 구체 사례라 **별도 L1로 적재**(supersedes 없음) — 기존 항목들을 대체하지 않는다.
L2 승격 검토: 이번 delta는 하드게이트가 아니라 judge 스크린샷 판독 기반이라(기계 검증 가능 축 아님) 2라운드 재현 전까지 L1 유지가 맞다 — 재현되면 L2 후보.
충돌 쌍: 없음.
질문 생성: Q60 계보(랜딩 골격/카피 템플릿 수렴)에 6번째 재현 기록 — 신규 Q 번호 생성하지 않고 기존 계보에 귀속(동일 유형 중복 금지 규율 준수). 디스클로저 버튼 마크업 수렴은 Q60 ①의 6번째가량 재현, 섹션 전체 템플릿(히어로 골격/클로징 카피 처리/SocialProof 구조) 수렴은 이 계보에서 처음 "섹션 템플릿" 층위로 보고된 신규 관측 — 1회뿐이라 재현 임계 미달, 다음 라운드 관측 대상.

## 7. 기록 + 커밋

ledger append: `target: landing, round: auto-landing-r68, winner: b, no_winner: false, variety: {theme: dark, accent: amber, face: mono}`. `vault/index.md` 세대 기록에 이번 run 등재. 정본 2개(`dash-brief-v3.md`, `design-principles.md`) 및 `page-brief-core.md`·`page-brief-repo.md`·타입 프로파일·`/dash` 갤러리·`/v1~v5` **무변경 확인**(diff 대조). jsonl append-only 준수(기존 줄 미수정). `main` 브랜치 미접촉 — 전 커밋 `evolve/dash`.
