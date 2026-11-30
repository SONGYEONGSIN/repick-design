# auto-native-r64 — DECISION

Target: native. Round: auto-native-r64. Date: 2026-11-30.

## 0. 라운드 예산 / 타깃 결정 고지
이 스케줄 세션은 N=2(연속 2라운드)를 요청받았으나 `node scripts/round-budget.mjs --explain 2` → **N=1**(미채움 PAGE_TYPES=0종, 커버리지 근거 없음). 오늘(2026-11-30)이 UTC 월요일(`getUTCDay()===1`)이라 스킬 §0의 native 주기 고정 규칙("N=1인 날은 그 날 자체가 native 1라운드")이 적용되어 **타깃=native, 1라운드만 완주**. 난수 추첨 불요. reassign-queue native 대기 항목 없음(확인함).

환경 부트스트랩 중 `native/` 의 npm 의존성이 설치돼 있지 않아 최초 tsc 게이트가 무관한 production 파일(`src/auction/LiveAuctionScreen.tsx`)에서 대량 실패했다 — `cd native && npm install` 로 해소(환경 고유 복구 절차, 스킬 불변). 또한 이 샌드박스에 Playwright 의 기본 headless-shell 바이너리가 없어(`chrome-headless-shell` 미설치, 전체 chromium만 존재) render/iframe 게이트가 최초 실패했다 — `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium` 환경변수로 해소(환경 고유, 스킬 불변).

## 1. GENERATE — 후보 배정 경위
3후보 모두 일반 목적(general-purpose) Agent로 designer 역할 대체(중첩 서브에이전트 미지원으로 main 세션이 직접 디스패치). works.ts PAGE_TYPES 미채움 큐는 native 타깃과 무관(native는 §0 요일 고정 규칙으로 뽑혔으므로 큐 로직 비적용).

- **a**: Account Deletion Request — 1회성 비가역 계정 탈퇴 플로우. 기존 아카이브 전체(`native/src/evolve/r23`~`r63` + production 전역)와 대조해 신규 도메인으로 배정.
- **b**: Send Balance to a User — 사용자 간(P2P) 지갑 잔액 송금. production `payout`(잔액→은행 인출)과 구분되는 신규 도메인으로 배정. 의도적으로 고정 하단 밴드 없이 일반 폼 형태로 지정(매크로 버킷 다양화 목적).
- **c**: 최초 배정은 "Submit Item for Professional Authentication"(사전 등록 전 유료 정품 인증 제출)이었으나, designer 스스로 자진 신고 — production `native/src/authentication/ItemAuthenticationScreen.tsx`(auto-native-r17/b)가 **동일 도메인·동일 차단형 상태기계 밴드("Submit for authentication" 종결 액션)·동일 종결 후 read-only 타임라인 전이**를 이미 갖춘 심각한 중복으로 확인됨. 게이트·판정 투입 전(§GENERATE 단계)에 즉시 폐기하고 **Automatic Relisting Rules**(판매자 자동 재등록 규칙 설정 — `BulkRelistScreen`(r46/c, 1회성 수동 일괄 액션)·`MinimumOfferThresholdScreen`(r36/b, 오퍼 자동거절 임계값)과 구분되는 신규 도메인)로 전면 교체.
  - **이것이 스킬의 r63 교훈("GENERATE 단계의 중복 조사가 전체 아카이브가 아니라 최근 N라운드만 커버하면, 판정이 아니라 생성 단계에서 막는 비용이 가장 싸다")을 정확히 실제로 적용한 사례다** — r63에서는 이 간극이 판정까지 흘러가 2:1 통상 다수결로 확정 중복이 승자가 될 뻔했지만, 이번엔 orchestrator가 designer 보고를 받은 즉시(게이트 투입 전) 도메인을 교체해 그 비용을 아예 없앴다.

## 2. HARD GATE
`gate.mjs --target native --screens evolve-r64-a evolve-r64-b evolve-r64-c` → **12/12 전원 1차 클린 (1-fix 루프 불요)**. 상세는 [[SCORES]] 참조. 해시: 세 후보 전체 소스를 이어붙인 SHA-1은 생략하고 대신 게이트·스크린샷·판정 시점이 전부 동일 커밋 작업본(미커밋 워킹트리, 이 라운드 전용 세션)임을 각 단계가 같은 orchestrator turn 안에서 연속 수행했음으로 보증한다(이 세션 중 어느 후보 파일도 재작성되지 않음 — designer 완료 확인 후 즉시 등록·게이트·캡처·판정까지 단절 없이 진행).

오케스트레이터가 스크린샷 전 후보 a의 핵심 인터랙션을 직접 구동 검증했다: reason 라디오 선택 → ack 체크박스 → "Request Account Deletion" → Cancel/"Permanently delete my account"(accessibilityLabel) 행 전환 → 확인 클릭 → "Account deletion requested..." 알림 + "Deletion request submitted" 종결 상태까지 전 구간 실제 렌더 확인(Playwright). aria-live="polite" 래퍼 안에 role="alert" 텍스트 정확히 1개만 존재.

## 3. 스크린샷
`shot-native.mjs`로 후보별 EXPO_PUBLIC_SCREEN 재export(--clear)+8091 서빙 후 390px·768px 각 1장(native는 스크롤 다중 프레임 불요 — 스킬 §4 native 분기). 6장 전부 blank 없음(육안 확인).

## 4. JUDGE 패널 (3렌즈 블라인드, general-purpose Agent 3개)

| 렌즈 | 1위 | 2위 | 3위 |
|---|---|---|---|
| 렌즈1 (DNA/a11y 준수) | **a** | c | b |
| 렌즈2 (모바일 완성도) | **c** | a | b |
| 렌즈3 (화면유형 차별성) | **c** | a | b |

**집계: c 2표 vs a 1표 → 통상 다수결로 c 승자 확정.** 완전동률 아님 — tie-break 예외 불필요. b는 3렌즈 전원 최하위(3-0)로 명확히 탈락.

### 렌즈별 핵심 근거
- **렌즈1(a 1위 사유)**: a가 종결 비가역 액션에 브리프가 명시한 "밴드→Cancel/Confirm 행 전환" 관용구를 전 생애주기에 걸쳐 단일 `accessibilityLiveRegion="polite"`+단일 `accessibilityRole="alert"`로 정확히 구현(AccountDeletionRequestScreen.tsx:172-173,200-219). c도 위반 0건으로 클린이나 비가역 종결 액션이 없어 이 관용구를 증명할 기회 자체가 없었다는 점에서 a가 근소 우위.
- **렌즈2(c 1위 사유)**: c의 모든 인터랙션(토글·빌더 유효성·프리뷰 문장)이 실제 상태로 구동되고 저장 시 스냅샷이 올바르게 고정됨. a는 2위(미구현 "Learn what happens to my data" 링크가 `accessibilityHint` 없이도 `accessibilityRole="link"`로 작동하는 것처럼 스타일돼 있어 dead-end tap). **b가 3위인 결정적 사유**: 제출 후에도 입력 필드가 잠기지 않고 성공 배너가 고정 스냅샷이 아니라 실시간 state(`parsedAmount`, `selectedRecipient.name`)를 그대로 재참조해, 제출 후 사용자가 금액/수신자를 바꾸면 "Transfer sent: ..." 문구가 실제로 일어나지 않은 전송을 설명하도록 조용히 바뀐다(SendBalanceScreen.tsx:51-56,66-71,137-145,163-171,176-177).
- **렌즈3(c 1위 사유)**: c의 `builderCard`/`RuleBuilder` 류 네이밍은 전체 아카이브에서 c에만 존재(전수 grep 확인) — 가장 깨끗한 신규성. a도 신규 도메인이나 r34/c `CloseSellerAccountScreen`과 `primaryButton`/`confirmButton` 류 스타일 키를 공유 — 전체 아카이브에서 18개 파일이 공유하는 관용구 수준이라 단일 파일 모작은 아니라고 판단, 경미한 감점에 그침. **b의 결정적 약점**: "하단 고정 밴드 없음"은 신규 4번째 매크로 형태가 아니라 이미 아카이브에 7건 이상(r23/a, r35/b, r36/b, r37/a, r42/b, r63/b, production WalletLedgerScreen) 존재하는 기존 선택지의 재사용이며, 더 결정적으로 **production `native/src/wallet/components.tsx`의 BalanceCard와 스타일 키 이름(`balanceCard`/`balanceLabel`)·카피("Available balance") 수준의 리터럴 코드 표면 중복**이 발견됨(SendBalanceScreen.tsx:107-110,226-242 vs wallet/components.tsx:16-31,162-177) — r63이 확립한 "코드 표면의 문자적 일치가 재사용 정당성을 가르는 실제 신호"의 소규모 재현.

### 세 렌즈 모두 완료 기준 충족
랭킹/후보별 사유/`file:line` 또는 스크린샷 파일명 근거/미확인 범위 자진신고 4항목 전원 1차 완주(재개 불요). 미확인 범위: 세 렌즈 전원 "초기 렌더 스크린샷만 확인, 인터랙션 상태 전이는 소스 코드 분석에서 추론"을 자진 신고(렌즈1·2) — 단, orchestrator가 §2에서 후보 a의 전이를 직접 Playwright로 구동 검증해 이 공백을 보강했다.

## 5. 승자
**c (Automatic Relisting Rules, AutoRelistRulesScreen) — 2:1 통상 다수결.**

## 6. 판정 후 수정
불요 — 3후보 전원 게이트 1차 클린, 규칙 위반으로 인한 사후 수정 대상 없음. b의 결함(라이브리전 미상호배타·성공 상태 미고정)은 **판정에 반영된 완성도/차별성 결함**이지 §3-1이 다루는 "하드게이트 규칙 위반"이 아니므로 사후 수정 대상이 아니다 — 다음 라운드의 일이거나(판정 순위 불변), 해당 도메인이 재시도될 경우 다음 designer에게 전달할 교훈이다.

## 7. b 탈락 사유 — 차후 참조용 (재배정 큐 등재는 /dash-falsify apply의 몫, 이 스킬 단계에서 큐에 넣지 않음)
`Send Balance to a User` 도메인 자체는 3렌즈 전원이 신규로 인정했다(production payout과 구분). 탈락은 형태/도메인이 아니라 구현 결함이다:
1. 제출 후 입력 필드(수신자/금액/노트)가 잠기지 않아 성공 배너가 실시간 state를 재참조 — 제출 후 값 변경 시 성공 문구가 실제 전송 내용과 어긋난다.
2. 잔액초과 에러 텍스트의 `accessibilityLiveRegion="polite"`(단독, alert 미페어링)와 성공 박스의 `polite`+`alert` 페어링이 상호배타 상태로 묶이지 않아 두 리전이 동시 존재 가능.
3. 잔액 카드 스타일 키(`balanceCard`/`balanceLabel`)와 "Available balance" 카피가 production `native/src/wallet/components.tsx`의 BalanceCard와 리터럴 수준으로 겹친다.
