# Candidate c — "Condition Blend" (continuous two-state interpolation)

A single continuous 0–100 range input blends between two fixed, named reference conditions —
"Like New" and "Heavy Wear" — through one shared pure function, `getConditionBlend(value)`
(`conditionBlend.ts`). Moving the slider lerps three things at once, all from that one function:
a deterministic SVG wear-overlay on a device illustration (a matte haze rect, five staggered
scratch marks and four corner-shading circles, each opacity a continuous ramp of its own
`[from, to]` range — see the documented formula below), a resale price (lerp between $729 "Like
New" and $441 "Heavy Wear" for a reference iPhone 13 · 128GB), and a condition-grade label chosen
from four graduated, gap-free buckets ("Like New" ≤20, "Light Wear" ≤45, "Moderate Wear" ≤70,
"Heavy Wear" >70) rather than a binary swap. The Hero itself holds the slider, the illustration and
all four required proof badges (97% Match, the live grade, Verified Seller, live discount-vs-retail
%); the slider's initial value (38) starts mid-blend so the interpolation is visibly already in
effect on first paint, and the same `blend` object is passed down to the closing CTA, so its recap
sentence — price, grade, discount — moves with the slider instead of repeating a second hardcoded
number.

## 브리프에 없던 것

1. **무엇을 정해야 했나**: 레퍼런스 디바이스와 Like New / Heavy Wear 두 기준점의 실제 가격.
   **무엇으로 정했나**: iPhone 13 · 128GB, 신품가 $999, Like New $729 (value=0), Heavy Wear $441
   (value=100). 할인율은 신품가 대비 계산해 value=0일 때 27%, value=100일 때 56%로 이어진다.
   **왜**: 브리프는 메커니즘(연속 보간)만 요구했고 실제 숫자는 지정하지 않았다. 두 보간 끝점
   사이에 충분한 가격 격차(약 40%)를 둬야 슬라이더를 움직일 때 가격·할인율 변화가 체감되고,
   "before/after discount pricing" 배지가 실제로 의미 있는 숫자를 보여준다.

2. **무엇을 정해야 했나**: 4단계 조건 라벨의 정확한 경계값과 명칭.
   **무엇으로 정했나**: Like New ≤20, Light Wear ≤45, Moderate Wear ≤70, Heavy Wear >70 (경계
   포함 기준은 각 구간의 상한에만 둬 간격·중복 없이 0–100 전체를 덮는다).
   **왜**: 브리프는 "3–4개 중간 라벨"만 요구했다. 각 구간을 20–25 단위로 비슷하게 나눠, 슬라이더
   전체 구간에서 라벨이 고르게 전환되는 것을 보여주려 했다 (한쪽에 쏠린 경계는 "거의 바이너리"
   처럼 보일 위험이 있었다).

3. **무엇을 정해야 했나**: 디바이스 일러스트를 실제 제품 사진 대신 SVG로만 만들지, 또는
   next/image로 실제 사진을 추가할지.
   **무엇으로 정했나**: 전체 페이지에서 next/image·원격 사진을 전혀 쓰지 않고, 디바이스 묘사와
   "Electronics" 섹션 모두 SVG/아이콘 기반으로 처리.
   **왜**: 이 세션의 Bash 네트워크는 에이전트 프록시가 `images.unsplash.com`을 차단해 (403,
   "no rule or network setting allows this host") 실제 이미지 URL이 살아있는지 확인할 방법이
   없었다. 카탈로그의 다른 라운드에서 재사용된 Unsplash ID들은 전부 카메라/신발/가방류였고,
   phone/laptop에 정확히 맞는 검증된 ID가 없어 alt 텍스트를 실제 내용과 다르게 적어야 하는
   위험이 있었다. 깨진 이미지나 부정확한 alt보다, 근(近)무채색 에디토리얼 톤에 자연스럽게 맞는
   순수 SVG/아이콘 구성을 선택했다 — "no raw img" 규칙은 지키되 next/image 사용 자체를
   강제하지는 않으므로 규칙 위반은 아니다.

4. **무엇을 정해야 했나**: 디바이스 일러스트의 구체적 형태(실제 폰 실루엣 vs. 추상화된
   스캔 다이어그램).
   **무엇으로 정했나**: `viewBox="0 0 300 120"` (세로/가로 = 0.40) 안에 중앙 배치된 단순한 폰
   프레임(노치·홈 인디케이터 포함)과 그 화면 위에 겹치는 마모 레이어들만 그렸다. 좌우 여백은
   순수한 공백으로 남기고 격자선·크로스헤어 등 "블루프린트" 장식은 넣지 않았다.
   **왜**: 브리프가 명시한 0.33–0.43 비율 한도와 "no blueprint decoration" DNA 규칙을 동시에
   만족해야 했다 — 와이드한 viewBox로 비율은 맞추면서, 그 여백을 장식 선으로 채우면 금지된
   블루프린트 스타일이 되므로 의도적으로 비워 두었다.

5. **무엇을 정해야 했나**: 바이올렛 액센트의 정확한 톤(600/700 중 어디를 "기본", 어디를
   "스몰텍스트 틴트"로 쓸지)과 실제 대비율.
   **무엇으로 정했나**: `violet-600 #7C3AED`를 큰 요소(채움, 보더, CTA 배경, 헤드라인 액센트,
   ghost-number 보조색은 `violet-500`)에, `violet-700 #6D28D9`를 스몰 텍스트/아이콘/포커스
   링에 사용. 계산한 대비율(상대휘도 L, WCAG 공식 (L1+0.05)/(L2+0.05)):
   - `violet-600` vs 흰색(`#FFFFFF`, L=1.0): **L=0.1343 → 5.70:1**. 큰 텍스트(≥3:1)뿐 아니라
     일반/작은 텍스트 AA(4.5:1)까지 통과 — 카탈로그의 과거 "앰버는 화이트에서 작은 텍스트
     실패" 사례와 달리, 이 바이올렛 톤은 채움 위 흰색 텍스트에도 안전하다.
   - 흰색 텍스트 on `violet-600` 채움: 대비는 대칭이므로 동일하게 **5.70:1** — ClosingCta
     섹션 전체를 화이트-온-필로 유지해도 본문 텍스트까지 AA를 통과한다 (근거: 상기 수치).
   - `violet-700` vs 흰색: **L=0.0978 → 7.10:1**. 스몰 텍스트/아이콘/포커스 링에 쓰는 틴트로,
     4.5:1 기준에 충분한 여유를 둔다.
   - Ghost number `violet-500 #8B5CF6` vs 흰색: **L=0.1981 → 4.24:1**. 대형 텍스트(≥24px)
     3:1 기준을 넉넉히 통과 (숫자는 `aria-hidden`이지만, 브리프 규칙대로 `aria-hidden`과
     무관하게 대비를 계산해 확인했다).
   **왜**: 브리프가 "라이트 테마 + violet 패밀리, 실제 대비율 계산" 둘 다 요구했다. 기존
   카탈로그의 앰버 사례가 "화이트는 작은 텍스트에서 탈락"했던 것과 달리, 바이올렛 600은 화이트
   배경/채움 양쪽에서 모두 AA를 통과하는 드문 톤이라 판단해 그대로 활용했고, 숫자로 검증한 뒤
   사용했다.

6. **무엇을 정해야 했나**: 모바일 폴드 예산(390×900) 안에 헤드라인 + 디바이스 + 4배지를 모두
   넣기 위한 실제 타이포/여백 수치.
   **무엇으로 정했나**: 헤드라인을 "Graded before you buy it." (26자, 모바일 2줄)로 짧게 잡고,
   서브헤드도 2줄 내로 축약. Hero 섹션 패딩을 `pt-4 pb-6`, 그리드 갭을 `gap-6`로 좁혔다. 수동
   픽셀 추산(글자당 평균 폭 0.42–0.55em 가정)으로 모바일 총 높이를 약 830px로 계산해 900px
   예산에서 ~70px 여유를 남겼다.
   **왜**: 이 세션에는 브라우저/스크린샷 도구가 없어 실제 렌더링을 확인할 수 없었다 (지시사항상
   dev server/build 실행도 금지). 숫자로 추산한 근거를 남기고, 추산 오차에 대비해 보수적으로
   여러 차례 줄여 여유 폭을 확보하는 방향을 택했다.

## Implemented

**Interactions (4+):**
1. **Condition Blend slider** — true continuous `<input type="range" step={0.1}>`, not discrete
   steps; drives everything below via `getConditionBlend(value)`.
2. **Visual condition-overlay** — SVG haze rect + 5 staggered scratch marks + 4 corner-shading
   circles on the device illustration, each opacity a continuous `rampOpacity(value, from, to)`
   ramp (documented formula in `conditionBlend.ts`), CSS-transitioned and `motion-reduce`-gated.
3. **Interpolated price** — `$729 → $441` lerp, rounded only for display (`getDisplayPrice`).
4. **Interpolated condition-grade label** — 4 graduated buckets (Like New / Light Wear /
   Moderate Wear / Heavy Wear), not a binary swap, selected by the same function.
5. **Interpolated discount %** — continuous discount-vs-retail percentage (27%→56%), feeding the
   4th proof badge.
6. **Manipulation persists to CTA** — `ClosingCta` reads the exact same `blend` object computed
   in `Client.tsx`; no second hardcoded price/label anywhere.
7. Scroll-reveal entrances (`Reveal.tsx`) on sections below the fold, `transform`/`opacity` only,
   `prefers-reduced-motion`-gated via `useReducedMotion()`.

**Typography / theme confirmation:**
- Exactly 3 rendered font weights: default 400 (body/paragraphs, no explicit class), `font-semibold`
  600 (labels, badges, nav, CTA text, subhead bold spans), `font-extrabold` 800 (h1, h2, ghost
  number, price readout, logo mark). No `font-bold`/`font-medium`/`font-black` anywhere (verified
  by grep).
- No display face: only `--font-sans` (Pretendard) is used; `--font-display-*` and `font-serif`
  are never referenced.
- Letter-spacing per the DNA spec: headings `tracking-[-0.02em]`, eyebrow labels
  `tracking-[0.28em]`, captions `tracking-[0.16em]`, stat-style labels `tracking-[0.12em]`.
- Theme: light only (`bg-white`/`bg-zinc-50` surfaces, explicit Tailwind classes — not the
  `--background`/`--foreground` CSS variables that flip under `prefers-color-scheme: dark`, so OS
  dark-mode preference cannot change this page's theme).

**Completeness notes:**
- No `next/image` or remote photos anywhere (see gap #3) — everything is inline SVG + `lucide-react`
  icons, so there is no broken-image or inaccurate-alt risk and no remote-host dependency.
- Single `h1` (Hero only); heading order is `h1 → h2 → h3 → h2 (sr-only) → h2`, never skipping
  forward a level.
- `min-w-0` applied directly to both Hero grid-item children (not only a nested flex row), per the
  known grid-overflow bug class.
- Slider thumb is a real 24×24px (`h-6 w-6`) hit target with a visible `focus-visible:outline`
  (not `ring`), and nothing upstream sets `outline-none` to cancel it.
- `tabular-nums` applied to every numeric display (price, discount %, slider position, ghost
  number, device spec label).
- No `Math.random`, `Date.now`, or `new Date` anywhere; every "live" number is a pure function of
  the slider's React state.
