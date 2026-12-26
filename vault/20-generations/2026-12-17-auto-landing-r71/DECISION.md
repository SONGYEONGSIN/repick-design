# auto-landing-r71 — DECISION

## 0. 라운드 예산(N) 및 타깃

이번 라운드는 이 스케줄 실행(`repick-dash-evolve-nightly`, 2라운드 요청)의 **2번째이자 마지막 라운드**다. 1번째 라운드는 `auto-native-r73`(native, 승자 c "Payout Statements")이며 이미 커밋·푸시됐다(커밋 `5efbe8ca`).

`node scripts/round-budget.mjs --explain "2"`를 다시 실행 → `1`, 근거 "미채움 0종 — N≥2 의 근거(커버리지)가 없다" — 1번째 라운드와 동일한 결과다. 이 레포의 확립된 다중-야간 선례(최근 `auto-ledger.jsonl`의 r78/r79, r69/r70, r71/r72 등 패턴)에 따라, 스크립트가 매 호출마다 N=1을 강제하더라도 오케스트레이션 레벨에서는 이번 스케줄 실행 전체에 대해 순차적인 독립 라운드 2개를 돈다. 타깃은 이번 실행에서 이미 생성한 베이스(native)를 제외한 `{dash, landing}` 중 오케스트레이션 레벨 무작위 추첨 → **landing**.

**round id**: `auto-landing-r71` (§0-0-1 formula — `auto-landing-r*` 최대 라운드 70 + 1).

**variety 힌트**: 최근 3개 landing 승자 — r68 dark/amber/mono, r69 light/blue/grotesk, r70 light/teal/grotesk. `theme=light`·`face=grotesk` 각각 2-consecutive → 이번 라운드 회피 목록. (강제 아님 — 회피 목록.)

**재배정 큐**: `reassign-queue.md` "대기 중"에 landing 항목 #31 존재("True Frame" 드래그 비포/애프터 와이프, `focus` 하드게이트 탈락, 재배정문에 구체 수정 지시 포함) → 후보 a로 고정 배정. 나머지 b·c는 자유 탐색.

## 1. §0-0 서브에이전트 가용성 재확인

오케스트레이팅 세션(이 세션 본인)의 `Agent` 도구 접근은 1번째 라운드(native)에서 이미 직접 확인·사용했다 — 재확인 불요, 그대로 §1로 진행한다.

## 2. GENERATE — 배정

- **a** (재배정 #31): "True Frame" 드래그 비포/애프터 사진 와이프, dark/rose/`--font-display-wide` — 재배정문에 전체 진단(Tailwind v4 `transition-colors`가 `outline-color`를 포함해 포커스 링 트랜지션을 재도입)을 그대로 전달.
- **b** (자유): 스와이프-투-디사이드 비교 카드 덱("Shortstack") — 스와이프 결정이 실시간 집계 트레이에 반영, 그 트레이가 클로징 CTA까지 살아 있음. light/emerald/mono.
- **c** (자유): 드래그-투-리오더 우선순위 스택 — 4개 기준 칩을 드래그로 재배열하면 가중치 재계산으로 매물 목록이 실시간 재랭크. dark/sky/no-display-face.

**오케스트레이터 사전 중복조사 — 이번에도 공백 발견 (native r73의 "Vacation Mode" 사고와 같은 패턴, 같은 세션에 두 번째).** 배정 전 중복조사가 최근 7라운드(`r63`~`r70`)의 candidate 컨셉노트만 훑었다 — 그보다 오래된 `app/src/app/landing-evolve/`(r51까지) 전체는 보지 않았다. 그 결과 c에 배정한 "드래그-투-리오더 우선순위 스택"이 이미 존재하는 화면 둘과 충돌한다는 사실을 **배정 시점에 놓쳤다**(§4 judge 렌즈3이 사후 발견 — 아래 참조). a·b는 사후 검증에서 충돌 없음이 확인됐다.

## 3. §3 HARD GATE

SCORES.md 참조. 1차: a·c 클린(a는 재배정 사유였던 `focus` 포함 전부 클린 — 수정 유효성 확인). b가 `react/no-unescaped-entities` 6건(원시 작은따옴표)으로 실패 — 1-fix(전부 `&apos;`로 치환, 카피 불변) → 재게이트 클린. 동결 해시: `1a21df4600263dab17a2aa511c0f7324922f4632`.

## 4. §4 JUDGE

스크린샷: `capture-shots.mjs` 4폭(1280/1440/1920/390) × 4 스크롤 지점 × 3후보 = 48프레임, blank 0건. 3개 독립 블라인드 `general-purpose` Agent-tool 서브에이전트(comparator 역할), `self_judged` 아님.

- **렌즈1**(브리프/DNA): 1위=b, 2위=a, 3위=c. 셋 다 hero-fold 규칙(증명이 Hero 컴포넌트 자체 render tree 안에 있는가) **구조적으로 통과** — 각 Hero.tsx를 직접 읽어 확인(파일:줄 인용, SCORES 참조). 순위를 가른 건 2차 항목: c가 **한 전환에 라이브 리전 3개가 동시 발화**(Hero.tsx:59, PriorityStack.tsx:93, ClosingCta.tsx:41 — 전부 같은 `order` state에서 파생)하는 실결함을 보유, a는 흰 글자 on `#E11D48`(rose-600) ≈4.70:1이 정본이 이미 "too close"로 명시 거부하고 rose-700(6.03:1)으로 고친 전례가 있는 **같은 위험한 페어링을 재도입**(하드게이트는 통과하나 판정 지적 대상). b는 두 문제 모두 없음(emerald fill에 ink-on-fill을 직접 재계산해 올바르게 사용, 라이브 리전 1개만 조건부 렌더).
- **렌즈2**(상용 완성도): 1위=a, 2위=b, 3위=c. 각 후보의 계산값을 직접 손검증.
- **렌즈3**(차별성+카피수렴 — 1차→수정):
  - **1차 판정**이 candidate a를 "r70/a와 동일 — 독립 구축이 아님"이라며 최하위에 뒀으나, 이는 **a가 reassign-queue #31의 사후 승인된 재배정**이라는 사실(렌즈는 블라인드라 컨셉노트/큐를 못 봄)을 오판한 것이다. 오케스트레이터가 이를 정정 — 재배정은 이 레포의 정규 절차이고 동일 이름·동일 메커니즘·동일 색상 토큰은 **설계상 의도된 것**이지 결함이 아니다.
  - **정정 후 재판정**: a는 재배정 계보를 제외하고 자체 아키타입만 평가해도 "드래그 디바이더 비포/애프터" 계열이 이미 3+인스턴스(`r38/b/SplitDevice.tsx`·`r64/b/CompareSlider.tsx`·`r70/a` 자신) 존재하는 **다소 포화된 아키타입**이라는, 재배정과 무관한 독립적이고 더 약한 차별성 결점을 유지 — 2위(실격은 아님).
  - **c에 대한 1차 판정은 오히려 과소평가였다** — 렌즈3이 처음 지목한 "r62/a·r51/b와의 중복"을 오케스트레이터가 **직접 두 파일을 열어 재검증**했고, 실제로 맞다: `r62/a/Hero.tsx`+`PriorityStack.tsx`가 **동일 파일명·동일 디바이스**(가중치 드래그리오더 → 실시간 재랭크, Hero 안에 top-pick 카드)를 이미 구현하고 있고, `r51/b/PriorityLadder.tsx`의 설계근거 주석은 이번 c의 것과 **구절 단위로 거의 동일**(드래그 + 상시노출 키보드 버튼이 같은 순수함수를 호출). 이는 **승인된 재배정이 아니라, 오케스트레이터가 배정 단계에서 놓친 진짜 도메인 레벨 중복**이다. 렌즈3 최종: **b 1위, a 2위, c 3위(실격 고려 권고)**.
  - **카피 수렴 발견(필수 점검, 그대로 유지)**: 세 후보 전원의 Social Proof 섹션이 "[People/Buyers] who [디바이스 동사]..." 템플릿으로 수렴("Buyers who dragged the handle first" / "People who swiped through a deck of their own" / "People who reordered differently, bought differently"), a·b는 "Social proof" eyebrow 문자열까지 완전 일치, 세 `data.ts` 전부 결정론 선언 주석이 거의 동일. 헤드라인·CTA 문구는 전원 독립적 — 수렴 없음.

**TALLY**: b=2(렌즈1,렌즈3) a=1(렌즈2) c=0. 깨끗한 다수결, tie-break 불필요. **승자: b** ("Shortstack").

c의 탈락 사유(도메인 레벨 중복)는 게이트-기계적이 아니라 judge 발견이라 **reassign-queue 등재 대상이 아니다**(이 큐는 게이트-기계적 탈락만 담는다는 이 레포의 기존 범위 규정과 동일). `questions-queue.md` Q87에 이 교차-타깃 재현(같은 세션에서 native/b "Vacation Mode" 충돌에 이어 두 번째)을 추가 기록했다.

## 3-1. 판정 후 수정

해당 없음 — 승자 b에 지목된 하드룰 위반이나 citable 규칙 위반이 없다(카피 수렴 발견은 전원에게 걸리고, DNA 하드룰이 아니라 LEARN 대상이다).

## 5. §5 LEARN

L1 delta 1건 append(`landing-deltas-provisional.jsonl`) — Social Proof 섹션 인트로 문장 템플릿 수렴("[People] who [디바이스 동사]...") + "Social proof" eyebrow 완전 일치 + 결정론 선언 주석 수렴. 기존 r69/r70 계보(내부 아키텍처 주석 수렴, 섹션 템플릿 수렴)를 세 번째 구체 위치(Social Proof 인트로)로 확장.

## 6. §6 정제 게이트

전체 landing delta 재검토 — 충돌 쌍 없음. L1→L2 승격 보류(결정론 선언 주석 수렴이 r69·r71 두 라운드에서 나왔으나, 종류가 미묘하게 다름 — 다음 재현을 기다린다). `questions-queue.md` Q87에 교차-타깃 재현 기록(신규 질문 생성 안 함 — 이미 추적 중인 계보). `reassign-queue.md` #31을 아카이브로 이동(소진, 결과와 무관 — 규약대로).

## 7. 환경 메모

이번 라운드가 dev 서버(포트 3100)를 기동했다(라운드 시작 시 미기동 상태 확인) — 라운드 종료 시 정지한다.

## 8. 이번 스케줄 실행 완료

이것으로 이 스케줄 실행의 2라운드가 모두 끝났다 — 1번째 `auto-native-r73`(native, 승자 c "Payout Statements", 1번째 시도는 서브에이전트의 Agent 도구 부재로 no-round, 오케스트레이터 본인이 재시도해 완주), 2번째 `auto-landing-r71`(landing, 승자 b "Shortstack", 이번 라운드가 사전 중복조사 공백을 1건 더 재현 — c, 큐 아님·Q87 기록).
