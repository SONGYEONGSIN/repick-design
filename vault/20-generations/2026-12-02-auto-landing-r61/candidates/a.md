# Candidate a — "Protect Bundle" (Non-monotonic coverage stacker)

Three independent boolean add-ons — Shield Guard ($14, drop/screen coverage), Battery Plus ($10,
one free swap), Buyback Lock ($12, 12-month resale price lock) — feed a single `computeBundleTotal`
function. Its only special-case rule is literal, traceable code: `pairActive = toggles.shield &&
toggles.buyback`, and when true a named "Protection Pair discount" (−$8) is subtracted from the
summed subtotal. Starting from the default state (Shield Guard alone, $14/mo), switching on Buyback
Lock — listed at $12 — only raises the total by $4, because the $8 discount it simultaneously
unlocks eats most of its own listed price; this is the required non-monotonic jump, and it is
visible, not asserted. Both required representations read the exact same `breakdown` object: an
itemized `<dl>` receipt (grid-templated so `dt`/`dd` stay direct children, never wrapped — see gap
#4) and a horizontal bar whose SOLID width is `total/MAX_TOTAL` and whose total extent (solid +
diagonal-hatched "waived" notch) is `subtotal/MAX_TOTAL`, so the discount visibly shortens the
billed portion of the bar, not just a caption. The device is rendered twice — compact inside the
Hero (hero-fold rule #1), full-size inside the "Value" section's third pillar — from one
`BundleProvider` context, and the closing CTA's recap sentence reads `useBundle().breakdown` live,
so a different toggle state changes the number at the bottom of the page too.

Theme/accent/face: light (pure white / `zinc-50`) / emerald (`#059669` base,
`#047857` tint) / `--font-display-grotesk` on the Hero `h1` and nav wordmark only.

## Accent contrast math (required)

Base accent `emerald-600 #059669` — relative luminance L = 0.2287.

- **Emerald-600 vs white (`#FFFFFF`, L = 1.0): 3.76:1.** Passes large-text/UI (≥3:1), fails
  small-text AA (4.5:1) — same shape of result as the DNA doc's base-purple example, just against a
  light surface instead of a dark one.
- **Emerald-600 vs `zinc-50` (`#FAFAFA`, L ≈ 0.9559): 3.61:1.** Same story, slightly lower since
  `zinc-50` is marginally darker than pure white.
- **White text on an emerald-600 fill: 3.76:1** (same pair of colors as above — contrast is
  symmetric). This **fails** AA for normal-size button/chip text, which is the opposite of what the
  brief's phrasing assumes ("white… if it clears 4.5:1") — it does not, here.
- **Dark-ink (`zinc-900 #18181B`, L = 0.00929) text on an emerald-600 fill: 4.70:1.** This
  **passes** AA at any text size — the actual safe combination for this hue, found by doing the
  check the brief asked for rather than assuming the usual white-on-accent default. Every
  emerald-600-filled button/chip/toggle on this page uses `text-zinc-900`, not white, as a result.
- **Tint `emerald-700 #047857` (L = 0.1417) vs white: 5.48:1** — clears 4.5:1, so this is the color
  used for small text/icons under 24px (discount line in the receipt, focus-ring color, eyebrow
  label, match-score badge text) and for the hover state fill where text switches to white
  (white-on-emerald-700 = 5.48:1, also passes).
- **Emerald-700 vs `zinc-50`: 5.25:1** — same margin, confirms the tint is safe on both page
  surfaces used.

Focus rings use `outline-emerald-700` (or `outline-white` on the one dark `zinc-900` closing
section) with `outline-offset-2`, which places the ring over the surrounding page background, not
over the element's own fill — so the ring's contrast is always measured against the page bg, never
against the emerald-600 button fill it would otherwise nearly disappear into (emerald-700 vs
emerald-600 alone is only ~1.45:1).

## Body-width character calculation

Pretendard-mixed average glyph width ≈ 0.44em, `charsPerLine = containerWidthPx / (0.44 × fontSizePx)`:

- Hero subhead: `max-w-[30rem]` (480px) at 17px → 480 / (0.44×17) = 480/7.48 ≈ **64 chars/line**.
- Value-split pillar paragraphs: `max-w-[26rem]` (416px) at 14px (`text-sm`) → 416/(0.44×14) =
  416/6.16 ≈ **67.5 chars/line**.
- Product Preview intro paragraph: `max-w-[30rem]` (480px) at 16px (`text-base`) → 480/7.04 ≈
  **68 chars/line**.

All three land under the 75-char ceiling and close to the ~70-char target.

## 브리프에 없던 것

1. **무엇을 정해야 했나**: 번들 가격·할인액의 실제 숫자.
   **무엇으로 정했나**: Shield Guard $14 / Battery Plus $10 / Buyback Lock $12, Protection Pair
   할인 −$8.
   **왜**: 임의(arbitrary) — 브리프는 메커니즘만 요구했지 금액은 지정하지 않았다. $8 할인을
   골랐을 때 "Shield만 켠 상태(①$14)에서 Buyback($12 표시가)을 추가"하면 총액이 $18(+$4)이 되어,
   листed 가격보다 눈에 띄게 작게 오르는 것이 한눈에 보이도록 숫자를 역산했다.

2. **무엇을 정해야 했나**: 기본 토글 상태를 페어 할인이 이미 켜진 상태로 할지, 단일 항목만 켠
   상태로 할지.
   **무엇으로 정했나**: Shield Guard 단독 ON (Battery/Buyback OFF).
   **왜**: 데모 가독성 — 할인이 이미 적용된 상태로 시작하면 "비선형성"이 로드 시점에 매몰되어
   안 보인다. 단일 항목에서 시작해야 사용자가 Buyback을 추가로 켜는 순간 "+$12인데 총액은
   +$4만 올랐다"는 비선형 점프를 직접 목격한다. 폴드 규칙 #5(초기값 비어있지 않음)도 동시에
   만족한다.

3. **무엇을 정해야 했나**: 막대의 "할인이 총 너비에 반영된다"를 구현하는 구체적 시각 기법.
   **무엇으로 정했나**: solid 채움(너비 = total/MAX_TOTAL) 뒤에 해칭된 "waived" 노치를
   총액 지점부터 sticker 지점까지 겹쳐 그린다 — 막대의 "청구되는 끝"과 "원래 끝"이 모두 같은
   막대 위에서 보인다.
   **왜**: 다른 표현 방식(텍스트 캡션만 바꾸기)은 브리프가 명시적으로 금지한 "텍스트만 바뀌는"
   패턴이 되므로, 폭 자체가 줄어드는 시각을 고안했다.

4. **무엇을 정해야 했나**: 영수증을 `dl`/`dt`/`dd`로 마크업할 때 각 행(label+price)을 감싸는
   wrapper를 둘지.
   **무엇으로 정했나**: wrapper 없이 `dl`에 `grid-cols-[1fr_auto]`를 걸어 dt/dd가 dl의 **직계
   자식**으로 남게 하고, CSS grid auto-flow로 행을 구성한다.
   **왜**: [[page-brief-core]] §1의 `definition-list` 승격 하드페일 이력(`dl > div` 금지,
   2026-08-14 `ig1` 사례)과 동일한 함정이라, 처음부터 그 실패를 피하는 마크업으로 설계했다.

5. **무엇을 정해야 했나**: 토글 ON 상태(emerald-600 채움)의 텍스트 색 — 브리프는 "white가
   4.5:1을 넘으면 white, 아니면 large text에서만 dark ink 안전"이라고 가정하지만 실측하라고
   명시했다.
   **무엇으로 정했나**: 실측 결과 white-on-emerald-600은 3.76:1로 탈락, dark-ink
   (`zinc-900`)-on-emerald-600은 4.70:1로 통과 — 브리프의 기본 가정과 반대 방향의 결과라서,
   이 색상 조합 전체(토글·버튼·칩 채움)에 **dark-ink 텍스트**를 쓰기로 했다. white 텍스트는
   `emerald-700` hover 채움에서만 쓴다(5.48:1).
   **왜**: 위 계산 그 자체가 근거 — "확인하지 말고 가정하지 말라"는 브리프 지시를 따른 결과다.

6. **무엇을 정해야 했나**: 브리프에 명시되지 않았지만 [[page-brief-core]] 승격 감사 목록에
   있는 `skip-link`.
   **무엇으로 정했나**: `#main-content`로 가는 `sr-only focus:not-sr-only` 스킵 링크를
   페이지 최상단에 추가.
   **왜**: 코어 문서(§1 표)가 이 감사를 하드페일로 명시하는데 이 라운드 브리프는 언급하지
   않았다 — 코어가 우선한다.

7. **무엇을 정해야 했나**: 모바일 2-up 컴팩트 상품 카드에서 뱃지 텍스트("Grade A — Like new")가
   ~75px 셀에서 줄바꿈되는 문제.
   **무엇으로 정했나**: `compact` variant에서만 그레이드 문자열의 em-dash 이후 서브클로즈를
   잘라 "Grade A"만 표시 — `full` variant는 전체 문구 유지.
   **왜**: 폴드 규칙 #7(모바일 카드 이미지/뱃지 예산)과 같은 이유로, 뱃지가 두 줄로 깨지면
   컴팩트 카드 2장이 Hero 폴드 예산을 넘길 위험이 있어 variant별로 문구 길이를 분리했다.

8. **무엇을 정해야 했나**: `--font-display-grotesk`를 Hero `h1` 외에 다른 section `h2`에도
   적용할지 (흔한 랜딩 관행은 모든 주요 헤딩에 디스플레이 폰트를 쓴다).
   **무엇으로 정했나**: Hero의 `h1`과 nav 워드마크에만 한정, 나머지 `h2`/`h3`는 전부
   `--font-sans`(Pretendard) 유지.
   **왜**: 브리프 문구 "headline/wordmark only"를 글자 그대로 좁게 해석 — 이번 라운드의
   소프트 회피축(`--font-display-mono` 과다 재사용)과 같은 정신으로, 디스플레이 폰트 노출을
   최소로 눌렀다.

9. **무엇을 정해야 했나**: Value 섹션 "3분할"에서 디바이스가 아닌 나머지 두 기둥의 주제.
   **무엇으로 정했나**: "손으로 그레이딩"(조건 등급의 근거)과 "소매가 대비 가격"(매치%·할인%
   뱃지의 근거) — Product Preview에서 이미 보여준 뱃지 주장들을 뒷받침하는 설명으로 채웠다.
   **왜**: 브리프가 두 기둥의 주제를 지정하지 않아서, 완전히 새 주장을 추가하는 대신 이미
   화면에 보인 뱃지(매치%·그레이드·인증·할인%)의 근거를 설명하는 쪽을 택해 정보가 늘어나지
   않게 했다.

10. **무엇을 정해야 했나**: 상품 사진 3장의 구체적 URL — picsum 등 랜덤 시드 서비스는 금지라서
    Unsplash의 고정 photo-id를 써야 한다.
    **무엇으로 정했나**: 스마트폰/노트북/이어버드 각각 카테고리에 맞는 고정 photo-id 3개
    (`images.unsplash.com`, `next.config.ts`에 이미 허용된 호스트).
    **왜**: [[page-brief-core]] §3의 "무작위 이미지 서비스 금지, 내용이 정해진 고정 이미지"
    규칙을 지키기 위함 — 시드가 아니라 내용(카테고리 일치)을 직접 골랐다.
