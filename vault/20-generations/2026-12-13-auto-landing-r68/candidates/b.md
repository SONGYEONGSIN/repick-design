# Candidate b — repick, "Two Signatures"

**One line:** A single continuous trust dial blends each listing's seller-written condition score against repick's own inspection score in real time, tipping a literal SVG balance scale and re-ranking a nine-row table while the hero, the product grid and the closing headline all read the one shared derivation — never a second, hardcoded number.

## Composition & interaction

Five sections on a `#0B0B0F` canvas, one accent hue (amber, two shades only — a saturated fill and a bright tint, never a second hue), one display face (`--font-display-mono`), exactly three rendered font weights (400/600/800). `page.tsx` holds the only state — `weight: number` (0–100) — and derives the whole page from it in one place: `enrichListings(weight)` (a `useMemo`) blends each of nine fixed listings' `sellerScore` and `verifiedScore` into a `blended` score and a letter `grade`, and `rollup(enriched)` folds that into an average, a flip count and an up/down split. Both are threaded as props into every section; nothing downstream recomputes the blend itself.

Hero is asymmetric — a 7-col left stack (eyebrow → `h1` → subhead → single CTA + live flip-count caption) against a 5-col right column, separated by a hairline border rather than a filled card panel (a deliberate departure from a bordered-panel-with-background template). That column is the hero's own proof surface: three `ProofRow` entries (match %, grade, verification badge, discount — all required fields, text-and-icon only, no photo) reordered live by a local two-way toggle ("Best match" / "Biggest discount") that re-sorts the same shared `enriched` array — a real `.sort()`, not a swap between two canned lists, and a second, independent interaction from the trust dial itself. Keeping this column photo-free was a direct application of the r60/r61 lesson: three image-based device rows would have threatened the mobile fold; three rows of inline chips do not.

Section 2 (`ProductPreview`) renders all nine listings as full `ListingCard`s, sorted by the same `sortByBlended` the ranked table uses — one sort implementation, not two that could quietly disagree. Badges sit in a `<dl>` below the image (never overlaid on it), the image itself reserved at `aspect-[4/3]` with a background color. Each card's "Why this matched" button is a real `aria-expanded` toggle that reveals the match-reason tags *and* repick's own inspection note side-by-side with the seller's claim. Section 3 (`ValueSection`) is the mechanism's home, built as three visually distinct parts: the dial + a literal balance-scale SVG (pans hang level by construction — each endpoint is trig-derived from the tilt angle and rounded to 2 decimals, then the pan itself is just that point plus a fixed vertical offset, no second trig pass), a `table-fixed` ranked list with per-row flip arrows, and three rollup tiles. Section 4 (`SocialProof`) is three specific quotes plus a `prefers-reduced-motion`-gated brand marquee reusing the repo's existing `marquee` keyframe. Section 5 (`ClosingCta`) restates `rollup.flipCount`, `count` and `rollup.avgBlended` live in its own heading and body — move the dial, scroll down, the numbers there have already changed — plus a small checkbox micro-interaction as a fifth, bonus interaction beyond the required four.

Interactions: (1) hero's match/discount proof-order toggle, (2) the trust dial itself — the core mechanism, (3) per-card "why this matched" disclosure in the product grid, (4) `whileInView` scroll-triggered testimonial reveal, (5) closing-section notify checkbox. All motion is `transform`-only or conditionally skipped via `useReducedMotion()`/`motion-reduce:`, so no entrance ever depends on an `opacity: 0` that must resolve.

## 브리프에 없던 것

**① 어떤 지점에서 결정이 필요했는지, ② 무엇으로 결정했는지, ③ 왜**

1. **앰버 악센트의 실제 대비 계산.** 브리프는 "흰 텍스트가 대부분의 중간톤 악센트에서 4.5:1을 통과한다"고 했지만 앰버(황색 계열)는 같은 명도에서 보라색 계열보다 상대 휘도가 훨씬 높아 그 가정이 깨진다는 것을 직접 계산으로 확인해야 했다. WCAG 공식(`c_lin=((c_s+0.055)/1.055)^2.4`, `L=0.2126R+0.7152G+0.0722B`, `CR=(L1+0.05)/(L2+0.05)`)으로:
   - `amber-500 #F59E0B` (L≈0.4389) 위에 흰 텍스트: **CR≈2.15:1** — large-text 3:1 플로어조차 통과 못함. 그래서 버튼/칩 필로 채택하지 않음.
   - `amber-600 #D97706` (L≈0.2795) 위에 흰 텍스트: **CR≈3.19:1** — large-text만 통과, 본문 텍스트 불가.
   - `amber-700 #B45309` (L≈0.1591) 위에 흰 텍스트: **CR≈5.02:1** — 본문 small-text AA(4.5:1) 통과 → 이것을 CTA 버튼·활성 칩·match% 배지의 필 색으로 채택, 그 위엔 항상 흰 텍스트만 사용.
   - `amber-400 #FBBF24` (L≈0.5788) vs 배경 `#0B0B0F`(L≈0.003453): **CR≈11.76:1** — 아이콘·포커스 링·작은 강조 텍스트용 밝은 틴트로 채택(다크 캔버스이므로 "밝은 틴트" 방향이 맞음, r63의 라이트 캔버스 반대 방향 규칙과는 무관).
   - 무채색 `#A1A1AA` vs 배경: **CR≈7.60:1** — 캡션/보조 텍스트/본문에 안전.
   - 테이블의 "변화 없음" `Minus` 아이콘: 처음엔 zinc-600(`#52525B`, CR≈2.54:1)을 썼다가 non-text 3:1 플로어 미달을 발견하고 zinc-500(`#71717A`, CR≈4.07:1)으로 교체 — 단, 이 아이콘은 그래픽(비텍스트) 요소라 3:1 기준을 적용했고, 같은 색을 브랜드 마퀴의 *텍스트*에 쓰려다가 거기엔 4.5:1이 필요하다는 걸 깨닫고 `#A1A1AA`로 바꿨다(그래픽과 텍스트의 기준이 다르다는 점을 같은 색상 하나로 두 번 검증한 셈).

2. **단일 악센트 vs 이중 악센트.** 브리프는 "seller claim vs verification"이 이중 악센트를 정당화하는 예시로 직접 언급돼 있었지만, 이미 카탈로그의 v14(Trace)가 정확히 그 의미론(판매자 주장 vs 검증자)으로 이중 악센트를 쓴 적이 있어, 메커니즘은 다르더라도 "시맨틱 프레이밍"까지 겹치는 걸 피하기 위해 의도적으로 앰버 단일 색상(두 가지 명도만)으로 제한했다. 대신 좌/우 구분은 색이 아니라 저울의 물리적 위치("Seller" 접시 vs "repick" 접시)와 라벨 텍스트로만 전달한다.

3. **그레이드 경계값.** 브리프는 글자 등급(A/A-/B+/B)만 언급했고 정확한 점수 구간은 없었다. `93/85/75/65`를 직접 정하고, 이 경계에서 기본 다이얼 값(70%)일 때 9개 중 6개가 실제로 등급이 바뀌도록(판매자 등급 ≠ 블렌드 등급) 역산해서 데이터를 배치했다 — "제로 상태에서 두 값이 똑같이 보이면 결함"이라는 규칙을 피하려면 기본값 자체가 눈에 띄는 비대칭을 만들어야 했기 때문. `C` 등급은 타입에는 존재하지만 이 9개 데이터셋 + 0–100 다이얼 전 구간에서 한 번도 나오지 않는다 — 버그가 아니라 "가장 낮은 verifiedScore(68)도 B 문턱을 넘는다"는 의도된 여유.

4. **기본 다이얼 값 = 70.** 중앙값(50)이 아니라 70을 기본값으로 선택한 이유는 ⓐ 50/50 중앙은 "둘 다 안 믿는다"는 애매한 디폴트라 제품 포지셔닝(검증을 신뢰하라)에 안 맞고, ⓑ 0이나 100 같은 극단값은 저울이 처음부터 완전히 기울어 "장치가 이미 끝까지 간 상태"처럼 보이는 문제가 있었다. 70에서 재계산한 결과(평균 블렌드 83%, 6/9 등급 변동, 3개 상승·4개 하락·2개 무변동)를 실제로 손으로 검산해 기본 상태 자체가 핵심 주장("판매자가 쓴 등급이 우리가 보여주는 등급이 아니다")을 증명하도록 맞췄다.

5. **줄길이 계산.** 본문 단락을 16px로 통일하고 `70 × 0.44 × 16 = 492.8px → 493px`를 모든 긴 단락(Hero/ProductPreview/ValueSection/ClosingCta 서브헤드)의 `max-w`로 고정했다. `ch` 단위는 전혀 쓰지 않았고, 70자를 "턱걸이로 맞추는" 75자 쪽으로 가지 않기 위해 75가 아닌 70을 그대로 목표치로 썼다.

6. **히어로 자체 인터랙션의 역할 분리.** 브리프는 "히어로 인터랙션"이 하나 있어야 한다고만 했지, 그게 메인 메커니즘(다이얼)과 같은 상태를 공유해야 하는지는 말하지 않았다. 다이얼과 완전히 별개의 로컬 상태(정렬 기준 토글)로 만들되, 그 정렬이 작동하는 대상은 다이얼이 이미 블렌딩한 같은 `enriched` 배열이어야 한다고 결정했다 — 그래야 "히어로의 조작이 가짜 상호작용"이 되지 않으면서도, 메인 메커니즘의 파생 상태와 분리된 진짜 두 번째 인터랙션으로 셀 수 있다.

7. **저울의 기하학적 파라미터.** 틸트 각도 범위(±12도), 팔 길이(104px), 끈 길이(40px), viewBox(320×180) 모두 브리프에 없는 임의값이다 — 9개 접시가 viewBox 밖으로 나가지 않는지 양 극단(가중치 0과 100)에서 직접 좌표를 계산해 확인한 뒤 정했다(가중치 100일 때 오른쪽 접시 중심 y≈119.63, rect 하단 129.63 < 180 OK).

8. **"검증 전" 상태의 표현.** 두 개 리스팅(console table, soft-pad ottoman)을 `verified=false`로 두고 `verifiedScore`를 `sellerScore`와 동일하게 설정했다 — 브리프는 이런 "아직 검증 안 됨" 경우를 어떻게 블렌딩해야 하는지 명시하지 않았다. 다이얼을 어디로 옮기든 블렌드 값이 전혀 안 변하게(= 변화 방향 "none") 만들어서, "검증을 안 받은 물건은 다이얼의 영향을 받지 않는다"는 사실 자체가 직관적인 증명이 되도록 했다.

9. **타이브레이크 규칙.** 블렌드 점수가 동점일 때(기본값 70%에서 두 항목이 75점으로 동점) 두 번째 정렬 키로 `matchPercent`를 썼다 — 브리프에 없는 결정이며, "AI 매치율"이 두 번째로 중요한 신호라는 임의의 우선순위를 부여한 것.

10. **접근성 타겟 사이즈 보정.** 체크박스(기본 Tailwind `size-5`=20px)와 세그먼트 버튼(패딩만으로는 ~21px)이 24px 최소 타겟에 미달하는 걸 직접 계산해서 발견하고, 체크박스는 `size-6`(24px)로, 버튼은 `min-h-6` 유틸리티로 강제 보정했다 — 브리프가 요구한 건 "24×24px 이상"이라는 결과값뿐이고 구현 방법은 전혀 지정하지 않았다.
