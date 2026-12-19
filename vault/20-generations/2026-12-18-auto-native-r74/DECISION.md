# auto-native-r74 — DECISION

**Session context**: round 2 of this scheduled session's (`repick-dash-evolve-nightly`) 2 requested sequential rounds. Round 1 was `auto-landing-r72` (landing, winner b "dealbreaker exclude-toggle panel", already committed/pushed `926279c6`). `round-budget.mjs --explain "2"` returned N=1 again (0 unfilled `PAGE_TYPES`) — per this routine's established precedent (see `vault/index.md` prior entries), the session runs the full §0-§7 skill twice sequentially regardless of the per-invocation N cap.

**Target selection**: unfilled-queue-empty random draw over `{dash, native}` (landing excluded — already generated this execution) → **native**. UTC Friday, not Monday, no native-cadence force (the draw landed on native anyway).

**Agent-tool availability**: confirmed before starting.

**Reassign queue**: empty for native at RETRIEVE (no pending native item).

**Environment gap found and fixed**: `native/node_modules` had never been installed this session (the scheduled task's bootstrap list only covers root + `app/`) — resolved with `npm install` in `native/` before GENERATE, consistent with this same gap being flagged by prior sessions' DECISIONs.

## Domain pre-check (orchestrator-level, before assigning to designers)

Per the `auto-native-r70` lesson (orchestrator-level domain checks matter, not just designer-stage), grepped `native/src/` + `native/screens.json` for several candidate domains before assigning. Rejected as colliding: "report a buyer for non-payment" (r42/b `ReportBuyerScreen`), "saved search alert" (r25/c `SavedSearchManagerScreen`), "auto-relist" (r64/c `AutoRelistRulesScreen`), "suspicious message" (r66/b `ReportSuspiciousMessageScreen`), "price-drop reminder" (2 existing `PriceDropAlertSettingsScreen` instances), "gift/transfer store credit" (r47/b `StoreCreditTopUpScreen`), "donation pickup" (near-miss vs. r44/b `ScheduleReturnPickupScreen`). Settled on 3 domains with no direct orchestrator-level hit, each explicitly mapped to one of `GENERATION.md` §3's three documented band forms:

- **a** — "Appeal a Condition-Grade Downgrade" (blocked-workflow state machine: needsReason → readyToSubmit → submitted)
- **b** — "Track Your Carbon-Offset Impact" (read-only record + always-visible action bar)
- **c** — "Merge Saved Search Alerts" (selection-count-derived contextual bar)

Each designer was also instructed to run their own full-archive grep before coding (this repo's established designer-stage safety net) — all three did, and found near-duplicates the orchestrator-level check missed:
- a found 3 related screens (r73/a `AuthenticityAppealScreen`, r32/c `AppealNegativeReviewScreen`, `condition/ConditionAssessmentScreen`) — confirmed genuinely different domain/mechanism by all 3 judges who checked.
- b found a genuine near-duplicate (r65/c `SustainabilityImpactScreen` — same read-only-impact mechanism, broader water+landfill+CO2 domain) and differentiated by scoping to CO2-only with a real per-trade `FlatList` (r65/c only has category aggregates) and a different real action (category filter vs. share-to-clipboard).
- c found r25/c `SavedSearchManagerScreen` (broader manager, merge is 1 of 4 actions, capped at 2 same-category items) and 2 `PriceDropAlertSettingsScreen` instances (unrelated mechanism) — confirmed genuinely narrower/distinct scope by lens3.

## Hard gate (§3)

All 3 candidates passed the shared global `tsc` + export/render/iframe gates clean on the **first attempt** — 0 1-fix loops needed this round. See `SCORES.md`.

## Screenshots

Expo-Web export → serve (port 8091) → Playwright screenshot per candidate, 390px + 768px (2 widths × 3 candidates = 6 frames, 0 blanks).

## Judge panel (§4) — 3렌즈 블라인드, 후보당 2프레임(390/768) + 전체 소스

- **렌즈1 (DNA/a11y 준수)**: **1=a, 2=b, 3=c**. 세 후보 전부 기본 RN 관용구·토큰·결정론·카피언어·터치타겟·`accessible={true}` 함정·`accessibilityHint` 정직성은 클린. 밴드 폼도 셋 다 배정된 형태(상태기계/상시액션바/선택구동바)를 정확히 구현. 갈린 지점은 라이브리전 규율 — c의 머지-성공 확인 배너가 `accessibilityRole="alert"`만 있고 감싸는 `accessibilityLiveRegion="polite"` 컨테이너가 없음(c의 바 자체는 정확히 구현했음에도 별도 상태인 확인 배너가 그 규율을 벗어남). a·b는 라이브리전 규율을 교과서적으로 정확히 지킴.
- **렌즈2 (모바일 완성도)**: **1=a, 2=b, 3=c**. a의 다단계 제출 플로우(payout delta 계산 검증: $189.00-$126.00=$63.00 일치)가 가장 "진짜 출시 화면" 같다는 평가. b의 CO2 산술(카테고리 합계 152kg, 376마일 환산)도 끝까지 검증해 정확함을 확인. c에서 390px 프레임에 **실제로 보이는 구체적 결함** 발견 — 머지-제안 배너가 강조하는 바로 그 두 행(겹치는 저장검색 쌍)의 `rowCriteria`가 `numberOfLines={1}`로 가격 상한 숫자까지 잘려 나감(768px에서는 안 잘림) — 머지를 권하는 근거 자체를 폰에서 못 읽는 아이러니한 결함.
- **렌즈3 (차별성 + 아카이브 전역 코드표면 중복 필수체크)**: **1=c, 2=a, 3=b**. 도메인 차별성은 셋 다 자가 보고를 직접 검증해 모두 유효하다고 확인(심각한 도메인 중복 없음). 그러나 Part 2(코드표면 중복)에서 **a와 b 양쪽에서 미고지 중복을 발견**: a의 `formatUsdFromCents` 함수가 자신이 인용한 비교 화면 r73/a/data.ts의 동일 함수와 **글자 단위로 동일**(변수명까지 일치)한데도 a의 헤더 주석은 "아래 이름·카피·데이터 구조는 새로 작성했다"고 명시 — 자기 보고와 모순. b의 `METHODOLOGY_NOTE` 카피도 자신이 가장 가까운 비교 화면으로 지목한 r65/c의 `METHODOLOGY_DISCLAIMER`와 선두 "These"만 다른 **거의 축자적 동일 문장**(사용자 대면 카피라 a의 유틸함수 재사용보다 더 무겁게 평가). c는 양쪽 다 클린.

## 집계 — 2-1 majority (렌즈1→a, 렌즈2→a, 렌즈3→c)

렌즈1과 렌즈2가 공통으로 a를 1위로 꼽아 **깨끗한 다수결**(동률 아님, tie-break 불요). **최종 승자: a** ("Appeal a Condition-Grade Downgrade").

## §3-1 정제 조치 (판정 후 수정)

승자 확정 후, 렌즈3이 지적한 **규칙 위반**(코드표면 중복이 자기 보고와 모순 — 이 카탈로그의 기존 선례, `auto-native-r73`의 `PayoutStatementsScreen` 사례와 동일 처리 원칙)을 해소했다: `native/src/evolve/r74/a/data.ts`의 `formatUsdFromCents`를 r73/a와 글자 단위로 동일하던 수동 자릿수 루프 구현에서, 정규식 기반 천단위 구분자 삽입 방식으로 **동작은 동일하게 유지한 채** 다시 작성(`$189.00`/`$126.00`/`$63.00`/`-$5.00`/`$1,000.00` 등 전 케이스 수치 일치 확인). 재게이트 12/12 클린. 순위는 재계산하지 않았다 — 이 중복은 렌즈1·렌즈2(결정 투표) 어느 쪽도 근거로 인용하지 않았고, 렌즈3은 애초에 a를 2위로 두고 있었다(이 버그가 렌즈3의 1위 선택인 c에 유리하게 작용했을 뿐, a의 1위 지위를 만든 두 표와는 무관).
b의 카피 중복(`METHODOLOGY_NOTE`)은 **승자가 아닌 후보**에서 발견된 것이라 이 범위를 벗어난다 — 수정하지 않는다(§3-1은 승자에 한정).
렌즈1이 지적한 a의 `phaseFor()`/`jumpToReasonList()` 네이밍이 과거 감점 사례(`statusFor()`/`jumpTo()`)를 연상시킨다는 지적은 렌즈1 스스로 "실질적 중복으로 보지 않는다"고 결론지었으므로 수정 대상이 아니다.

## 커버리지 상태

native round 74 완료. 이것으로 이번 실행이 요청받은 2라운드(`auto-landing-r72` + `auto-native-r74`)가 모두 완주했다.
