# auto-native-r64 — SCORES

Target: native. Round: auto-native-r64. Date: 2026-11-30.

## Hard gate (gate.mjs --target native --screens evolve-r64-a evolve-r64-b evolve-r64-c)

| screen | tsc | export | render | iframe |
|---|---|---|---|---|
| evolve-r64-a (AccountDeletionRequestScreen) | pass | pass | pass | pass |
| evolve-r64-b (SendBalanceScreen) | pass | pass | pass | pass |
| evolve-r64-c (AutoRelistRulesScreen) | pass | pass | pass | pass |

12/12 pass, 1차 클린 (1-fix 불요). PW_CHROMIUM_PATH 환경변수를 /opt/pw-browsers/chromium 으로 지정해야 render/iframe 게이트가 통과한다 — 이 샌드박스는 Playwright 기본 headless-shell 바이너리가 설치돼 있지 않고 전체 chromium만 있다(환경 고유, 스킬 불변).

## 오케스트레이터 직접 인터랙션 검증 (스크린샷 전)
- 후보 a (AccountDeletionRequestScreen): reason 라디오 선택 → ack 체크박스 → "Request Account Deletion" → Cancel/"Permanently delete my account"(accessibilityLabel) 행 전환 → 확인 클릭 → "Account deletion requested..." 알림 + "Deletion request submitted" 종결 상태까지 전 구간 실제 구동 확인. aria-live="polite" 래퍼 안에 role="alert" 텍스트 정확히 1개만 존재(중복 리전 없음).

## JUDGE 집계

| 렌즈 | 1위 | 2위 | 3위 |
|---|---|---|---|
| 렌즈1 (DNA/a11y) | a | c | b |
| 렌즈2 (모바일 완성도) | c | a | b |
| 렌즈3 (화면유형 차별성) | c | a | b |

승자: **c** (2:1 통상 다수결). 상세 근거는 [[DECISION]] §4.
