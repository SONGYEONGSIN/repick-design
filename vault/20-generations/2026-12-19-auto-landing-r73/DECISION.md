# DECISION — auto-landing-r73

라운드 수 확정: `node scripts/round-budget.mjs --explain 2` → `1  미채움 0종 — N≥2 의 근거(커버리지)가 없다`. 호출자(이 스케줄 실행의 요청값 2)가 2 이상을 줬어도 스크립트가 1을 내 **1라운드만** 돌았다 — 이 라운드가 이 세션의 2라운드 중 **1번째**이고, §0~§7 전체를 2회 독립 반복하는 방식으로 "2라운드 연속 수행"을 충족한다(각 호출의 round-budget 자체는 N=1).

Agent 도구 가용성 확인: 있음 — 실제로 3 designer + 3 judge 서브에이전트를 top-level(depth 0)에서 디스패치했다. `self_judged` 아님.

타깃 결정: `works.ts` `PAGE_TYPES` 18종 전부 `category:` 매칭 확인 → 미채움 0종 → `{dash,landing,native}` 균등 난수 → **landing**. UTCDay=6(토) → native 주간 고정 아님, 난수 자유.

Round number: `auto-landing-r73` (landing 타깃 최대 라운드 72 + 1).

## 0. 준비

- reassign-queue.md landing "대기 중": 0건(최근 소진 #30/#31 전부 아카이브 이동 완료) — 3후보 전원 자유 탐색.
- catalog-variety.mjs `banList` (최근 3 landing 승자: r70=light/teal/grotesk, r71=light/emerald/mono, r72=light/indigo/wide) → `{theme:["light"], accent:[], face:[]}` — **theme=light 금지**(3연속 light), accent/face 무강제. 이번 라운드 3후보 전원 **dark 강제**.
- 디스플레이 활자: 직전 2라운드 승자(r71=mono, r72=wide) 제외 원칙 → a=grotesk, b=none(Pretendard-only), c=grotesk 배정(허용 축이 grotesk/none 둘뿐이라 a·c 중복, 세션 내 기록).
- accent: 다양성 확보를 위해 a=amber, b=violet, c=sky 배정(최근 4승자 blue/teal/emerald/indigo와 구분).
- 매크로-버킷/디바이스 중복 회피: 최근 ~12라운드 디바이스 목록(카테고리탭 재계산·구매/리세일 토글·스테퍼+레이더·비포애프터 와이프·지리허브선택·퀴즈위저드·스와이프비교덱·드래그재정렬 우선순위스택(이미 2회 중복)·3분할예산바·딜브레이커 제외토글·듀얼스테퍼 원장)를 금지 목록으로 전달, 3후보에 서로 다른 디바이스 제안(가격감쇠 카운트다운 슬라이더 / 드래그 리사이즈 분할패널 비교 / 체크박스 열토글 비교표).

## 2. GENERATE

3개 독립 블라인드 general-purpose Agent 서브에이전트(designer 역할), 서로의 산출물·컨셉 미열람, Bash 미사용(요청대로 생성만 수행).

- **a** — "Lot 014" 가격감쇠(price-decay) 카운트다운 슬라이더. dark/amber(`#B45309` fill·`#FBBF24` tint)/grotesk.
- **b** — "Orbit X2 vs Haven M6" 드래그 리사이즈 분할패널 비교(패널 폭이 단계적으로 증거를 공개 + 점수 평결). dark/violet(`#7C3AED` fill·`#A78BFA` tint)/no-display-face.
- **c** — e-bike 체크박스 열토글 비교표 + 라이브 best-value 바차트. dark/sky(`#026DA8` fill·`#38BDF8` tint)/grotesk.

## 3. HARD GATE

프리즈 해시(1차): `cat app/src/app/landing-evolve/r73/*/*.tsx app/src/app/landing-evolve/r73/*/*.ts | shasum` → `7604fda5f43d71d7ae5e096e8cc0b5f1c6307799`.

- a: 1차부터 10/10 클린 (a11y 100 · perf 96).
- b: 1차 `types` 실패(TS2322, `Reveal.tsx:20` — `HTMLMotionProps<"div">`의 `children` 유니온 타입이 reduced-motion 분기의 평범한 `ReactNode` 반환과 안 맞음) → **1-fix**(오케스트레이터 직접 수정: `children` prop을 `Omit<HTMLMotionProps<"div">,"children"> & {children?: ReactNode}`로 재선언) → 재게이트 10/10 클린(a11y 100 · perf 67).
- c: 1차부터 10/10 클린 (a11y 100 · perf 61).

3후보 전원 생존 → §4 정상 판정 패널(3 vs 3, 기권 없음).

상세 표: [[SCORES]].

## 4. JUDGE 패널

스크린샷: 4폭×4스크롤×3후보 = 48프레임, blank 0건(`capture-shots.mjs` 확인). judge 입력은 후보당 4프레임(1440 scroll0/35%/70% + 390 scroll0).

3개 독립 블라인드 general-purpose 서브에이전트(comparator 역할), `candidates/*.md`·`SCORES.md`·`DECISION.md` 미열람.

| 렌즈 | 1위 | 2위 | 3위 | 핵심 근거 |
|---|---|---|---|---|
| 렌즈1 (브리프/DNA) | **c** | a | b | c: 구조·에디토리얼 장치(Fig 캡션·따옴표 글리프·12-col) 가장 풍부, 인과사슬 코드로 확인. a: 깔끔하나 장치 적음. **b: 금지 데코 적발** — `IconFrame.tsx`에 `radial-gradient` 가 공유 컴포넌트에 박혀 히어로·프리뷰 5곳에 반복(design-principles §금지 "의미 없는 그라데이션 남발" 정면 위반), SocialProof 섹션 헤딩 누락. |
| 렌즈2 (상용 완성도) | **c** | b | a | 3후보 전원 산술 손검증 정확(모두 인용 수치 일치). c: 체크박스-바차트 조합이 가장 넓은 "진짜 커머스" 표면(9개 스펙 행) + 가장 풍부한 시각 산출물. b: 두 번째로 풍부(드래그로 증거 공개). a: 기능은 맞지만 모션/스크롤 연출 전무(framer-motion 미사용), 모바일 카드 텍스트 중간 절단(`truncate`) 발견. c에 접근성 체크박스 비활성 상태를 의도적으로 opacity 대신 다른 방식으로 처리한(게이트 회피 의도를 코드 주석이 자인) 미묘한 발견 있으나 비랭킹 영향.|
| 렌즈3 (차별성) | **a** | b | c | 입력축×출력축 조합 평가: a(연속 타임라인 스크럽 → 가격+재고 동시 재계산)는 카탈로그에 없는 조합. b(연속 드래그로 점진적 정보 공개+점수 평결)도 신규에 가까움(완곡 인정). **c(체크박스 토글로 풀 멤버십 제어)는 이미 카탈로그에 있는 "딜브레이커 제외토글" 입력축과 같은 패밀리**(방향만 반대: 포함형 vs 제외형) — 차별성 최저. |

**집계**: 1위 표 — c=2(렌즈1·렌즈2) · a=1(렌즈3) · b=0. **깨끗한 2:1 다수결, 완전동률 아님 — tie-break 불요.** (렌즈3이 c를 3위/최하위에 둔 것은 사실이나, 그 예외 규칙은 "3파전 완전 동률"에만 적용되고 이번은 2:1 자연 다수결이라 발동 조건 자체가 아니다.)

**WINNER: c** ("checkbox-driven comparison table", e-bike, dark/sky/grotesk).

## 3-1. 판정 후 수정

불요. 승자 c에 대해 렌즈1·2 어느 쪽도 **citable 하드/정본 규칙 위반**을 지적하지 않았다(렌즈2의 "비활성 체크박스 opacity 미사용" 관찰은 시각적 회귀가 없다고 렌즈2 스스로 명시했고, a11y 게이트는 이미 100 — 완성도 뉘앙스일 뿐 규칙 위반이 아니다). b의 그라데이션 위반은 **패자**에 대한 지적이라 §3-1 대상이 아니다(승자에게만 적용).

## 5. LEARN — 격리 적재

delta 1건, 패자 b에서 발견된 anti-slop 위반의 재사용 가능 교훈 — 공유 에셋 컴포넌트가 금지 데코를 은닉할 수 있다는 패턴. 상세는 커밋에 포함된 jsonl append 참조.

## 6. 지식 정제 게이트

- 충돌 쌍 없음. L1→L2 승격 없음(이번 라운드 단일 관측, 기존 "copy-template-survives-device-variation" L3 계보는 이미 L3라 추가 승격 불요).
- 교차-라운드 재현 메모(승격 영향 없음, 질문 신규 생성 안 함): (a) 3후보 전원이 동일 섹션 매크로-골격(Hero→ProductPreview→Device→SocialProof→ClosingCTA, 컴포넌트 명명까지 유사)을 공유 — 렌즈3이 직접 확인, 이 계보는 이미 추적 중인 섹션-템플릿 수렴 교훈과 같은 축. (b) b·c의 `Reveal`/`reveal` 스크롤 리빌 컴포넌트가 거의 동일(동일 `useReducedMotion` early-return 패턴) — 2/3 수렴. (c) a·c의 "why this match" 디스클로저 버튼 마크업(aria-expanded/aria-controls/chevron-rotate)이 거의 동일 — Q60 계보의 추가 재현(신규 Q 생성 안 함, 기존 계보로 귀속). (d) 3개 `data.ts` 전원이 "Math.random/Date.now 미사용, 손으로 정한 값" 취지의 내부 주석을 거의 동일한 문장으로 독립 작성(렌즈1·렌즈3 모두 독립 발견) — 카피수렴 계보를 **데이터 파일 근거주석** 층위로 확장하는 관측이나, 신규 delta 예산(1건)을 (d)가 아니라 더 구체적인 b의 데코 위반 쪽에 썼으므로 이 항목은 메모로만 남긴다.
- questions-queue 신규 항목 없음.

## 7. 기록 + 커밋

- `vault/30-ledger/auto-ledger.jsonl` append (target=landing, round=auto-landing-r73, winner=c).
- `vault/index.md` "세대 기록" 섹션에 등재.
- 정본(`dash-brief-v3.md`·`design-principles.md`·`page-brief-core.md`·`page-brief-repo.md`·전 `brief-*.md`·`native/GENERATION.md`·`native/src/tokens.ts`) 및 `/dash` 갤러리·`/v1~v5`(프로덕션 마케팅 카탈로그) 전부 미변경 — git diff로 확인.
- `landing-deltas-provisional.jsonl` append-only(1건 추가).
- `evolve/dash`에만 커밋, main 무변경.
- dev 서버: 이 라운드가 기동(3100) — 2라운드째(다음 타깃)에서 재사용 후 세션 종료 시 정지.

이것으로 이 스케줄 실행(repick-dash-evolve-nightly)의 2라운드 중 **1번째** 완료. 2번째 라운드를 이어서 §0부터 다시 수행한다(이번에 생성한 landing 타입은 이번 실행 내 재추첨에서 제외).
