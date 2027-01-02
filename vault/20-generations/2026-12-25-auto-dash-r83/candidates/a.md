# Candidate a — Routehive (reassignment of r82/a)

Routehive is a last-mile delivery dispatch SaaS for a regional logistics carrier; this candidate
rebuilds the same light/indigo/`--font-display-grotesk` map-centric operations console that was
gate-rejected from `auto-dash-r82/a`, keeping the brand, domain, and layout concept, and fixing
the one identified defect — two vehicle marker hit-boxes rendering close enough to overlap at
some tested viewport — by changing how vehicle coordinates are generated and, separately, by
replacing the map's fluid aspect-ratio-driven sizing with a fixed, two-breakpoint pixel size so
the marker-to-marker screen distance is a hand-computable constant instead of a function of
whatever height the browser window happens to give it.

## Reassignment fix

**Root cause.** The rejected version scaled the hex-grid SVG + marker overlay via
`aspect-ratio: 524/544` inside a `h-full` flex box, so its actual rendered pixel size depended on
*both* the grid column's width *and* however much vertical space the surrounding flex/grid chrome
left at a given viewport height — a height that isn't one of the gate's tested dimensions and
isn't knowable in advance. Vehicle marker coordinates were placed with a golden-angle (137.5°)
spread at a fixed radius per territory, which is visually pleasant but gives no separation
*guarantee*: two markers in different, nearby territories (or in a dense same-territory cluster)
could legitimately land under 24px apart once the whole map was scaled down far enough. Making
the marker buttons bigger (already fixed, `size-6 -m-1`, kept as-is) cannot fix this, because the
problem is marker *density at a given scale*, not hit-box size.

**What changed.**
1. **Map sizing is no longer fluid.** `MapCanvas.tsx`'s SVG + marker-overlay box is now a literal
   `w-[340px] h-[314px] xl:w-[416px] xl:h-[384px]` — two fixed pixel sizes, not an
   aspect-ratio box stretched to fill a variable-height flex row. `RoutehiveConsole.tsx` also
   switched the 7/2/3 CSS-grid column split for a flex row with explicit fixed heights per
   breakpoint (`h-[420/320/440px]` mobile, `xl:h-[470px]` for all three panes), so nothing about
   the map's rendered size depends on viewport *height* — only on which of the two width
   breakpoints is active, which is fully determined by `xl` (1280px). That turns "will two
   markers collide at viewport height H" from an unknowable question into "will they collide at
   scale 1.0 (desktop, any width ≥1280) or at scale 0.8173 (mobile, 390px)" — exactly two numbers.
2. **`geo.ts` gained `enforceMinSeparation()`** — a generic, deterministic post-process: it walks
   every pair of computed marker coordinates once, in fixed vehicle-id order, and if a pair is
   closer than `MARKER_MIN_SEPARATION` (30 user-units, calibrated so 30 \* the mobile scale
   factor 0.8173 ≈ 24.5px — the 24px floor with a small margin), it pushes the *second* vehicle in
   that pair straight out to exactly that distance along the line between them (or a fixed
   45° fallback if they ever coincide). No `Math.random`, no fixed-point iteration — one `O(n²)`
   pass over plain arithmetic, so it is literally the "minimum-separation step" the brief asked
   for, not just well-tuned base numbers.
3. **`data.ts`'s placement plan was redesigned** so the *base* coordinates (before that guard
   even runs) are already comfortably separated: each territory's vehicles sit on a single ring at
   radius 23 user-units from the hex center, evenly spaced by `360/n` degrees, starting from that
   territory's outward direction (the hex-vertex direction away from the flower's center — for
   the 6 ring-1 territories this is one of 0/60/120/180/240/300°; the center territory, Harbor
   Core, which borders all six others, starts at 30°, exactly between two neighbor directions).
   Vehicle counts per territory were also rebalanced to 3/3/2/2/2/1/1 (max 3 per territory, down
   from the rejected version's max of 4) — with hex-center spacing fixed by `HEX_SIZE`, 4 evenly
   spaced points on a radius-23 ring and 3 adjacent-territory rings of the same radius cannot both
   clear a 36+ user-unit floor; 3-per-territory can, with real margin.

**Pairwise trace (what I actually verified, not just the formula).** I generated all 14 vehicle
positions from the final `HEX_SIZE = 46`, `VEHICLE_RING_RADIUS = 23`, per-territory start-angle
plan above and computed all 91 pairwise distances. The closest three pairs, in SVG user-units,
desktop screen-px (scale 1.0, `xl`+, any of 1280/1366/1440/1600/1920), and mobile screen-px (scale
340/416 ≈ 0.8173, 390px):

| pair | user-units | desktop px | mobile px |
|---|---|---|---|
| RH-102 ↔ RH-112 | 38.51 | 38.51 | 31.47 |
| RH-103 ↔ RH-108 | 38.51 | 38.51 | 31.48 |
| RH-103 ↔ RH-110 | 38.51 | 38.51 | 31.48 |
| RH-101 ↔ RH-103 | 39.84 | 39.84 | 32.56 |
| (all other 87 pairs) | ≥39.84 | ≥39.84 | ≥32.56 |

Every one of the 91 pairs clears the 24px floor with at least 7.47px of margin (mobile, the
binding scale) and 14.51px of margin (desktop). `enforceMinSeparation()` is run over this exact
data and verifiably makes no change to it (every pair already clears its 30-user-unit floor) — it
is a real safety net for any future edit, not dead code, but today's data doesn't need it to fire.
Because the map box's two render sizes (340×314 / 416×384) are fixed CSS pixel dimensions, not a
fluid aspect-ratio box, these are the *only* two scale factors that exist at any of the required
widths (1280/1366/1440/1600/1920 all render at the 1.0x / 416×384 box; 390 renders at the 0.8173x
/ 340×314 box) — there is no intermediate, viewport-height-dependent scale to worry about.

I also re-verified the map box fits inside its column at the narrowest tested desktop width
(1280px): sidebar 248px + main padding 24px + Fleet rail 232px + Detail panel 300px + two 12px
gaps leaves 460px for the map's flex-1 area, minus the canvas's own 12px padding = 448px
available for the 416px-wide fixed box (32px margin). At 390px mobile, main padding 16px + canvas
padding 12px leaves 362px available for the 340px-wide box (22px margin).

## 브리프에 없던 것

1. **맵을 "유동(fluid) 크기"에서 "두 단계 고정 픽셀 크기"로 바꿀지 여부** — ① 브리프는 모바일에서
   "지도가 스케일되거나 단순화될 수 있다"고만 말할 뿐, 구체적인 구현 방식(유동 aspect-ratio vs.
   고정 픽셀 breakpoint)은 지정하지 않음. ② 뷰포트 "너비"에만 의존하는 두 단계 고정 픽셀 크기
   (모바일 340×314 / 데스크톱 416×384, `xl` 기준)를 선택. ③ 원래 버전의 결함이 바로 "뷰포트
   높이에 따라 달라지는 유동 스케일"에서 비롯된 간접 증거였기 때문에, 마커 간격을 "검사기로
   실제 렌더 폭/높이를 추적해 손으로 확인하라"는 브리프 요구를 지키려면 애초에 추적 가능한
   유한한 스케일 집합만 존재해야 한다고 판단함 — 유동 스케일을 유지한 채 "더 넓은 여백"만
   추가하는 땜질식 수정은 재발 가능성을 남긴다고 봄.

2. **구역별 차량 배분을 4/2/1/3/1/2/1(최대 4대)에서 3/3/2/2/2/1/1(최대 3대)로 변경** — ①
   브리프는 차량-구역 배분 숫자를 지정하지 않음(이전 버전의 note에는 "불균등 배분"이라는
   취지만 있었음). ② 헥스 중심 간 거리(약 79.67 user-units, `HEX_SIZE=46` 기준)와 반경
   23짜리 링 위에 마커를 놓는다는 제약 아래, 동일 구역 내 4점을 균등 배치(90°)했을 때의
   최소 간격(1.414×23≈32.5)과 인접 구역 간 최악 정렬 시의 간격(79.67−2×23≈33.7)이 모두
   여유 없이 빠듯해 실제로 스윕해 보니 최저치가 기준 미달에 가까웠음. ③ 최대 3대로 줄이면
   3점 균등 배치(120°)의 최소 간격(1.732×23≈39.8)이 커져 여유가 확보됨 — 실측(위 표)으로
   확정. 합계는 여전히 14대로 재귀 검증됨.

3. **마커 최소 간격 기준값(30 user-units)을 어떻게 정했는지** — ① 브리프는 "24px 바닥선"만
   요구하고, 이를 SVG user-unit 좌표 생성 단계에서 몇으로 둘지는 지정하지 않음. ② 모바일
   스케일(0.8173)에서 24px를 역산하면 29.37 user-units이므로, 여유를 두어 30으로 반올림.
   ③ 산술적으로 가장 타이트한(모바일) 스케일을 기준으로 역산해서 정하는 것이 "실제 렌더
   좌표를 추적해서 확인하라"는 브리프의 취지에 가장 직접적으로 부합한다고 판단.

4. **상태 아이콘을 5개 상태 전부에 부여(이전 버전은 delayed/on_break/idle 3개만)** — ①
   브리프는 색상-only 상태 표시를 피하라고 하지만, en_route/returning에도 아이콘을 꼭
   넣으라고 명시하지는 않음. ② en_route=Navigation, returning=Undo2 아이콘을 추가해 5개
   상태 모두 "점 색상 + 아이콘 + 텍스트(차량 id)"가 동시에 존재하도록 통일. ③ "색상만으로
   의미를 전달하는 표시는 시각적 동반자(아이콘/텍스트)가 있어야 한다"는 브리프 원칙을 지도
   위 마커에도 빠짐없이 적용하기 위한 선제적 보강(이 항목 자체가 거부 사유는 아니었지만,
   재구축하는 김에 같은 원칙을 일관되게 적용함).

5. **Topbar 개별 컨트롤을 36px(h-9/size-9)에서 44px(h-11/size-11)로, 헤더 바 자체도
   44px에서 56px(h-14)로 확대** — ① 브리프의 완성도 기준에 "토폴바의 개별 컨트롤이 44px여야
   한다(컨테이너만 44px인 것으로는 불충분)"는 항목이 있으나, 이번 재배정의 "유일하게 남은
   결함"으로 명시된 것은 아니었음. ② 재구축하는 김에 검색 트리거·디스패치 버튼·벨·계정
   버튼·모바일 메뉴 버튼을 모두 44px 히트박스로 올리고, 컨테이너를 56px로 늘려 수직 중앙
   정렬 여백을 확보. ③ 비용이 거의 없는 수정이고, 브리프가 "완성도 기준"으로 명시한 항목을
   맞추는 것이 다음 라운드에서 같은 지적을 또 받을 위험을 줄인다고 판단해 포함.

6. **`Intl.NumberFormat`(percent style) 실사용처 추가** — ① 브리프는 "숫자는 Intl로 포맷하라"는
   완성도 항목을 두지만, 이전 버전은 모든 퍼센트를 `${n}%` 템플릿 리터럴로만 표기해 Intl을
   전혀 쓰지 않았음. ② 지도 위 구역 on-time 라벨, 지도 범례의 함대 on-time 통계, 스크린리더
   전용 구역 요약 목록의 세 곳에 `formatPercent()`(Intl percent, `maximumFractionDigits: 0`)를
   적용. ③ compact notation을 쓰지 않으므로 `trailingZeroDisplay` 하이드레이션 함정은
   해당하지 않지만, Intl을 실제로 쓰는 사례를 만들어 완성도 기준을 더 분명히 충족시키기
   위함(화물 적재율 진행 바의 `%`는 기존 `ProgressBar` 컴포넌트의 단순 표기를 그대로 두어
   과잉 수정은 피함).
