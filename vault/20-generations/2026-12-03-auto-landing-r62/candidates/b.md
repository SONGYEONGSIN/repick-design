# Candidate b — "Range Finder" (dual continuous 2D-interval brush over a fixed catalog)

Range Finder treats repick's catalog as a two-axis filter problem instead of a single slider or a
discrete picker. Two independent, continuous dual-handle brushes — a price **range** ($0–$1,600)
and a battery-health **range** (50%–100%) — sit inside the Hero next to the headline. Dragging
either handle of either brush (mouse, touch, or keyboard) recomputes one shared pure function,
`deriveMatchState(priceRange, batteryRange)`, which simultaneously reshapes a compact 8-bar SVG
histogram (each bar split into a muted "full pool" ghost and a rose "currently matching" fill that
visibly shrinks, grows, or disappears), updates a live "N listings match" caption, and re-sorts a
2-card preview strip to the two best matches inside the current window (tie-break: highest AI match
percent, then lowest price, then listing id). The same `deriveMatchState` output is threaded through
an "Explore" section's full result grid and into the closing CTA's own sentence and button label, so
no number on the page is a second, independently-typed literal — moving a brush in the Hero changes
the number at the bottom of the page too. The reachable state space is the product of two continuous
intervals, not a single point or a finite discrete set, which is what the brief's archetype asked
for and what distinguishes this from a single-slider or single-toggle device.

## 브리프에 없던 것

1. **무엇을 정해야 했나**: 가격 브러시의 정확한 범위·스텝·최소 간격, 그리고 히스토그램의 고정 빈
   너비.
   **무엇으로 정했나**: $0–$1,600, 스텝 $20, 최소 간격 $100; 히스토그램은 $200 단위 8개 고정 빈.
   **왜**: 브리프는 "$0–$1,200" 를 예시로만 제시했다. 하드코딩된 36개 카탈로그의 실제 가격 분포
   ($158–$1,488)를 여유 있게 덮으면서, 8개라는 빈 개수가 모바일 390px에서도 바(bar) 폭이
   읽히는 하한선이라고 판단했다(`Histogram.tsx`의 `aspect-[400/132]`, bar width ≈44.75px @390px).

2. **무엇을 정해야 했나**: 배터리 브러시의 정확한 범위·스텝·최소 간격.
   **무엇으로 정했나**: 50%–100%, 스텝 1%, 최소 간격 10%.
   **왜**: 브리프 예시는 "70%–100%"였지만, 카탈로그의 실제 최저 배터리 값이 51%였다. 하한을
   70%로 고정하면 배터리가 낮은 품목들이 브러시로 영원히 닿을 수 없는 죽은 데이터가 되어
   "두 브러시가 모두 리스팅을 가리고/보여준다"는 체감이 약해진다. 50%로 낮춰 전체 풀의 양쪽
   끝 모두 브러시로 실제 도달 가능하게 만들었다.

3. **무엇을 정해야 했나**: 36개 리스팅의 실제 이름·가격·배터리·매치율·등급·사진.
   **무엇으로 정했나**: 36개 기기명을 폰/노트북/태블릿으로 나누고, 인덱스 `i`(1–36)에 대한
   결정적 산술식으로 가격(`120+38i`)·배터리(`100-((11i) mod 51)`)·매치율
   (`70+((13i) mod 30)`)·할인율(`15+((i mod 5)*6)`)을 생성한 뒤 리터럴 배열로 고정했다.
   **왜**: 브리프는 "~30–50개의 하드코딩된 결정론적 리스팅"만 요구했지 내용은 지정하지 않았다.
   난수 없이(요구사항상 `Math.random` 금지) 두 축(가격·배터리) 모두에 걸쳐 고르게 분산된 값이
   필요했는데, 손으로 36개를 고르면 두 축 중 하나가 쉽게 뭉친다. 서로 다른 소수에 가까운 배수
   (11, 13)로 모듈러 연산을 돌려 가격 구간마다 배터리·매치율이 겹치지 않게 분산시켰고, 최종
   숫자는 코드가 아니라 결과를 계산해 리터럴로 박아 넣었다(런타임 계산 없음).

4. **무엇을 정해야 했나**: 2-카드 프리뷰 스트립의 동점 처리 규칙.
   **무엇으로 정했나**: `matchPercent` 내림차순 → 동점 시 `price` 오름차순 → 동점 시 `id`
   문자열 비교(`model.ts`의 `compareListings`).
   **왜**: 브리프가 명시적으로 "deterministic tie-break"를 요구했다. id까지 가는 3단계를 둔
   이유는 36개 데이터에 `matchPercent`가 겹치는 항목이 실제로 존재하기 때문(예: id `l1`과
   `l31`이 모두 83) — price까지도 같을 경우(이 카탈로그에는 없지만 향후 데이터가 바뀌어도)
   id가 고유하므로 항상 완전히 결정된 순서가 보장된다.

5. **무엇을 정해야 했나**: 히스토그램 바의 높이를 어떤 분모로 정규화할지.
   **무엇으로 정했나**: 매 렌더마다 "현재 보이는 막대들의 최댓값"으로 다시 정규화하지 않고,
   전체 풀(필터 없음)에서 한 번 계산한 고정 `FULL_MAX_BIN`(=6)을 모든 렌더의 분모로 고정.
   **왜**: 분모를 렌더마다 재계산하면 막대가 줄어도 스케일이 같이 늘어나 버려(남은 막대가 항상
   꽉 채워진 것처럼 보임) "눈에 보이게 줄어든다"는 요구사항이 시각적으로 무력화된다.
   고정 분모라야 막대가 실제로 짧아지는 것이 보인다.

6. **무엇을 정해야 했나**: 페이지 로드시 두 브러시의 초기 위치.
   **무엇으로 정했나**: 가격 $300–$1,100, 배터리 65%–100% (전체 범위가 아님, 36개 중 15개가
   매치).
   **왜**: 전체 범위로 시작하면 "모든 것이 보인다"는 빈 상태와 다를 바 없어 디바이스가 이미
   일하고 있다는 느낌이 없다. 중간값에서 시작해 로드 즉시 "15개 매치"라는 비어있지 않은 의미
   있는 숫자를 보여주고, 사용자가 브러시를 넓히거나 좁히는 양방향 모두를 즉시 체감하게 했다.

7. **무엇을 정해야 했나**: "ghost number"(오버사이즈 희미한 숫자)에 어떤 숫자를 넣을지, 그리고
   그것이 브러시 상태와 연동되어야 하는지.
   **무엇으로 정했나**: 브러시와 무관한 고정값 "36"(카탈로그 전체 크기), Hero의 eyebrow/h1
   블록 우측 상단에 `aria-hidden` 데코로 배치, 어떤 뷰포트에서도 헤드라인 텍스트와 겹치지 않는
   폭(모바일 56px, sm 64px 폰트)으로 제한.
   **왜**: ghost number가 라이브 매치 카운트와 같은 숫자를 비추면, 페이지 안에 "진짜 숫자"가
   두 곳(하나는 라이브, 하나는 정적 느낌의 ghost)처럼 보여 "매니퓰레이션이 CTA까지 이어진다"는
   감사 기준과 충돌할 소지가 있다고 판단했다. 고정된 카탈로그 크기는 순수 장식이라는 점이
   명확해서 라이브 숫자와 경쟁하지 않는다.

8. **무엇을 정해야 했나**: Fig-캡션과 인용부호(quote glyph)를 어느 섹션에 둘지, 그리고 인용구를
   누구의 말로 돌릴지.
   **무엇으로 정했나**: Fig 캡션은 Hero 안 2-카드 스트립 바로 위("Fig. 01 — top 2 matches...");
   인용부호(lucide `Quote`)와 큰 서술문은 SocialProof 섹션에 두고, 특정 실존 인물의 리뷰처럼
   꾸미지 않고 "repick 제품 원칙 문장"으로 서술.
   **왜**: 가짜 리뷰·가짜 인물로 꾸민 인용구는 정책상 금지된 영역에 가깝다고 보고, 브랜드
   자신의 목소리로 된 선언문 형태로만 인용부호를 사용했다.

9. **무엇을 정해야 했나**: 실제 상품 사진 소스.
   **무엇으로 정했나**: 카테고리별(phone/laptop/tablet) 고정 Unsplash photo id 1개씩, 36개
   리스팅이 카테고리에 따라 그 3장 중 하나를 재사용.
   **왜**: 36개 각각에 대해 실존하는 정확한 기기 사진 36장을 고르는 것은 비현실적이고, 이
   카탈로그의 다른 라운드들(r44/r50/r61 등)도 동일 패턴(소수의 고정 id 재사용)을 쓴다 — 그
   관례를 그대로 따랐다.

10. **무엇을 정해야 했나**: Hero 안 compact 카드의 썸네일 크기.
    **무엇으로 정했나**: 64px 정사각형(브리프의 예시인 80px보다 더 작게).
    **왜**: 폴드 예산이 가장 빠듯한 모바일 390px 기준으로, 디바이스(두 브러시+히스토그램) 자체가
    이미 상당한 높이를 쓰기 때문에 카드 썸네일은 더 줄일 수 있는 만큼 줄여 예산을 아꼈다.

## Rose 악센트 대비 계산 (필수)

sRGB → 선형 → WCAG 상대휘도 `L = 0.2126R + 0.7152G + 0.0722B`, 대비 = `(L_light+0.05)/(L_dark+0.05)`.

| 색상 | hex | L | 대비(백색 배경) |
|---|---|---|---|
| rose-500 (ACCENT) | `#F43F5E` | 0.2360 | **3.67:1** |
| rose-600 (ACCENT_TEXT) | `#E11D48` | 0.1735 | **4.70:1** |
| rose-700 (ACCENT_RING) | `#BE123C` | 0.1171 | **6.29:1** |
| zinc-900 (FG) | `#18181B` | 0.0093 | 17.72:1 |
| zinc-600 (MUTED) | `#52525B` | 0.0858 | 7.73:1 |
| zinc-500 (MUTED_FAINT) | `#71717A` | 0.1673 | 4.83:1 |
| zinc-400 (기각) | `#A1A1AA` | — | 2.56:1 — **AA 미달, 사용 안 함** |

- **(1) 큰 텍스트(≥24px/≥19px bold)·비텍스트(테두리/바/채움) 용 베이스 악센트**: rose-500
  (`#F43F5E`) = **3.67:1**. ≥3:1 기준을 충족하지만 4.5:1에는 못 미친다 — 그래서 작은 텍스트에는
  절대 쓰지 않는다 (ghost number "36"에만 사용: 56–64px이므로 large-text 기준 적용, `aria-hidden`
  이어도 color-contrast 검사가 면제되지 않는다는 점을 감안해 일부러 계산함; RangeBrush 트랙 채움
  /핸들 채움/히스토그램 "filtered" 바 채움에도 사용 — 모두 비텍스트).
- **(2) 작은 텍스트(<24px)·아이콘·포커스 링 용 진한 틴트**: rose-600 (`#E11D48`) = **4.70:1**.
  4.5:1을 통과하므로 이 라우트의 모든 작은 악센트 텍스트("Range finder" eyebrow, 배지
  아이콘들, Fig 캡션이 아닌 다른 eyebrow들의 색은 MUTED를 쓰지만 rose 계열 텍스트는 전부
  이 토큰)와 포커스 아웃라인 색(`FOCUS_RING`)이 이 색을 쓴다.
- **(3) 채워진 rose 배경 위의 텍스트 자체 대비**: CTA 버튼(Hero·ClosingCta·스킵링크)은
  배경 `#E11D48`(rose-600) 위에 흰색 텍스트 → **4.70:1**(대칭이므로 동일), 통과. 만약
  rose-500(`#F43F5E`) 위에 흰 텍스트를 올렸다면 3.67:1로 작은 텍스트 기준(4.5:1) 미달이었을
  것 — 그래서 버튼 채움은 의도적으로 rose-600을 쓰고 rose-500은 쓰지 않는다. 반대로 rose-500
  위에 **짙은 ink**(zinc-900)를 올리면 **4.83:1**로 통과한다는 것도 계산해 두었다(현재 페이지는
  rose-500 채움 위에 텍스트를 올리는 요소가 없어 실사용처는 없지만, 토큰 주석에 기록).

## 구현 내용

**인터랙션 (4개 이상)**
1. 가격 범위 듀얼핸들 브러시 — 드래그(포인터 캡처) + 키보드(←/→ 1스텝, PageUp/PageDown
   5스텝, Home/End)로 두 핸들을 독립적으로 이동 (`RangeBrush.tsx`).
2. 배터리 건강도 하한 범위 듀얼핸들 브러시 — 동일한 인터랙션 모델, 독립적인 min/max/step
   (`RangeBrush.tsx` 재사용, `Device.tsx`에서 두 번째 인스턴스).
3. 두 브러시 상태에 실시간으로 반응해 모양이 바뀌는(색만 바뀌는 게 아니라 높이가 늘고 줄고
   사라지는) 8-바 SVG 히스토그램, "전체 풀" 고스트 바와 "현재 매칭" 채움 바를 동시 표시
   (`Histogram.tsx`).
4. 라이브 매치-카운트 캡션("N listings match")과, 동일한 `deriveMatchState`에서 나온 2-카드
   최상위 매치 프리뷰 스트립(결정론적 동점 처리) (`Device.tsx` + `Hero.tsx` + `ListingCard.tsx`).
5. (추가) "Explore" 섹션의 전체 결과 그리드와 닫는 CTA의 문장·버튼 라벨 모두 동일한
   `state.count`/`state.countLabel`을 재사용 — Hero에서 브러시를 움직이면 페이지 하단까지
   숫자가 따라 바뀐다.

**타이포그래피**
- 정확히 3개의 렌더링 폭트 웨이트: `font-normal`(400, 본문/서브헤드/취소선 가격),
  `font-semibold`(600, 라벨/버튼/캡션/eyebrow/카드 제목), `font-extrabold`(800, h1/ghost
  number/가격 숫자/통계 숫자/h2). `font-bold`/`font-medium` 등 다른 웨이트는 전혀 사용하지
  않음(grep으로 확인).
- 디스플레이 서체 `--font-display-wide`는 Hero의 `<h1>` 하나에만 적용. 본문/라벨/숫자는 모두
  `--font-sans`(Pretendard) 상속.
- 레터스페이싱: 헤딩 `-0.02em`(h1, h2들, 인용구), eyebrow `+0.28em`("AI-matched resale",
  "Range finder", "Full result", "Why two ranges"), 캡션 `+0.16em`(Fig. 01 캡션), stat-style
  라벨 `+0.12em`(두 브러시 라벨, 배지 dt 라벨, 통계 dt 라벨).

**완결성 노트**
- 라이트 테마, 순백 배경(`#FFFFFF`), rose 악센트, serif/mono/grotesk 일절 없음.
- 모든 숫자 표시에 `tabular-nums`; 모든 SVG/퍼센트 좌표 계산은 `round2()`로 소수 2자리 고정.
- 두 브러시 핸들 모두 28×28px 탭 타겟(24px 최소 기준 초과), `role="slider"` +
  `aria-valuemin/max/now/text` 완비, `aria-describedby`로 키보드 사용법을 스크린리더에 노출.
- 포커스 표시는 전부 실제 `outline`(`FOCUS_RING` 토큰) — `ring-*`/`outline-none` 없음.
- 그리드 아이템(히스토그램 컨테이너, 브러시 래퍼, 2-카드 그리드의 각 카드, 배지 `dl`의 각
  `div`)에 전부 `min-w-0` 방어적으로 적용.
- 단일 `h1`(Hero), 이후 `h2`만 사용(ExploreSection, ClosingCta) — 레벨 스킵 없음.
- 모든 사용 이미지는 `next/image`(`fill` + 명시적 `aspect-ratio`+배경색 컨테이너), 실제
  `alt` 텍스트, `images.unsplash.com/photo-<고정 id>`만 사용.
- `Math.random`/`Date.now`/`new Date` 전혀 없음 — 모든 "라이브" 숫자는 `priceRange`/
  `batteryRange` state만을 입력으로 받는 `deriveMatchState` 순수함수에서 나온다.
