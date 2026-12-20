# auto-landing-r74 — DECISION

> **이 파일은 같은 round-id 슬롯의 이전 시도를 대체한다.** 이 실행 초반(이 라운드 자체의 §0)에서 두 번의 호출(fork 에이전트, 그리고 Agent 도구 자체가 노출되지 않은 신규 에이전트)이 각각 §0-0에서 정당하게 no-round로 중단했다(블라인드 독립 서브에이전트를 스폰할 수단이 없었음 — 사유는 서로 다르나 결과는 같음, 각각 `cc99e57a`·`6ec0d576`로 커밋됨). 그 두 시도는 후보를 하나도 만들지 않았고 ledger/`vault/index.md`에 등재되지 않았다 — 올바른 처리였다. 이 라운드는 **톱레벨 세션**(실제 `Agent` 도구 스폰 권한 보유)이 직접 수행한 **같은 round-id(`auto-landing-r74`)의 세 번째이자 실제 수행**이다. 미채움 큐가 비어 있어 라운드 번호가 ledger 미기재(두 no-round는 ledger에 쓰지 않았다) 상태 그대로 재사용됐다 — `auto-native-r73`(no-round → 같은 번호로 재시도, 2026-12-17/19) 전례와 동형.

## 0. 라운드 예산 및 타깃

- `node scripts/round-budget.mjs --explain 2` → `1` ("미채움 0종 — N≥2 의 근거(커버리지)가 없다"). 이 스케줄 실행(`repick-dash-evolve-nightly`)의 2라운드 요청은 §0~§7을 독립적으로 두 번 순차 수행하는 방식으로 충족한다 — 기존 전례(auto-landing-r73/auto-dash-r80, 2026-12-19)와 동일 해석.
- `IS_NATIVE_DAY`: `new Date().getUTCDay() === 0`(일요일) — 월요일 네이티브 고정 미적용.
- 타깃: `app/src/lib/works.ts`의 `PAGE_TYPES`를 직접 읽어 미채움 조회 → 미채움 0종 → `{dash,landing,native}` 균등 난수 → **landing**.
- round id: `auto-landing-r74` (`auto-landing-r*` ledger 최대 73 + 1 = 74).
- `reassign-queue.md` "대기 중": landing 항목 0건 (dash #32만 존재, 이번 타깃과 무관 — 소비하지 않음).

## 1. RETRIEVE

읽은 정본: `design-principles.md`(BRIEF) · `page-brief-core.md` · `page-brief-repo.md`(웹 타깃 항상) · `curation-criteria.md` · `questions-queue.md`(관련 항목 확인) · `landing-deltas-provisional.jsonl`(전체 111건 중 non-refuted, 최근 6건을 designer 지시문에 직접 반영) · `vault/20-catalog/ux-guidelines.catalog.md` · `vault/20-catalog/motion.catalog.md` · 최근 5개 landing ledger 엔트리.

중복 금지 목록: 카탈로그 승격작 `/v6`~`/v26`(19개, 전수 일람) + 최근 4라운드(r70~r73)의 미승격 디바이스(pickup-hub 맵 셀렉터·멀티스텝 퀴즈 위저드·Shortstack 스와이프덱·드래그 우선순위 스택·dealbreaker 제외토글·체크박스 비교표+막대차트·드래그 리사이즈 스플릿).

`catalog-variety.mjs` banList 계산 — 최근 3 landing 승자(r71 light/emerald/mono · r72 light/indigo/wide · r73 dark/sky/grotesk)로 `banList()` 호출 → `{theme:[], accent:[], face:[]}` (금지 축 없음, 테마 2연속 동일 없음·액센트/활자 2회 이상 반복 없음).

## 2. GENERATE — 디바이스·다양성 축 배정

3개 독립 블라인드 `general-purpose` 서브에이전트(이 레포에 `designer`/`frontend-design-specialist` 전용 에이전트 타입 없음, 확인됨) — 서로의 산출물을 열람 금지 지시.

| 후보 | 디바이스 | 테마 | 액센트 | 활자 |
|---|---|---|---|---|
| a — Horizon Trail 3 | 제품 사진 위 공간 포인트 태깅 → 실시간 등급+차감가 합계, 클로징 CTA 동일 수치 인용 | light | teal | mono |
| b — Floorline | 단일 회전 노브 → 신뢰도 하드 임계값 → 셀러 리더보드 행별 통과/탈락 플래그(재정렬 없음) | dark | amber | grotesk |
| c — Rareform | 페르소나 탭 3종 → 고정 카드셋의 근거태그 재가중(필터 아님) | light | rose | wide |

각 후보에게 조립된 브리프 전문(보이스·레이아웃·색토큰+대비계산 의무·타이포·a11y 기계검증 규칙 요약·카피언어 영문 한정·레포 관례·열린 delta 6건의 직접 금지 지시 — "Three numbers that", "Why this matched", "[People] who…", "Social proof" eyebrow, "1,842", 결정론 doc-comment 템플릿)와 중복 금지 목록을 본문으로 전달(경로만 주지 않음). Bash 미부여, tsc/게이트 실행 지시 없음. 3개 모두 완료 확인(각자 `candidates/{a,b,c}.md`에 대비 계산·글자수 산출·브리프 구멍 보고 포함) 후 §3 진행.

## 3. HARD GATE

소스 동결 해시: `4eb918e4d5d357bedf2447757a489b7b74a01980` (`cat app/src/app/landing-evolve/r74/*/*.tsx app/src/app/landing-evolve/r74/*/*.ts | shasum`).

dev 서버: 3100 미기동 상태 확인 → 이 라운드가 기동.

- **a**: 1차부터 전원 클린 (static/lint/types/weights 3종/sweep/focus/console 결함0/a11y 100/perf 98).
- **b**: 1차 `lint` 실패 — `react/no-unescaped-entities` 2건 (`FloorExplainer.tsx:35,44`, 아포스트로피 미이스케이프) → 1-fix(`&apos;` 치환, 카피 불변) → 재게이트 클린(a11y 100/perf 95).
- **c**: 1차부터 전원 클린 (a11y 100/perf 99).

3후보 전원 생존. 상세: `SCORES.md`.

## 3-1. 판정 후 수정

**해당 없음.** 승자(a)에 대해 세 judge 어느 쪽도 이 정본이 열거하는 기계검증/DNA 규칙 위반을 지적하지 않았다(아래 §4 참조). lens1·lens2가 지적한 a의 결함 두 건은 둘 다 §3-1 범위 밖이다:
- **제품 사진 미렌더(브로큰 이미지 아이콘)** — a·b 디자이너가 쓴 `images.unsplash.com`이 **이 세션의 에이전트 프록시 네트워크 정책에서 차단**된 호스트임을 직접 확인했다(`curl -sI https://images.unsplash.com/` → `403 Forbidden (agent proxy: no rule or network setting allows this host)` — 이전 `npm install` 단계에서 `cdn.jsdelivr.net`이 같은 사유로 막힌 것과 동일 범주). `next.config.ts`는 이 호스트를 `remotePatterns`에 이미 허용하고 있고(lens1 확인), a의 이미지 컨테이너는 `page-brief-core` §3이 요구하는 대로 고정 aspect-ratio+배경색을 미리 예약해 로드 실패 시에도 레이아웃이 무너지지 않는다 — **정본이 요구하는 견고성 처리를 정확히 한 상태에서, 이 샌드박스 고유의 네트워크 제한으로 렌더만 실패한 것**이다. 코드 결함이 아니므로 수정 대상이 아니다.
- **등급 설명 문구(rubric 텍스트)와 실제 `gradeFromDeduction()` 산식의 경계값 불일치**(lens2 지적, `a/data.ts:87-107`) — 이는 이 정본이 열거하는 기계검증 규칙이나 DNA 조항의 위반이 아니라 콘텐츠 정합성 버그다. §3-1은 "규칙 위반 해소"로 범위가 좁혀져 있고 이런 종류의 산문-산식 불일치 수정은 포함되지 않는다(완성도 개선에 가깝다) — 손대지 않았다.

순위는 그대로다.

## 4. JUDGE 패널

스크린샷: `capture-shots.mjs`로 후보×4폭×4스크롤 = 48프레임, blank 0건(`blanks: []` 전원). judge에게는 후보당 4장(1440 스크롤 0%/35%/70% + 390 스크롤 0%)만 지정, 전수 캡처는 보존용.

3개 독립 블라인드 `general-purpose`(모델 opus) judge 서브에이전트. 각자 소스 전문 + 큐레이션 프레임 12장 + 동일한 교차-후보 카피수렴 체크리스트(7항목) + (렌즈3만) 실제 중복조사 명령 실행 지시. `candidates/*.md`·`SCORES.md`·`DECISION.md` 열람 금지(블라인드 유지).

**렌즈1 (브리프/DNA 준수)**: 1위 a · 2위 c · 3위 b.
- a: 구조 5단 전부 충족, 클로징 CTA가 실제 파생값(가격·등급) 인용, 모노 활자 적용, 3종 웨이트. 결함: 제품사진 미렌더(위 §3-1 참조, 환경 요인으로 확인), 고스트 넘버 "01-05"가 카드 상단에서 클리핑됨.
- c: 카드셋이 끝까지 고정된 채 태그만 재가중됨을 소스로 확인(최고 디바이스 충실도). **단 배정된 `--font-display-wide`를 어디에도 적용하지 않음**(grep 0건 — 명시적 타이포 규칙 위반, 실제로 h1이 기본 sans로 렌더). 클로징 CTA 에코가 파생 수치가 아니라 정성적 라벨.
- b: 구조적 필수 요소(제품 프리뷰 섹션·소셜프루프)가 아예 없음 — 히어로+3단 설명+클로징 CTA뿐. 장식 "100" 고스트 넘버가 헤딩과 겹침. 데이터 파일 주석이 실제 동작(재정렬 없음)과 모순.

**렌즈2 (상용 완성도)**: 1위 a · 2위 c · 3위 b.
- a: 태깅→차감총액→등급→가격→클로징CTA 전체 인과 체인을 소스로 직접 추적 확인, 산술 검산 일치(MAX_DEDUCTION 61 = 8+9+14+12+18). 보유 결함(위 §3-1 두 건)에도 셋 중 가장 완결된 상용 사례.
- c: 페르소나별 재가중이 실제 함수 호출(`rankAxesForPersona`)이고 수계산으로 재현 확인. 헤더/네비/푸터 부재, 제품 이미지가 플레이스홀더성 아이콘 타일.
- b: 노브→임계값→카운트 인과는 실재하나(70일 때 5/10 검산 일치), 테이블이 248px로 클리핑돼 기본 화면에서 탈락 행이 실제로 보이지 않음(효과가 배지 숫자로만 전달), 소셜프루프·통계·제품 맥락 전무로 셋 중 가장 얇은 상용 사례, 모든 CTA가 인앵커 루프.

**렌즈3 (구조 차별성, 전체 카탈로그 실제 조사 수행)**: 1위 c · 2위 b · 3위 a.
- 실제 grep 수행(`v*/` → `(marketing)/v*/`로 경로 보정 후 재실행) + r60~r73 과거 라운드 컨셉노트 조사.
- a: `r60/c`(Flagged Zones, 고정 결함존 가격조정) 및 `/v25`(레이어 토글→신뢰점수/가격 재계산)·`/v9` AnnotationScan(사진 위 핀→누적 점수)과 입력×출력 조합이 사실상 동일 — "사진 위 다중 디펙트 토글 → 가격/점수 재계산"은 이미 포화 조합.
- b: 카탈로그에 로터리 노브 자체는 없음(`/v8` Sundial은 자동 구동 다이얼로 입력장치 아님) — 하드 임계값+비재정렬 플래그는 신규 조합이나, 단일 연속 스칼라 입력 자체는 카탈로그 최다 빈출 축(`/v6,v8,v15,v16,v21,v24` 등).
- c: "페르소나 입력 × 고정 카드셋 내부 근거 재가중" 조합이 카탈로그 어디에도 없음(가장 가까운 `/v11`의 페르소나 프리셋은 리스팅 자체를 재랭킹하지, 각 카드 내부 근거를 재가중하지 않음) — 셋 중 유일하게 진짜 신규 조합.
- **매크로 골격 수렴 관측**(판정 자체에 반영하지 않음, 기록용): 셋 다 좌카피/우디바이스 분할 히어로, a·c는 64px 고스트 넘버 "01-0N"을 동일 대비근거주석과 함께 독립 채택, a·c는 "48hr" 인테이크 통계 수치까지 정확히 일치, a·c는 둘 다 "스니커 리세일/등급(pairs/rubric)" 도메인을 독립적으로 선택.

**집계**: 1위표 다수결 — a=2(렌즈1,렌즈2) c=1(렌즈3) b=0. **깨끗한 2:1 다수결, no-winner 아님.** [[curation-criteria]] "차별성 ↔ 완성도 상충 시 판정 방향" 선례(완성도 다수결 채택)와 정확히 같은 패턴 — 렌즈3 1위 후보(c)가 핵심 디바이스 충실도는 최고였지만 배정된 타이포 규칙을 지키지 못했고 클로징 에코가 정성적이라 완성도 2렌즈에서 밀렸다.

**승자: a (Horizon Trail 3)**.

## 5. LEARN

L1 delta 1건 append (`landing-deltas-provisional.jsonl`) — 3렌즈 중 2렌즈(렌즈1·렌즈3)가 독립적으로 보고한 "고스트 넘버(64px zinc-500, 자기 대비근거 주석 동반) + 아이바이트-동일 eyebrow 클래스 관용구(`text-[11px] tracking-[0.28em]`)가 디바이스와 무관하게 3후보 전원 수렴" 발견 — 기존 "디바이스는 갈려도 카피는 수렴한다" 계보(r69~r72)를 카피 템플릿 층위에서 **장식 컴포넌트+그 정당화 근거 층위**로 한 단계 더 확장.

## 6. 정제 게이트

- 신규 delta는 기존 계보의 **새로운 하위 위치**(장식 컴포넌트 수렴, 이전 라운드들은 카피 문구/주석 수렴만 관측)에서의 첫 관측이라 L1 유지, L2 승격 보류(재현 1회).
- 충돌 쌍 없음. 신규 질문 없음 — 기존 추적 계보([[curation-criteria]] 축적된 기준, r69-r72 delta 체인)로 흡수됨.
- c의 "배정된 `--font-display-wide` 미적용" 발견은 **특정 후보의 1회성 실행 누락**이라 재사용 가능한 패턴이 아니므로 delta로 올리지 않음(기록은 위 §4에 남김).

## 7. 기록

- `auto-ledger.jsonl` 엔트리 append (target=landing, round=auto-landing-r74, winner=a, variety={theme:light, accent:teal, face:mono}).
- `vault/index.md` "세대 기록" 섹션에 이번 run 등재.
- 정본(`dash-brief-v3.md`·`design-principles.md`·`page-brief-core.md`·`page-brief-repo.md`·전 `brief-*.md`·`native/GENERATION.md`·`native/src/tokens.ts`)·`/dash` 갤러리·`/v1`~`/v26` 프로덕션 카탈로그 전부 무변경(git diff로 확인).
- `.jsonl` append-only 유지. main 커밋 없음 — `evolve/dash`에만.
- dev 서버: 이 라운드가 기동(3100) — 이 스케줄 세션의 2라운드 중 **1번째**이므로, 2번째 라운드가 바로 이어서 재사용할 수 있게 **중지하지 않고 유지**한다.
- 이것으로 이 스케줄 실행(`repick-dash-evolve-nightly`)의 2라운드 중 **1번째가 완료**됐다. 2번째 라운드는 이 라운드가 append한 delta/질문/ledger 상태를 읽은 채로, 이번 실행에서 이미 생성한 **landing을 제외**하고 큐의 다음 항목(미채움 0종이므로 `{dash, native}` 중 무작위)으로 이어서 진행한다.
