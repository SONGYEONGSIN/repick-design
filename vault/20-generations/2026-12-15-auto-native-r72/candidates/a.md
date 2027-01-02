# auto-native-r72 · candidate a — ConfirmShippingAddressScreen

## Concept

A one-screen, ship-time decision point for a seller who is about to ship an order whose
buyer-entered address failed the carrier's address-verification check. The screen shows
the address exactly as the buyer entered it alongside the carrier-suggested standardized
correction (street, unit, and ZIP differ — a real mismatch, not a cosmetic formatting
nit), with the differing fields called out both visually (accent color) and in plain text
("(entered: …)") so the difference doesn't rely on color alone. A permanently-mounted
bottom strip carries the decision: "Request Correction" (the safe default — settles
immediately, asks the buyer to fix their address, never ships) and "Ship Anyway" (the
destructive path). Per GENERATION.md §3's r13/a precedent, pressing "Ship Anyway" does not
ship anything by itself — it flips the strip in place into a Cancel / Ship Anyway
two-button confirmation row inside the same `accessibilityLiveRegion="polite"` container,
and only the second tap actually commits. Both terminal outcomes freeze a snapshot of the
address used into state at the moment of commit, and the outcome text reads only from that
frozen snapshot. Exactly one sentence carries `accessibilityRole="alert"` at a time: the
confirmation question on flip, or the outcome headline once settled.

## Check string

`Address Verification Mismatch`

(rendered as the screen's `<Text accessibilityRole="header">` heading, exact and stable)

## 브리프에 없던 것

1. **무엇을 정해야 했나**: "Cancel"이라는 두 버튼 행의 라벨이 실제로 무엇을 취소하는지 —
   주문 자체를 취소하는 것인지, 단지 "Ship Anyway" 진입을 취소(철회)하는 것인지.
   **무엇으로 정했나**: 후자 — `Cancel`은 확인 행에서만 등장하고, 눌리면 `awaiting-decision`
   단계로 되돌아갈 뿐 주문·배송 자체에는 아무 영향이 없다. **왜**: 브리프의 r13/a 설명이
   "밴드 자신을 Cancel/Confirm 두 버튼 행으로 전환"이라고만 했지 Cancel의 범위를 정의하지
   않았고, 파괴적 확인 패턴에서 Cancel은 일반적으로 "그 확인 단계를 취소"하는 것이지 더
   상위의 작업을 취소하는 게 아니라고 판단함 (환불/출금류 확인 다이얼로그의 통상 관용구).
2. **무엇을 정해야 했나**: "Request Correction"(안전한 기본 경로)도 확인이 필요한지, 아니면
   즉시 확정해도 되는지. **무엇으로 정했나**: 즉시 확정(추가 확인 없음). **왜**: §3 본문이
   "파괴적 행동"에만 Cancel/Confirm 두 버튼 전환을 요구하고, Request Correction은 주문을
   되돌릴 수 없게 만들지 않는 안전한 기본값이라 destructive가 아니라고 해석함. 또한 브리프가
   "결정은 이진적이고 즉시"라고 명시했으므로 안전한 경로까지 이중 확인으로 늘리면 그 지시와
   충돌한다고 봄.
3. **무엇을 정해야 했나**: 더미 주소 불일치의 구체적 내용(어떤 필드가 왜 달라지는지).
   **무엇으로 정했나**: street(도로 표기/방향 보정: "Halsted Ave" → "N Halsted St"), unit
   ("Apt 4" → "Apt 4B"), zip("60608" → "60614-1532") 세 필드를 동시에 다르게 설정. **왜**:
   브리프가 예시로 든 "오타난 유닛 번호"나 "주소 표준화 불일치" 둘 다를 포함시켜, 단순 포맷
   차이가 아니라 실제로 다른 곳에 배송될 수 있는 ZIP 변경까지 넣어 이 결정이 가벼운 확인이
   아니라 진짜 리스크가 있는 선택임을 보이게 함 (임의 결정, 고정값).
4. **무엇을 정해야 했나**: "Ship Anyway"의 1차 버튼(확인 전 단계)과 2차 버튼(최종 커밋)을
   시각적으로 어떻게 구분할지. **무엇으로 정했나**: 1차는 outline 스타일(`tokens.color.warning`
   테두리, 흰 배경), 2차(`finalizeShipButton`)는 solid `tokens.color.danger` 배경. **왜**:
   토큰에 이미 warning/danger 역할이 정의돼 있고(§2 "토큰에 없으면 먼저 추가"), 되돌릴 수
   없는 최종 커밋만 danger 색으로 강조해 "아직 커밋 전"과 "이제 진짜 커밋"을 색으로도
   구분하는 편이 사용자 실수를 줄인다고 판단함 (임의 결정, GENERATION.md가 색 배정까지
   지정하지 않음).

## 중복 확인을 위해 grep 한 화면들

- `bandBlocked|bandReady|bandConfirm|bandCancel|ConfirmShipping|ShippingAddress` → 매치
  없음 (단, 파일/폴더명 "ShippingAddress"류는 이번에 새로 만든 것들만 해당).
- `address|Address` (전체 소스) → `SavedAddressesScreen`(r29/c, r34/b, r63/a) 세 벌만
  발견. 모두 계정 주소록(저장/삭제/기본 주소 지정) 화면으로, 본 화면의 "주문 1건의
  배송 시점 1회성 결정"과 도메인이 겹치지 않음을 확인. 특히 r63/a는 삭제 확인을 **행
  단위** Cancel/Confirm 플립으로 처리하는 반면, 본 화면은 **화면 전체의 밴드 1개**를
  쓰는 점에서도 구조가 다름.
- `decisionBand` → `r36/c/ReturnInspectionDecisionScreen.tsx`에서 이미 사용 중이라
  해당 이름은 피하고 `actionStrip`으로 변경.
- `confirmCancelButton`/`confirmCancelButtonText` → `r65/b`, `r35/b`에서 이미 사용
  중이라 피하고 `backOutButton`/`backOutButtonText`로 변경.
- `actionStrip|carrierNotice|correctionButton|confirmFinalButton|settledPanel|changedTag`,
  `backOutButton|finalizeShipButton`, `AddressMismatch|standardiz|AVS` → 전부 매치 없음
  (최종적으로 채택한 스타일 키·핸들러 이름들의 충돌 없음을 확인).
