# Candidate b — Instant Payout Advance

## Concept

One-line: `InstantPayoutAdvanceScreen` lets a seller trade part of their fixed $1,240.00 pending
payout (scheduled to settle December 24, 2026) for cash today, via a draggable 4-stop speed
slider — Today / Tomorrow / In 2 days / In 3 days — that recomputes the fee ($) and net advance
amount live from a fixed basis-point fee schedule (6.50% / 4.50% / 2.75% / 1.25%), with an explicit
Cancel/Confirm-shaped band step before the advance is actually sent.

## Render-check string

`"Instant Payout Advance"` — the screen's `<Text accessibilityRole="header">` title text.

## Export

Named export `InstantPayoutAdvanceScreen` (also re-exported as `default`) from
`native/src/evolve/r75/b/InstantPayoutAdvanceScreen.tsx`. Fixed data/helpers live in the sibling
`native/src/evolve/r75/b/data.ts`.

## Duplication self-check (run before finalizing)

Grepped `native/src/evolve/` and `native/src/` (case-insensitive) for `payout`, `advance`, `fee`,
`cash.?out`, `instant`. 130 files matched the word-level search; I read the four closest-NAMED
candidates in full or near-full before writing any code of my own:

1. **`native/src/payout/PayoutScreen.tsx`** ("Withdraw funds"). Moves an *already-cleared*
   available balance to a bank account. Amount is chosen via preset chips + a `TextInput`
   (`amountText`, `balance`, `stage: "form"|"confirm"|"processing"|"done"`), fee is always $0, and
   there is no pending-vs-now tradeoff at all — the only variable is *how much*, never *how fast*.
   My screen has no `TextInput`, no amount-entry chips, and no processing/timeout stage; its one
   control is a continuous-drag speed slider over a fixed 4-tier table, and the dollar amount is
   never player-chosen, only the timing is. State shape differs completely: `PayoutScreen` keys off
   `amountText`/`confirmedAmount`; mine keys off `index` (a position in `SPEED_TIERS`) and a 3-value
   `phase`. The only intentional *similarity* is the catalog-wide bottom-band Cancel/Confirm idiom
   itself, which is the point of reusing it, not an accident.
2. **`native/src/evolve/r73/c/PayoutStatementsScreen.tsx`** ("Payout Statements"). A read-only
   history of settlements that already happened — `FlatList` of past periods, expandable fee
   breakdown per row, a download action. No pending balance, no control, nothing to decide. My
   screen has exactly one still-pending payout and a live control over it; there's no overlap in
   mechanic, and I did not reuse its `MetricCell`/`BreakdownLine` sub-component shapes.
3. **`native/src/evolve/r47/a/InstantTradeInScreen.tsx`** ("Get Your Instant Trade-In Offer") — the
   closest in *spirit* (an "instant" number that only becomes real once you interact) and the one
   most worth being paranoid about per the round brief. It computes ONE buyback offer for an ITEM
   from an answers-map (`Partial<Record<string,string>>`) walked through a `FlatList` of condition
   questions, with a `blocked → primed → offered → accepted/declined` phase machine driven by
   *which questions are still unanswered*. There is no balance, no fee, no speed concept, and no
   slider — its "control" is radio-style option chips per question. My phase machine is only 3
   values (`deciding/confirming/confirmed`) driven by a *single already-fully-specified* slider
   value, not by completing a checklist; my only list-like UI is 4 tappable stop labels under the
   slider, not a `FlatList` of questions. I did not reuse its `offerBand*`/`questionRow*`/
   `optionChip*` style-key names or its `AccessibilityInfo.setAccessibilityFocus` jump-to-row
   mechanism — I have no multi-row list to jump within.
4. **`native/src/evolve/r36/a/SellerPayoutHoldReviewScreen.tsx`** ("Seller Payout Hold Review") —
   named closely enough to open. It's a blocked-workflow band over a *list of unmet requirements*
   gating a payout *release* (nothing to do with speed or fee), with a `statusById` map and a
   spotlight/jump-to-row cue timer. No tradeoff, no fee math, no slider. Confirmed no shared code
   shape beyond the generic "band at the bottom" idiom.

I did not find any existing screen that lets a seller choose an advance *speed* against a pending
payout and see the fee/net recompute live — this mechanic does not already exist in the catalog.

## Touch-target / hitSlop arithmetic

No `hitSlop` is used anywhere in this screen — every Pressable is sized to meet 44×44pt on its own
box, so there's no hitSlop arithmetic to do:

- Speed-stop `Pressable`s (`stopItem`): `minWidth: 44, minHeight: 44` directly.
- Slower/Faster stepper `Pressable`s (`stepperButton`): `minWidth: 44, minHeight: 44` directly.
- Band CTA buttons (`bandButtonSolid`/`bandButtonOutline`/`bandButtonDone`): `minHeight: 48`, and
  each sits either full-width or as one of two `flex: 1` buttons in a row — on any phone-width
  screen (≥320pt) minus the 20pt (`space(5)`) side gutters and a 12pt (`space(3)`) gap, each half is
  comfortably >44pt wide.
- The slider track touch surface itself (the `View` carrying `panHandlers`) is `height: 44` so the
  whole draggable strip, not just the 6px visual bar, is a full 44pt-tall hit area.

## 브리프에 없던 것

1. **무엇을 결정해야 했나:** 속도 컨트롤을 연속 드래그 슬라이더로 할지, 이산적인 몇 개의 선택지
   (칩/세그먼트)로 할지 — 브리프가 둘 다 허용("a slider or a small set of discrete speed-tier
   choices — your call").
   **무엇을 결정했나:** 드래그 가능한 트랙+섬(thumb)으로 구현하되, 내부적으로는 4개의 고정된
   정류장(stop)에만 스냅하는 "이산적 슬라이더" — 연속적인 드래그 느낌과 이산적 요금 체계를 동시에
   만족.
   **왜:** 연속 슬라이더처럼 보이게 하면서도 요금표가 실제로는 4단계 고정 테이블이라는 점을
   숨기지 않는 편이, "연속 슬라이더인데 사실 숨겨진 임계값에서 요금이 뚝뚝 끊기는" 혼란보다
   정직하다고 판단. 동시에 브리프가 명시한 "두 개의 평범한 증가/감소 Pressable 버튼으로도 조작
   가능해야 한다"는 요구를 이산적 구조 덕분에 자연스럽게 만족시킬 수 있었다(모든 상태 전이가
   정확히 하나의 정류장 이동이므로).

2. **무엇을 결정해야 했나:** 라이브 리전 알림(`accessibilityRole="alert"`)을 "매 렌더마다
   과다 발화"하지 않도록 언제 텍스트를 바꿀지 — 브리프가 "타이어 경계를 넘을 때만" 알리라고
   명시했지만, 내 컨트롤은 이산적이라 "모든 선택 변경"이 곧 "요금 등급 경계를 넘는 것"이기도 하다.
   **무엇을 결정했나:** 별도의 `useState`/타이머 기반 announcement 버퍼(예: r73/c의 패턴)를
   쓰지 않고, `bandStatusText()`를 `(phase, index)`의 순수 함수로 두어 — 텍스트 내용 자체가 실제로
   달라질 때만 RN의 라이브 리전이 재발화하도록 맡겼다.
   **왜:** 이 컨트롤에서는 "선택이 바뀌었다"와 "요금 등급 경계를 넘었다"가 논리적으로 동치이므로,
   더 단순한 파생값 패턴이 과다 발화 방지 요구를 추가 상태 없이 이미 만족시킨다. 불필요한 타이머/
   상태를 더하는 건 과잉 설계라고 판단.

3. **무엇을 결정해야 했나:** 기본 선택값(화면 로드 시 슬라이더가 어디서 시작할지) — 가장 빠른/
   비싼 옵션, 가장 느린/싼 옵션, 혹은 중간 중 어디.
   **무엇을 결정했나:** 가장 느리고 가장 싼 옵션("In 3 days", 1.25% 수수료)을 기본값으로.
   **왜:** 판매자를 가장 비싼 옵션에 기본값으로 고정시키는 것은 이 돈 관련 화면에서 다크패턴에
   가깝다고 판단했고, 가장 싼 옵션에서 시작해 판매자가 "더 빨리 받으려면 무엇을 포기해야 하는지"를
   능동적으로 드래그해 발견하게 하는 편이 요금-속도 트레이드오프를 더 정직하게 가르친다.

4. **무엇을 결정해야 했나:** confirmed(이미 전송됨) 상태 이후에 "다시 시작"/되돌리기 링크를 둘지
   — 이 카탈로그의 다른 화면들(`InstantTradeInScreen`의 "Start over", `PayoutStatementsScreen`의
   재다운로드)은 종종 데모 편의상 리셋 링크를 둔다.
   **무엇을 결정했나:** 두지 않았다 — confirmed 카드는 완전한 종단 상태이고, 밴드도 더 이상 어떤
   버튼도 없는 정적 "Advance sent" 표시로 바뀐다.
   **왜:** 이 화면은 브리프가 명시적으로 "실제 금전적 커밋", "파괴적/비가역적 액션 패턴에 준하는
   무게"를 요구한 화면이다. 전송 후 같은 버튼이나 리셋 링크를 남겨두면 "되돌릴 수 있을 것 같은"
   인상을 줘 그 무게감을 희석시킨다고 판단해, 다른 화면들의 데모 편의 관례를 이 화면에는 의도적으로
   적용하지 않았다.

5. **무엇을 결정해야 했나:** 요금 숫자의 색상 — 브리프가 "fee를 빨간색만으로, advance를
   초록색만으로 표시하지 말 것"을 명시적으로 경고.
   **무엇을 결정했나:** 요금 줄(`readoutFeeLine`)은 `tokens.color.ink2`(중립 잉크)로, 순금액
   헤드라인은 `tokens.color.ink`로 — `danger`/`success` 토큰을 전혀 쓰지 않고, 대신 "− $X fee
   (Y%)"라는 명시적 텍스트와 마이너스 기호로 의미를 전달. 슬라이더의 채워진 트랙/섬/선택된
   정류장 강조에만 `tokens.color.accent`를 썼다(단일 강조색 원칙).
   **왜:** 브리프와 저장소 DNA 둘 다 "색만으로 신호를 주지 말 것"과 "단일 강조색 외 색을 트레이드
   오프 시각화의 두 번째 강조색으로 쓰지 말 것"을 직접 요구했다 — 임의 선택이 아니라 직접 반영.
