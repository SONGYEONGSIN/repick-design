# auto-native-r75 — SCORES

환경 노트: `native/node_modules`가 이 세션 부트스트랩에서 설치되지 않은 상태였다(루트·`app`만 설치됨) — 최초 전역 `tsc` 실행이 `expo/tsconfig.base`를 못 찾아 전 파일 10,022건 에러로 쏟아졌다. `cd native && npm install` 실행 후 재게이트하여 정상 범위의 에러만 남았다(이 환경의 1회성 부트스트랩 간극, 스킬 밖 조치로 기록).

| candidate | 화면 | tsc | export | render | iframe | 결과 |
|---|---|---|---|---|---|---|
| a — Request extra verification before you buy | `evolve-r75-a` | pass | pass | pass | pass | **생존 (1차 클린, b의 전역 tsc 에러로 인한 `blockedBy` 대기 — 자기 귀책 아님, 1-fix 기회 미소모)** |
| b — Instant Payout Advance | `evolve-r75-b` | **1차 실패**(TS2769 ×2, `InstantPayoutAdvanceScreen.tsx:216-217` — `width`/`left` 스타일에 들어가는 퍼센트 문자열이 `string`으로 추론돼 RN `DimensionValue`와 불일치) → 1-fix(두 변수에 `` `${number}%` `` 템플릿 리터럴 타입 명시, 로직 불변) → 재게이트 클린 | pass | pass | pass | **생존 (1-fix 후 클린)** |
| c — Transfer listing ownership | `evolve-r75-c` | pass | pass | pass | pass | **생존 (1차 클린, b의 전역 tsc 에러로 인한 `blockedBy` 대기 — 자기 귀책 아님, 1-fix 기회 미소모)** |

모든 후보 생존. 3후보 모두 judge 패널로 진행.
