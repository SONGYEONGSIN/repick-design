# Candidate c — repick, "the floor, not the ceiling"

**One line:** A vertical condition-floor stepper (not a slider, not a toggle row) that redraws a live four-axis radar — the selected tier's average match/savings/verification/condition against the full, unfiltered fleet — and threads that same aggregate through the product grid, a three-part value split and the closing CTA.

## Composition & interaction

Five stacked sections on a `#0B0B0F` canvas, one accent hue (emerald), no display typeface (body and headlines both sit on `--font-sans`), three rendered font weights (400/600/800). `page.tsx` holds the only state — `tierIndex: number` — and derives `filtered` and `aggregate` from it with one `useMemo` chain each, threading both down as props so no section can disagree about what "Light wear" currently means.

**Hero.** A vertical, rotated "Verified resale" spine label stands in for the usual horizontal eyebrow line (collapses to a horizontal caption below `lg`). The text block (headline → subhead → single CTA → live count) sits left; the device sits right, but the device itself is NOT the usual rounded-3xl card holding a slider+histogram+scroll-rail recipe — it's a bordered panel split into two columns that are **always** side by side, even at 390px: a four-tier vertical stepper (native radio inputs sharing one `name`, so arrow-key nav and "N of 4" announcements are the browser's own radiogroup behaviour) on the left, and a small radar chart + its numeric `<dl>` legend on the right. Below the panel, a horizontally-scrolling rail of three compact proof cards (icon swatch, not a photo) renders the match%/grade/verification/discount badges inside Hero's own JSX.

**Product preview.** The same `filtered` array as full cards: a fixed-aspect icon tile standing in for a photo (nothing to fail to load), with match/grade/verification/discount each in their own row below it, never overlaid. A sort toggle (best match / biggest savings) re-sorts the grid via `framer-motion`'s `layout` FLIP, and each card has a "Why this match" disclosure that reveals its AI match-reasoning list.

**Value split.** Three columns, each reading the one shared `aggregate` object: match quality, savings, verification coverage — each stat sentence names both the current floor's number and the full-fleet baseline.

**Social proof.** Three testimonials behind a proper ARIA tab pattern (roving `tabIndex`, arrow-key navigation), each naming a specific dollar figure or timeframe rather than asserting trust abstractly.

**Closing CTA.** Restates the live `aggregate.count` (never a hardcoded number) in its heading and its button label, plus a secondary "Reset to Any condition" button that writes back into the same state the hero's stepper controls — a fifth interaction, and proof the derived state is a round-trip, not a one-way snapshot.

Five distinct interactions total: the stepper, the sort toggle, the per-card disclosure, the testimonial tabs, and scroll-triggered `whileInView` reveals (transform-only, never `opacity`, so no-JS/reduced-motion visitors see fully-formed content immediately).

## 브리프에 없던 것

**① 결정이 필요했던 지점과 ② 무엇으로 결정했는지, ③ 왜**

1. **악센트 색 계산 (emerald).** 브리프가 이번 라운드에 emerald 쪽으로 기울 것을 요청했으므로, 세 가지 색을 relative-luminance 공식(`c_lin=((c+0.055)/1.055)^2.4` 또는 `c/12.92`; `L=0.2126R+0.7152G+0.0722B`; `CR=(L1+0.05)/(L2+0.05)`)으로 직접 계산:
   - 배경 `#0B0B0F`: L≈0.003450.
   - `#059669`(emerald-600, 큰 필/보더/바용): L≈0.22874 → 배경 대비 **CR≈5.21:1**.
   - `#059669` 필 위의 **흰 텍스트**: L_white=1.0 → **CR≈3.77:1** — large-text 3:1 플로어만 통과, 본문 AA(4.5:1)는 **통과 못함**.
   - `#059669` 필 위의 **다크 잉크(`#0B0B0F`, 캔버스 색 그대로)**: 대칭성에 의해 **CR≈5.21:1** — 본문 AA까지 통과. → 이번 hue에서는 레퍼런스가 말한 일반론("흰 텍스트가 보통 더 안전하다")이 **뒤집힌다**: 포화 emerald 필 위에서는 흰 텍스트가 아니라 다크 잉크가 유일하게 작은 텍스트에 안전한 선택이다. 그래서 `Badges.tsx`의 모든 on-fill 배지(Grade/Discount/활성 토글)는 흰색이 아니라 `#0B0B0F` 잉크만 쓴다.
   - `#34D399`(emerald-400, 캔버스 위 작은 텍스트/아이콘/포커스 링용): L≈0.49608 → 배경 대비 **CR≈10.22:1** — 다크 캔버스이므로 브리프 지시대로 "더 밝은" 틴트를 선택했고, 수치로도 넉넉히 통과.
   - `#71717A`(zinc-500, 레이더의 베이스라인 폴리곤 스트로크, 장식용·aria-hidden): CR≈4.07:1 — 텍스트가 아니라 비텍스트 그래픽이지만 그래도 3:1 플로어를 넉넉히 통과하도록 zinc-600이 아니라 zinc-500을 선택.
   - 사용 한도: 포화 emerald-600은 필/보더/바에만, emerald-400은 캔버스 위의 작은 텍스트·아이콘·포커스 링에만, 다크 잉크(`#0B0B0F`)는 emerald-600 필 위의 텍스트에만 — 흰 텍스트는 emerald 필 위에 단 한 번도 쓰지 않았다.

2. **다크 캔버스 선택.** 브리프는 다크/라이트 둘 다 유효하다고 했다. 다크를 택한 이유: (a) 카탈로그의 기존 관례(r67 등)와 일관되어 "구조가 테마를 지배한다"는 브리프 요구를 지키기 쉽고, (b) 위 계산에서 emerald-400이 다크 캔버스에서 10:1 이상의 매우 안전한 마진을 주므로 작은 텍스트 색 선택이 쉬워진다.

3. **디스플레이 서체 미사용.** 브리프가 이번 라운드 "서체 없이" 선택지를 명시적으로 제안했고, `--font-display-wide`는 금지였다. `--font-display-grotesk`/`mono`도 쓰지 않고 전부 `--font-sans`로 간 이유: r67 등 직전 라운드들이 디스플레이 서체(특히 wide)로 시각적 정체성을 만들었으므로, 이번엔 타이포 스케일(clamp 기반 큰 제목)과 트래킹만으로 대비를 만들어 "서체가 아니라 스케일이 임팩트를 만든다"는 브리프의 핵심 주장을 직접 시험해보는 선택.

4. **줄길이 계산.** 공식 `chars = containerPx ÷ (0.44 × fontPx)`를 70자 목표로 역산: `70 × 0.44 × 16 = 492.8 → 493px`. 16px 본문(Hero 서브헤드, Product preview 인트로, Social proof 블록쿼트, Closing CTA 바디)에 전부 `max-w-[493px]`를 적용 — `ch` 단위는 전혀 쓰지 않았다. Value split의 14.5px 칼럼 문단은 별도 `max-w`를 주지 않았는데, 그 이유는 3열 그리드 자체의 칼럼 폭(데스크톱에서 약 380-400px, 모바일에서 컨테이너 전체 폭)이 이미 `70 × 0.44 × 14.5 ≈ 447px`보다 좁아서 그리드가 자연스러운 상한이 되고, 그 안에서 실제로 나오는 글자수는 56-62자 정도로 70자에는 못 미치지만 — r67 후보가 이미 기록했듯 "짧은 칼럼에서 짧은 줄"은 "75자에 아슬아슬하게 걸치는" 실패 패턴과 반대 방향이라 허용된다고 판단했다.

5. **데이터셋 버티컬.** 중고 가구는 r67에서 이미 썼고 카메라 장비는 다른 라운드에서 쓰였다는 메모가 있어, 이번엔 **중고 자전거(로드/그래블/산악)**로 버티컬을 바꿨다. 가격대($1,350–$8,190)와 컨디션 점수(24–97)가 넓게 퍼져 있어야 4단계 플로어가 매번 다른 부분집합을 보여줄 수 있기 때문에, 가격이 험한 컨디션일수록 더 크게 할인되도록(22%–55%) 의도적으로 설계했다 — 이렇게 해야 "매치/검증/컨디션은 올라가고 할인율은 내려간다"는, 레이더의 네 축이 같은 방향으로만 움직이지 않는 그래프가 나온다.

6. **기본 티어가 최저가 아님.** 브리프가 "0입력 상태의 두 값이 똑같이 렌더되면 결함"이라고 명시했으므로, 기본값을 `CONDITION_TIERS[0]`("Any condition" = 전체 10대, 즉 베이스라인과 완전히 동일)이 아니라 `[1]`("Light wear", 9대)로 고정했다. 기본 상태에서 이미 네 축 전부(매치 85 vs 84, 세이빙 38 vs 40, 검증 78% vs 70%, 컨디션 68 vs 63) 베이스라인과 눈에 띄게 다르다.

7. **Hero 크롬을 의도적으로 바꾼 지점들(r67에서 지적된 "같은 템플릿으로 수렴" 경고에 대한 대응).**
   - 수평 eyebrow 한 줄 대신 **세로로 회전된 spine 라벨**(`writing-mode: vertical-rl` + `rotate(180deg)`)을 데스크톱 12열 그리드의 1열로 분리.
   - 오른쪽 상단에 떠 있는 "유령 숫자" 장식을 아예 쓰지 않음 — 대비를 타이포 스케일(`clamp(2rem,8vw,2.6rem)` → `clamp(2.8rem,4.6vw,4.4rem)`)만으로 만들어, "장식에 색을 낮춰서 축소해야 하는" 리스크 자체를 제거.
   - "rounded-3xl 카드 안에 슬라이더+보조 리드아웃+가로 스크롤 레일"이라는, 직전 라운드들이 반복한 디바이스 조합 대신, **디바이스 패널을 처음부터 2열(스테퍼|레이더)로 쪼개고 그 2열을 모든 뷰포트 폭에서 유지**했다 — 이게 바로 아래 8번 모바일 예산 이슈의 해결책이기도 하다.

8. **모바일 수직 예산.** 초안에서 스테퍼와 레이더를 모바일에서 세로로 쌓았더니(관례적인 `sm:grid-cols-[...]` 패턴, 모바일엔 1열) Hero 전체가 약 1,190px로 추정되어 완전히 폴드 아래로 밀려났다. r57/r60/r61이 지적한 바로 그 실패 모드. 해결: 스테�퍼|레이더 2열 그리드를 **390px에서도 유지**(`grid-cols-[128px_1fr]`, `sm:`부터 `[180px_1fr]`로 확장)하고, 레이더 자체를 `w-16`(64px)으로 축소하고 범례의 "full fleet" 단어를 모바일에서 숨겨 숫자만 남겼다. 재추정 결과 Hero 총높이가 약 650-680px로 줄어, 390×844(세이프에어리어 제외 후 통상 가용 ~650-750px) 기준 폴드에 거의 들어맞거나 아주 약간만 넘는 수준까지 압축했다. 히어로 레일은 카드 개수(2개든 3개든)가 가로 스크롤 행 하나의 높이에는 영향을 주지 않는다는 점도 확인하고 3장을 그대로 유지했다.

9. **사진 대신 생성 SVG/아이콘 타일.** 이 세션엔 네트워크 접근이 없어(`images.unsplash.com` DNS 해석 불가) 고정 Unsplash photo-id가 실제로 로드되는지 검증할 수 없었다. 브리프가 "생성 SVG/CSS 일러스트레이션 welcome, no expression ceiling"이라고 명시적으로 허용하므로, 모든 제품 이미지 자리를 `next/image` 자체를 쓰지 않는 `CategoryTile`(고정 `aspect-[4/3]`, 배경색, lucide 아이콘 하나)로 대체했다 — 검증 불가능한 외부 리소스 리스크를 완전히 제거하면서 동시에 "실패한 이미지 로드가 배지와 충돌한다"는 브리프의 우려 자체를 무의미하게 만드는 선택.

10. **그레이드 등급 경계값.** 브리프는 등급 체계 자체를 지정하지 않았으므로 `gradeFromScore`에 A(≥90)/A-(≥80)/B+(≥65)/B(≥50)/B-(≥30)/C(<30) 임의 6단계를 정의했다 — r67의 4단계(A/A-/B+/B)보다 한 단계 더 세분화한 이유는, 10개 리스팅이 24-97점 전 구간에 퍼져 있어 더 세분화해야 등급 분포가 작위적으로 보이지 않기 때문.

11. **브랜드명 "repick" 유지.** 브리프엔 브랜드명 지정이 없지만, 이 캔디데이트 저장소의 모든 landing-evolve 라운드가 "repick"이라는 동일한 가상 중고거래 브랜드를 공유하는 관례(r67 등에서 확인)를 그대로 따랐다 — 버티컬(가구→자전거)은 바꾸되 브랜드는 카탈로그 전체의 연속성을 위해 유지.

12. **신규성 자가진단.** 메커니즘은 "세로 4단 스테퍼(연속 슬라이더도, 토글도, 드래그 순서변경도 아님) → 선택 집합과 전체 집합을 겹친 4축 레이더(카탈로그에 선례 없음: 게이지·히스토그램·산점도·테이블·레저·그래프·분해 스택·분포 히스토그램은 모두 있었지만 레이더/스파이더는 없었음)"로, 입력 어휘와 출력 시각화 둘 다 목록에 없는 조합이라고 판단했다. 가장 가까운 선례는 r67의 가격대 슬라이더(히스토그램 출력)이지만, 축이 가격이 아니라 컨디션이고, 출력이 2차 리드아웃용 보조 막대그래프가 아니라 메인 증빙 자체인 다축 비교 폴리곤이라는 점에서 다르다고 본다.
