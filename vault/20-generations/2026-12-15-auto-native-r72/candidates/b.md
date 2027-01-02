# r72/b — Refund an Unused Shipping Label

## Concept

A seller-facing screen for requesting a carrier refund on a shipping label
they bought through repick's carrier integration but never used — the sale
fell through, or they printed the wrong size/service. The top of the screen
is a `FlatList` of the seller's unused labels (item, order, carrier/service,
cost, purchase date, and a colored status pill); tapping a row selects it.
The bottom is a persistent status strip whose content is a genuine state
machine driven by that label's (fixed, deterministic) carrier scan-status:
`awaitingCheck` → tapping reveals the carrier's scan result for that label →
either `eligible` (not yet scanned, "Request refund" is offered and freezes
into terminal `requested` on tap) or a dead end — `scannedBlock` (already
scanned into the carrier's network) or `windowBlock` (refund window expired)
— each of which states the reason as a sentence and, on tap, advances
selection to the next label that still needs a decision. Once every label is
settled the strip shows a non-interactive summary tally instead of a button.

## Check heading

`Refund an Unused Label` — rendered via `<Text accessibilityRole="header">` as
the screen's top heading, exactly as it appears in the component.

## 브리프에 없던 것

1. **무엇**: 환불 가능 기간(window)의 구체적 일수.
   **결정**: USPS 라벨은 30일, 예시 중 하나는 UPS Ground 30일로 통일(실제 UPS
   정책은 다르지만 더미 데이터 단순화를 위해 동일 상수 사용).
   **이유**: 브리프는 "carrier별로 윈도우가 다르고 그 창 안에서만 가능"이라고만
   말했지 숫자를 주지 않았다. 결정론적 더미 데이터를 만들려면 고정된 일수가
   필요했고, 두 개의 서로 다른 dead-end 사유(이미 스캔됨 / 창 만료됨)를 모두
   보여주려면 최소 하나는 `daysSincePurchase > refundWindowDays`가 되는 레코드가
   필요했다.

2. **무엇**: "체크" 단계의 존재 자체 (awaitingCheck 상태).
   **결정**: 모든 라벨이 처음엔 "탭해서 스캔 상태 확인"부터 시작하고, 실제
   결과(이미 알고 있는 결정론적 값)는 탭 전까지 숨긴다.
   **이유**: 브리프가 명시적으로 "waiting/polling-style 이지만 결정론적으로
   렌더 — 진짜 폴링은 없고 라벨마다 고정된 초기 상태"라고 요구했다. 실제
   네트워크 호출이나 타이머 없이 이 요구를 만족시키는 가장 정직한 방법은
   "결과는 이미 데이터에 고정돼 있지만 사용자가 한 번 확인 액션을 해야 드러난다"
   는 게이팅이라고 판단했다.

3. **무엇**: 여러 라벨이 모두 처리된 뒤의 "마무리" 상태.
   **결정**: 밴드가 사라지는 대신(§3 "할 일이 없으면 자리를 비운다"는 선택지도
   있었지만), 라이브 리전 컨테이너는 항상 마운트된 채로 두고 내용만 "N건 환불
   요청됨 · M건 환불 불가" 요약으로 바꿨다.
   **이유**: a11y 규칙("라이브 리전 컨테이너는 상시 마운트되어야 한다")과
   상태기계가 반드시 끝을 가져야 한다는 요구를 동시에 만족시키려면, 밴드를
   언마운트하기보다 "더 이상 액션이 없는 상태"로 두는 편이 더 단정했다.

## 중복 확인

`native/src/` 전체에서 아래를 grep으로 확인했다(브리프 명시대로 전체 소스는
열지 않고 grep 결과만 확인):

- **도메인 중복**: `refund|shipping label|ReturnLabel|RateCard|ShippingProtection`
  로 검색 — `ReturnShippingLabelScreen`(r38/c, 구매자 반품용), `ShippingLabelScreen`
  (r46/a, 라벨 구매 자체), `ShippingRateCardsScreen`(r33/c, 요금표),
  `ShippingProtectionClaimScreen`(r28/c, 손상/분실 보험 클레임)만 발견 — "산
  미사용 라벨 환불"을 다루는 화면은 없었다.
- **밴드 스타일 키 중복**: `bandBlocked|bandReady` 등은 `authentication/`,
  `disputes/`, `condition/`, `pickup/`(`dockBlocked/dockReady/dockDone`) 등
  최소 5개 화면에서 재사용되는 삼종 세트였고, `rail*`/`footer*`/`gate*`/`tray*`
  접두사도 각각 여러 화면에서 쓰이고 있었다. 이 화면은 `statusStrip*`
  접두사와 `awaitingCheck`/`eligible`/`scannedBlock`/`windowBlock`/`requested`
  라는, 이 카탈로그에서 grep 결과 전혀 나오지 않은 상태명을 새로 썼다
  (`labelStatus|refundPath|scanCheck` 검색도 0건).
