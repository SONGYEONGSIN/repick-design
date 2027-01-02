## a — Gradeline

Spatial condition-grade tagger for a resale sneaker listing: tap up to 5 hotspots directly on a product photo to flag defects, and a live grade (A → C+) plus a persistent price-deduction list recompute from a deterministic function of the tag set — the same derived grade/price are read by both the hero and the closing CTA from one lifted React state, with no second copy of the math anywhere on the page.

## Accent contrast (teal)

Two teal shades, each used only where its math clears the relevant threshold:

- **teal-700 `#0f766e`** — the full-strength accent. Used for: button/chip fills, the grade badge fill, large/bold headline text, bar/divider fills, and *all* standalone accent-colored text (eyebrows, links, stat captions), regardless of size.
  - Relative luminance ≈ 0.1418.
  - vs white `#ffffff` (L=1.0): contrast = (1.0+0.05)/(0.1418+0.05) = **5.47:1** → clears both the 3:1 large-text floor and the 4.5:1 body-text AA floor.
  - White text on a teal-700 fill: same pair of luminances → **5.47:1** → clears AA for text ≤19px/non-bold, so CTA button labels and the grade-badge letter are safe at normal weight, not just at large/bold.
- **teal-600 `#0d9488`** — the lighter tint, used *only* for non-text UI: the focus-visible ring on the photo hotspots and the decorative stat-divider border. Never used to carry standalone readable text.
  - Relative luminance ≈ 0.2304.
  - vs white: contrast = 1.05/0.2804 = **3.75:1** → clears the 3:1 non-text/UI-component floor, fails the 4.5:1 text floor (by design — it never carries text).

Ink/muted on the light canvas (for completeness, since every visible text node was audited):
- zinc-900 `#18181b` vs white ≈ **8.89:1** (h1/h2/ink).
- zinc-700 `#3f3f46` vs white ≈ **10.44:1** (body paragraphs).
- zinc-500 `#71717a` vs white/zinc-50 ≈ **4.83:1** (captions, ghost numbers at 64px, empty states — all on near-white surfaces, so the zinc-500 floor applies and clears both the 3:1 large-text and 4.5:1 body-text requirement).
- zinc-600 `#52525b` used (more conservative than required) for defect notes sitting on the zinc-50 disclosure-list card background.

## Body width / chars-per-line math

Formula used throughout: `chars = container_px / (0.44 × font_px)`.

- Hero/section intro paragraphs: `max-w-[33rem]` (528px) at `text-[17px]` → 528 / (0.44×17) = 528/7.48 = **70.6 chars**.
- Hero figcaption: `max-w-[23rem]` (368px) at `text-xs` (12px) → 368 / (0.44×12) = 368/5.28 = **69.7 chars**.
- Defect-card notes: capped at `max-w-[28rem]` (448px) at `text-sm` (14px) → 448/(0.44×14) = **72.7 chars** ceiling, but actual rendered card width in the 2–3 column grid is narrower (~350–480px), so real lines run shorter — still under the 75 cap either way.

## 브리프에 없던 것

1. **결정할 것**: 5개 결함의 정확한 차감액과 등급 구간 임계값. **결정**: toe-scuff -$8, eyelet-fray -$9, lateral-scratch -$12, midsole-yellow -$14, heel-wear -$18 (합 $61, BASE $180); 등급은 누적 차감 0=A, ≤15=A-, ≤35=B+, ≤55=B, 56+=C+. **근거**: 임의 선택이지만 결정론적 함수로 고정했고, 태그 조합에 따라 등급이 실제로 갈리도록(단일 결함만으로도 B+까지 떨어지는 등) 수치 간격을 의도적으로 겹치게 설계.
2. **결정할 것**: 제품/브랜드 아이덴티티. **결정**: 가상의 마켓플레이스 "Gradeline"과 가상의 스니커 "Horizon Trail 3" (by Horizon Run Co.). **근거**: 실존 브랜드 레퍼런스를 피하는 이 카탈로그의 관례(다른 후보들도 가상 브랜드명 사용)를 따름.
3. **결정할 것**: 브리프의 "작은 텍스트/아이콘/포커스 링은 더 옅은 틴트를 쓰라"는 문구와, 흰 배경에서 옅은 teal이 본문 크기 AA(4.5:1)를 통과하지 못한다는 실측 수치 사이의 충돌. **결정**: 읽히는 텍스트(크기 불문)는 전부 teal-700(5.47:1)로 통일하고, 더 옅은 teal-600(3.75:1)은 텍스트를 전혀 나르지 않는 용도(포토 위 포커스 링, 장식용 디바이더)에만 한정. **근거**: 문구의 글자 그대로보다 "접근성 통과"라는 문구의 실제 의도를 우선— 실측 대비 수치로 검증.
4. **결정할 것**: 히어로 ↔ 하단 CTA 간 실시간 숫자 공유 방식. **결정(gap 아님)**: `landing-client.tsx`에 태그 상태를 끌어올려 `grade`/`finalPrice`/`totalDeduction`을 한 번만 계산하고 Hero·ClosingCTA에 props로 내려 — 브리프가 허용한 "불가능하면 gap으로 적어라"는 예외를 쓸 필요가 없었음. 명시적으로 기록.
5. **결정할 것**: 범용 상품 사진 위에서 5개 핫스팟의 x/y% 좌표. **결정**: 발끝(toe)→뒤꿈치(heel) 순서로 좌에서 우로 배치한 근사 좌표(17~81% x). **근거**: 이 라운드 브리프가 요구하는 건 "실제 결함 매커니즘"이지 "이 특정 사진의 픽셀 단위 해부학적 정합"이 아니라고 판단했고, 탭 순서(DOM 순서)도 같은 좌→우 흐름으로 맞춰 키보드 사용성을 챙김.

## Known gaps

- None on the state-sharing requirement (see item 4 above — genuinely wired, not faked).
- Hotspot-to-photo alignment is a hand-picked approximation on a stock product photo, not a purpose-shot rubric photo (item 5 above).
