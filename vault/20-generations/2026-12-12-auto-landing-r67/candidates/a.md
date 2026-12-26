# Candidate a — repick, "the shape of your budget"

**One line:** A dual-handle price-band slider that doesn't just filter a furniture-resale card rail — it redraws a live six-bucket histogram of where the matches actually cluster inside that band, and both numbers ride all the way to the closing CTA's own heading and button label.

## Composition & interaction

The route is five stacked sections on a `#0B0B0F` canvas, one accent hue (rose), one display face (`--font-display-wide`), three font weights (400/600/800). `page.tsx` holds the only piece of state — `range: [number, number]` — and derives `filtered`, `buckets`, `count` and `mid` from it with a single `useMemo` chain, threading all four down as props so no section can disagree with another about what the current band contains.

Hero is asymmetric: a 5-col left stack (eyebrow → `h1` → subhead → CTA + live count) against a 7-col right block that holds the slider, its histogram, and a horizontally-scrolling rail of compact proof cards — all inside `Hero.tsx`'s own JSX, never a sibling section. The slider is two native `<input type="range">` elements stacked on one visual track (not a custom pointer-drag implementation), so keyboard operation, touch dragging and screen-reader value announcements come from the browser; the only hand-built part is the fill bar between the handles and the arbitrary-variant thumb styling. The histogram below it divides the *current* `[min, max]` into six equal sub-ranges and counts how many of the already-filtered listings land in each — a secondary readout, never the thing being dragged.

Section 2 (`ProductPreview`) renders the same `filtered` array as full cards with a three-way sort toggle (best match / biggest discount / lowest price) and a per-card disclosure — hovering or focusing a card swaps its short blurb for the complete AI-match-reason list via opacity, with both layers absolutely stacked at a fixed height so nothing's layout shifts. Section 3 (`ValueSection`) turns the same `filtered`/`buckets` props into three derived sentences (which sub-range is densest, how many pieces clear an A/A- grade, what the average discount is) rather than making generic claims. Section 4 (`SocialProof`) is three short, specific quotes naming a dollar amount or a timeframe instead of asserting trust in the abstract. Section 5 (`ClosingCta`) prints the live `count` and `mid` in its own heading *and* its button label ("Open the 6 matches"), with a non-numeric fallback sentence if a band ever has zero matches.

Motion: hero entrance is a staggered `transform`-only slide (never opacity, so the server-rendered HTML is fully visible pre-hydration); `ValueSection`/`SocialProof`/`ClosingCta` use `whileInView` with the same transform-only technique; histogram bars animate via `scaleY`; `ProductPreview`'s grid reorders through framer's `layout` prop (FLIP, i.e. transform under the hood); a `ParallaxDots` layer behind the closing section drifts on scroll via `useTransform(scrollYProgress)`. Every motion value is gated through `useReducedMotion()` or `motion-reduce:`.

## 브리프에 없던 것

**① 어떤 지점에서 결정이 필요했는지**

1. 브리프의 "known-wrong-then-reversed" 악센트 색 공식을 내 장미색(rose) 색상에 그대로 재계산해야 했다 — 단순히 바이올렛 예시 숫자를 재사용할 수 없었다.
2. 히스토그램이 "보조 리드아웃"이어야 한다는 제약과, "장치 자체가 곧 막대그래프인" 금지 패턴 사이의 경계가 모호해서, 버킷 분할 기준(전체 도메인 vs. 현재 선택된 [min,max])을 정해야 했다.
3. Hero에 프루프 카드가 "반드시 같은 컴포넌트 안"에 있어야 한다는 요구와, Section 2 "Product preview"가 "풍부한 카드"를 따로 가져야 한다는 요구가 겹쳐서, 두 카드 레일의 역할을 어떻게 나눌지 정해야 했다.
4. SSR에서 `opacity:0`이 남으면 안 된다는 규칙과, framer-motion의 `initial`/`animate` 관례(보통 opacity로 entrance를 구현) 사이에서 실제 구현 전략을 정해야 했다.
5. 본문 줄길이 공식(0.44em/char)을 어떤 폰트 크기에 적용할지 — 섹션마다 폰트 크기가 다르므로 기준값을 정해야 했다.
6. 13개의 고정 리스팅을 어느 가격대에 분포시킬지, 그리고 기본 슬라이더 범위를 어디로 둘지(빈 결과가 하나도 안 나오면 "0건" 상태를 보여줄 수 없으므로).

**② 무엇으로 결정했는지, 그리고 ③ 왜**

1. **악센트 계산.** `#E11D48`(rose-600 계열)을 fill/border/≥24px 텍스트용 포화 악센트로, `#FDA4AF`(rose-300 계열)를 아이콘/포커스 링/작은 텍스트용 밝은 틴트로 선택했다. WCAG 상대 휘도 공식(`c_lin = ((c_s+0.055)/1.055)^2.4`, `L = 0.2126R+0.7152G+0.0722B`, `CR=(L1+0.05)/(L2+0.05)`)을 손으로 계산:
   - `#E11D48` vs 배경 `#0B0B0F` (L≈0.003448): L≈0.17348 → **CR ≈ 4.18:1** — 3:1 large-text/non-text 플로어는 통과, 4.5:1 본문 플로어는 통과 못함 → 바이올렛 레퍼런스와 동일한 패턴 확인.
   - 흰 텍스트 on `#E11D48` 필: L_white=1.0 → **CR ≈ 4.70:1** — 작은 본문 텍스트 AA(4.5:1)까지 통과 → 배지/버튼의 흰 텍스트가 안전함을 확인(이게 레퍼런스에서 "역전됐던" 가정이라 직접 검증).
   - 다크 잉크(`#18181B`, L≈0.00924) on `#E11D48`: **CR ≈ 3.77:1** — large-text 플로어만 통과, 본문은 못 통과 → 그래서 필 위에는 다크 잉크를 절대 쓰지 않고 항상 흰 텍스트를 쓰기로 결정.
   - `#FDA4AF` vs 배경: L≈0.5053 → **CR ≈ 10.39:1** — 작은 텍스트/아이콘/포커스 링에 안전하게 사용.
   - 무채색 `#A1A1AA` vs 배경: L≈0.3594 → **CR ≈ 7.66:1** — 카피션/보조 텍스트에 안전.
   - 유령 숫자/인용부호에 쓴 `#71717A`(zinc-500) vs 배경: L≈0.16727 → **CR ≈ 4.07:1** — 24px+ 데코레이션의 3:1 플로어를 넉넉히 통과하도록 zinc-600(2.54:1, 미달)을 버리고 zinc-500으로 선택.
   → 사용 한도: 포화 악센트(E11D48)는 필/보더/바/≥24px 텍스트에만, 밝은 틴트(FDA4AF)는 아이콘·포커스 링·작은 강조 텍스트에만, 둘 다 본문 단락 전체 색으로는 절대 안 씀.

2. **히스토그램 버킷 기준.** 전체 도메인($150–$2,500)이 아니라 **현재 선택된 [min, max]**를 6등분하기로 결정 — 이렇게 하면 막대그래프가 "무엇을 조작하는 장치"가 아니라 "슬라이더가 이미 좁힌 범위를 한 번 더 해부해서 보여주는 2차 리드아웃"이라는 점이 구조적으로 명확해지고, 금지된 "필터-구동 히스토그램이 주 장치인" 패턴과 확실히 구분된다.

3. **Hero vs ProductPreview 카드 역할 분리.** Hero 안에는 `variant="compact"` 카드(배지만, 상세 없음)로 가로 스크롤 레일을 넣고, Section 2에는 `variant="full"` 카드(블러브 + 호버 시 전체 매치 근거 리스트)를 넣었다. 이렇게 하면 Hero 자기 완결성 규칙("proof cards must be inside Hero's own JSX")을 문자 그대로 만족시키면서도, Section 2가 단순 반복이 아니라 "왜 이 가격대인가"를 깊게 파는 별도의 설득 표면으로 기능한다.

4. **SSR-safe 모션.** 모든 entrance/scroll-reveal 애니메이션에서 `opacity`를 완전히 배제하고 `transform`(주로 `translateY`)만 사용하기로 결정했다. `initial={reduceMotion ? false : {y: N}}`는 서버에서 `reduceMotion`이 `null`(falsy)이라도 opacity가 아닌 offset만 적용되므로, 모션이 전혀 돌지 않는 환경(no-JS, pre-hydration, reduced-motion)에서도 헤드라인·CTA·카피가 처음부터 완전히 보인다 — 단지 10–16px 아래에서 올라오는 애니메이션 하나를 못 볼 뿐, 텍스트 자체가 숨겨지는 일은 없다.

5. **줄길이 계산.** 본문 단락 대부분을 16px로 통일하고, `70 × 0.44 × 16 = 492.8px → 493px`를 상한으로 고정했다(Hero 서브헤드, ProductPreview 인트로, ClosingCta 바디에 `max-w-[493px]` 적용). `ch` 단위는 전혀 쓰지 않았다. ValueSection/SocialProof의 3열 컬럼 본문은 14.5–15px이지만 `max-w-6xl` 그리드 안에서 컬럼 자체 폭(~360px)이 이미 70자 상한보다 좁아 별도 제약이 필요 없었다(짧은 줄은 브리프상 허용).

6. **데이터셋 가격 분포.** 13개 리스팅을 $150–$2,400에 걸쳐 배치하고 기본 범위를 `[420, 1150]`으로 잡아 기본 상태에서 6건이 매치되도록 했다(0건 상태는 UI가 존재하지만 기본값으로는 드러나지 않게). 가전이 아닌 **중고 가구**로 버티컬을 잡은 이유는 동일 카탈로그 내 다른 회차에서 카메라 장비 버티컬이 이미 쓰인 것을 피하고, 가격대가 자연스럽게 넓게 퍼지는(의자 $150 ~ 라운지체어 $2,400) 품목이라 "예산에는 모양이 있다"는 헤드라인 주장이 데이터로 바로 증명되기 때문이다.
