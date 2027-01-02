# auto-native-r80 — DECISION

## 0. 라운드 수 / 편차 고지 (첫 절)

- 이 실행은 스케줄된 야간 작업 프롬프트로부터 "`/dash-evolve 2`에 해당하는 동작, §0~§7 처음부터 끝까지 2번 반복"을 요청받았다. §0-0-1에 따라 `node scripts/round-budget.mjs 2` / `--explain`을 실행한 결과 **N=1**이었다 (`PAGE_TYPES`의 미채움 타입이 0종 — `app/src/lib/works.ts`의 18개 타입이 전부 카탈로그에 등재되어 있다). 스킬 §0-0-1의 명시 규칙대로 "호출자가 2 이상을 줬어도 스크립트가 1을 내면 1라운드만 돌고 그 사실을 DECISION 첫 절에 적는다"를 따라 **이번 실행은 라운드 1개만 완주한다.** 두 번째 라운드는 돌지 않았다 — 이는 실패가 아니라 스킬 §0-0-1의 조건부 상한이 의도한 대로 작동한 것이다.
- **타깃 결정**: 미채움 큐가 비어 있으므로 §0의 기존 3종(dash/landing/native) 균등 난수 fallback이 적용됐다 → `native`가 뽑혔다. 오늘(2026-12-29, UTC 화요일)은 월요일이 아니고 N도 1이라 native 주간 고정 주기 규칙은 적용 대상이 아니었다(우연히 native가 난수로도 뽑혔다).
- **환경 편차 고지**:
  1. 이 세션의 Agent 도구 목록에는 스킬이 가정하는 전용 `designer`/`frontend-design-specialist`/`comparator` 에이전트 타입이 없다(`~/.claude/agents/`가 이 컨테이너에 존재하지 않음). 대신 `general-purpose` 에이전트(전체 도구 접근)를 쓰되, designer 역할에는 프롬프트로 Bash/tsc/gate 실행을 명시적으로 금지해 스킬이 의도한 "designer에는 Bash가 없다" 제약을 절차적으로 재현했다. 모든 designer가 이 제약을 준수했다고 자진 보고했다(candidate a가 방향 전환 전 사소한 non-mutating Bash 3회 — `ls`/`mkdir -p`/`echo`/`true` — 를 썼다고 자진 고지했으나, 파일 변경이나 git 조작은 없었다).
  2. 환경 부트스트랩 중 `native/` 디렉토리의 `npm install`이 누락되어 있었다(스케줄 프롬프트는 루트와 `app/`만 명시했다) — 1차 게이트 실행이 전역 `tsc`에서 `native/node_modules` 부재로 인한 가짜 대량 실패(`src/auction/LiveAuctionScreen.tsx` 등 우리 변경과 무관한 기존 파일에서 JSX/타입 에러 수백 건)를 냈다. `cd native && npm install` 실행 후 즉시 해소됐다 — 이것은 스킬이 규정하지 않는, 이 환경 고유의 부트스트랩 간극이었다(스케줄 프롬프트가 "스킬에 없는 환경 고유 복구 절차"로 허용한 `.next` 캐시 삭제와 같은 종류의 편차로 간주해 처리했다).

## 1. RETRIEVE 요약

읽은 정본: `native/GENERATION.md`(전문) · `native/src/tokens.ts`(전문) · `vault/00-principles/page-brief-core.md`(전문, 타깃 무관 상시) · `vault/20-catalog/ux-guidelines.catalog.md`의 "Native/Mobile" 섹션 + `Plat=both` 행 · `vault/00-principles/curation-criteria.md`(전문) · `vault/00-principles/native-deltas-provisional.jsonl`(전체 109줄, 특히 최근 15개 상세 검토) · `vault/00-principles/questions-queue.md`의 native 타깃 전 질문 · `vault/00-principles/reassign-queue.md`(native 항목 "대기 중" 0건 확인) · `vault/30-ledger/auto-ledger.jsonl`의 native 최근 5개 엔트리.

중복 금지 목록: `native/src/`의 production 폴더 + `evolve/r1`~`r79` 전체에서 추출한 기존 화면 컴포넌트명 179개를 전수 열거해 오케스트레이터 자신이 도메인 배정 전에 1차 아카이브 전수 점검을 수행했다(Q63/Q70/Q87 계보 — "오케스트레이터 자신의 풀-아카이브 점검 없이 designer 자가점검에만 의존하지 말 것"에 대응).

## 2. GENERATE — 배정한 3도메인

- **a — BulkListingImportScreen**: 셀러가 CSV/스프레드시트풍 파싱 결과를 컬럼 매핑 → 행별 검증 → 일괄 생성하는 화면. 밴드 형태1(blocked→ready→submitted 상태기계).
- **b — FxRateLockCheckoutScreen**: 바이어가 해외 거래 체크아웃 중 환율을 짧은 카운트다운 동안 고정하는 화면. 밴드는 카운트다운 구동 상태전환(active→expired→paid), 기존 셀러向 `r77/b` 다중통화 프리뷰와 명시 차별화 지시.
- **c — BulkOfferTriageInboxScreen**: 셀러가 여러 리스팅에 걸친 대기 오퍼를 다건 체크박스 선택 후 일괄 수락/거절하는 인박스. 밴드 형태3(선택-개수 파생 바), 거절은 네이티브 Alert 대신 바 자체의 Cancel/Confirm 전환.

세 designer 모두 자가 덧업 점검(grep 전체 아카이브)을 수행하고 `candidates/<v>.md`에 기록했다. 세 화면 모두 완료 확인(파일 존재가 아니라 각 에이전트의 `SubagentHandback` 보고) 후 §3로 진행했다.

게이트 직전 동결 해시: `88069461b022ed6291d1bbfdf1de92edd8295083` (gate 전후 동일 확인).

## 3. HARD GATE

`node scripts/gate.mjs --target native --screens evolve-r80-a evolve-r80-b evolve-r80-c` → **12/12 pass, violations: []**. 1-fix 루프 불필요. (세부: SCORES.md)

스크린샷: 각 후보 390pt 기본 렌더 + 390pt 인터랙션 상태(1회 조작) + 768pt 기본 렌더, 총 9장. blank 프레임 없음(오케스트레이터가 Read로 전수 육안 확인, a/c는 실제 콘텐츠 렌더 확인).

## 4. JUDGE 패널 — 판정 전문

### 렌즈1 (DNA/a11y) — 1위 a · 2위 b · 3위 c

a: 라이브 리전 규율이 모범적(`statusBand`, `stageJustCrossed`로 단계 전환시에만 alert) — a-390-s2 스크린샷에서 밴드 문구가 바뀌어도(Category 매핑 완료 전 텍스트 변화) 단계 자체는 그대로라 alert 과다발화 없음을 확인. `accessibilityHint` 정직, 터치타겟 44pt 직접 충족, `accentBg`는 작은 fix-버튼 배경에만 사용(규정 준수). **흠**: `bandSentenceFor` 함수명이 `r78/a`와 리터럴 동일(로직/시그니처는 다름) — 좁은 감점.

b: 라이브 리전 분리가 세 후보 중 가장 깨끗함(틱 카운트다운은 라이브 리전 밖, `announcementSlot`은 실제 단계전환에서만 alert). 결정론 준수(`LOCKED_FX_RATE`·`LOCK_WINDOW_SECONDS` 고정 상수, `ticksElapsed`만 setInterval). **흠(심각)**: `infoCard`가 `tokens.color.accentBg`를 큰 자유 문단 카드의 전체 배경으로 사용 — `tokens.ts`의 "never used as a flood color" 명시 경고를 직접 위반. → **판정 후 수정으로 해소**(아래 §3-1 절 참조).

c: 리스트는 올바르게 진짜 `FlatList` 사용, 밴드 형태3(선택파생) 정확히 선택, 모든 `accessibilityHint` 정직, 상태 표시 색+텍스트+아이콘 병행 준수. **흠(가장 심각)**: `announceLine`/`actionRow`/`secondaryButton`/`primaryButton`/`dangerButton` 등 스타일 키 이름 집합이 `evolve/r52/b/FeaturedSelectionBar.tsx`와 이름뿐 아니라 **값까지 동일**(`secondaryButtonPressed`·`primaryButtonPressed`·`dangerButton` shape 일치) — `GENERATION.md`가 명시한 `r18/c` 급 실격 사유("형태를 맞게 골라도 코드 표면까지 닮으면 진다").

### 렌즈2 (모바일 완성도) — 1위 b · 2위 a · 3위 c

b: EUR 245.00×1.07=USD 262.15 등 수치 전수 재검산 일치, 인과 일관성(핸들러가 힌트·카피가 약속한 대로 정확히 동작) 확인, 모든 Pressable에 `pressed` 피드백, VoiceOver용 별도 `accessibilityLabel`(카운트다운 발음) 같은 디테일까지. 사소: 결제 실패 경로 미모델, 768px에서 다소 균형 안 맞는 여백(깨짐은 아님).

a: 수치/인과 검증 전부 통과(3/6 clean 재계산 일치, fallback 가격 로직 정확). **흠**: 5개 Pressable 전부에 `pressed` 피드백 0건(grep으로 확인) — b/c 둘 다 구현한 것과 대비되는 체계적 네이티브 관용구 누락. 부차: 매핑 칩이 중복 컬럼 할당을 막지 않음(Category가 Title과 같은 Col A로 중복 매핑되는 상태 관찰됨).

c: 델타 퍼센트 전량 재검산 일치(7건), 빈 상태 처리 우수, 전 인터랙션에 press 피드백. **흠(결정적, 실제 버그)**: `FlatList`에 `style` prop 없음(contentContainerStyle만) + 하단 `triageBar`가 `position:"absolute"` 아닌 평범한 in-flow 형제 View → RN에서 FlatList가 bounded height를 못 받아 콘텐츠가 뷰포트를 넘으면 밴드 액션 버튼에 닿을 길이 없어질 수 있음. c-390-s2 스크린샷에서 선택 안내 텍스트가 프레임 바닥에 걸쳐 있고 그 아래 버튼이 안 보이는 것이 이 가설과 정합.

### 렌즈3 (차별성) — 1위 b · 2위 a · 3위 c

b: 도메인(바이어向 FX 락-체크아웃) 전역 아카이브에 선례 없음, `r77/b`와의 명시 차별화 검증됨, 코드표면(상수명·헬퍼명) 독창적 — 틱 카운트다운 idiom 공유는 `GENERATION.md` §5 강제 관용구라 보편 요소로 불문.

a: 도메인(CSV 컬럼매핑 일괄생성) 선례 없음(`IntakeBatchesScreen`·`DraftListingsScreen`·3개 Bulk* 화면과 전부 구조적으로 다름 확인), 코드표면은 r78/a·r79/a의 스타일 키를 명시 회피했음을 직접 대조 검증.

c: 도메인명은 새롭지만 **밴드 형태3(선택파생 컨텍스추얼 바)의 제어흐름이 최소 4개 기존 화면과 구조적으로 동형**(`r33/b`·`r59/a`·`r46/c`·`native/src/relist/BulkRelistScreen.tsx`) — `GENERATION.md`:36-39가 이미 "도메인만 바꾼 것으로는 차별성이 안 된다"고 명문화한 실패 패턴의 재현. c의 헤더 코멘트는 이 비교 대상군 중 어느 것도 인용/차별화하지 않았다 — a·b 둘 다 자신의 근접 비교대상을 명시 인용하고 차별화한 것과 대비.

## 집계

1위 표: b 2표(렌즈2·렌즈3), a 1표(렌즈1). **다수결 승자 = b.** 완전 3파전 동률이 아니라 정상적인 2-1 분할([[curation-criteria]] Q32 판정 — "2-1이 정상 결과다")이므로 tie-break 예외 규칙은 적용 대상이 아니다. no-winner 표는 0건.

## 3-1. 판정 후 수정 (정제 조치)

승자 b의 `infoCard` 배경을 `tokens.color.accentBg`(flood, 규칙 위반)에서 `tokens.color.bg` + `tokens.color.border` 보더(규칙 준수, 시각적 카드 구분은 보더로 유지)로 교체했다. **규칙 위반 해소에 한정된 수정**이며 순위를 바꿀 만한 변경이 아니다(렌즈2·렌즈3은 애초에 이 지적과 무관하게 b를 1위로 뒀고, 렌즈1만 이 결함 때문에 b를 2위로 뒀는데 그 결함이 지금 해소됐다 — 재판정은 하지 않는다, 스킬 §3-1에 따라 순위 자체는 고정). 수정 후 `node scripts/gate.mjs --target native --screens evolve-r80-b`로 재게이트, 4/4 재통과 확인.

## 5. LEARN

delta 1건 append (`native-deltas-provisional.jsonl`): `auto-native-r80/c`의 FlatList `style={{flex:1}}` 누락 + 비절대배치 하단 밴드 조합이 밴드 액션을 도달 불가능하게 만들 수 있다는 구체적 RN 레이아웃 결함. L1/provisional.

## 6. 지식 정제 게이트

- **L2 승격**: `accentBg`-flood 오용(`auto-native-r75/b,c`)이 이번 라운드(`r80/b`)에서 **두 번째 독립 라운드**로 재현 — L2로 승격, `supersedes: auto-native-r75/b,c`.
- **충돌 쌍**: 없음.
- **질문 강제 생성**: Q91 (`questions-queue.md`) — 밴드 형태3(선택파생 바)이 최소 7개 화면에 걸쳐 포화되어, 코드표면을 아무리 새로 짜도 제어흐름 수준에서 구조적 재탕 판정을 받기 쉬워지는 경향에 대한 완화책 필요 여부. 판정 무효화 없음(승부에 비결정적).

## 7. 커밋

- `auto-ledger.jsonl` append: `target: native, round: auto-native-r80, winner: b, no_winner: false`.
- `vault/index.md` "세대 기록"에 이번 run 등재.
- 정본 2개(`dash-brief-v3.md`, `design-principles.md`) · `page-brief-core.md` · `/dash` 갤러리 · `/v1~v5` · native `GENERATION.md`/`tokens.ts` **무변경 확인**(이번 라운드는 `native/src/evolve/r80/`, `native/screens.ts`, `native/screens.json`, `vault/00-principles/native-deltas-provisional.jsonl`, `vault/00-principles/questions-queue.md`, `vault/30-ledger/auto-ledger.jsonl`, `vault/index.md`, `vault/20-generations/2026-12-29-auto-native-r80/`만 변경).
- `git commit` → `evolve/dash`에 push (main 무변경).
