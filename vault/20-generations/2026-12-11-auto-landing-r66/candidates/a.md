# Candidate a — "Signal"

One-line concept: a three-slider priority-weight panel drives a decorative radar triangle and
live-reranks a five-sneaker pool inside the hero itself — price/condition/delivery weights are
the sole interactive state, read again by the preview cards' score breakdown, the value
section, and the closing CTA.

Macro skeleton: hero-as-weighting-console (continuous multi-slider input → output-visualization
radar + reordering ranked list), dark theme, lime accent, `--font-display-grotesk`.

## 브리프에 없던 것

1. **무엇을 정해야 했나**: accent 계열을 라틴 디스플레이와 함께 무엇으로 고를지 — 정본 기본값
   `#6E56CF`는 최근 라운드(r64 violet-hex)와 겹치고, `catalog-variety.mjs`가 violet-hex/amber/teal을
   최다 축으로 보여줬다.
   **무엇으로 정했나**: lime 계열의 임의 hex 3단(`#7ccf00` 텍스트용 / `#5ea500` 채움 배경 /
   `#497d00` hover). `#7ccf00` vs 배경 `#0B0B0F` = **10.09:1**(전 크기 AA 통과, 직접 텍스트용).
   채움 배경 `#5ea500` 위에는 **어두운 잉크(#0B0B0F) 텍스트가 6.42:1**(흰 텍스트는 3.06:1로 대형만
   통과) — 정본 기본값과 반대 방향(어두운 잉크가 이김)인데, DNA §Color Tokens가 이미 "다른 계열을
   골랐으면 같은 계산을 그 색으로 다시 한다"고 적어 둔 바로 그 경우다.
   **왜 그렇게 정했나**: WCAG 상대휘도 직접 계산(node 스크립트, sRGB 선형화 후 0.2126/0.7152/0.0722
   가중합) — lime은 휘도가 높은 계열이라 흰 텍스트보다 어두운 잉크가 항상 더 높은 대비를 낸다. 계산
   없이 정본 기본값(흰 텍스트)을 그대로 썼다면 3.06:1로 본문 크기 AA(4.5)에 못 미쳤을 것이다.

2. **무엇을 정해야 했나**: 레이더 SVG의 삼각함수 좌표를 어떻게 결정론적으로 만들지 — 코어 §3이
   "SVG 삼각함수 좌표는 소수 2자리 반올림"만 적어 두고 축 각도 자체는 지정하지 않았다.
   **무엇으로 정했나**: `Math.cos`/`Math.sin`을 런타임에 호출하지 않고, 세 축(Price/Condition/
   Delivery)의 단위벡터를 `[0,-1]` · `[0.87,0.5]` · `[-0.87,0.5]`로 **모듈 상수에 하드코딩**했다.
   **왜 그렇게 정했나**: 소수 2자리 반올림은 "서버/클라이언트 렌더 패스 사이의 부동소수점 표면"을
   없애기 위한 수단인데, 애초에 계산을 안 하면(고정 상수) 그 표면이 원천적으로 없다 — 반올림보다
   더 강한 보장이고, 매 렌더마다 삼각함수를 다시 부르지 않아도 된다.

3. **무엇을 정해야 했나**: 기본 가중치(default weights)를 얼마로 둘지 — 코어의 "증명은 상시노출"
   원칙상 조작 전에도 랭킹이 의미 있는 1위를 보여줘야 하는데, 세 값을 전부 같게 두면(예: 50/50/50)
   결과가 "그냥 평균"처럼 읽혀 디바이스의 존재감이 약해진다.
   **무엇으로 정했나**: `price:30, condition:70, speed:25`(합 125, 서로 다른 값). 이 기본값에서
   Air Jordan 1이 76점으로 명확히 1위이고, price를 100/10/10으로 올리면 Veja Knit(89)으로, speed를
   10/10/100으로 올리면 Air Jordan 1(92)이 그대로 1위를 지키지만 순위 자체는 크게 흔들린다 — 세
   극단 모두 손으로 계산해 확인했다(데이터 노트에 계산 과정 보존, data.ts 주석 참조는 생략했으나
   오케스트레이터 세션에서 직접 손계산으로 검증).
   **왜 그렇게 정했나**: 서로 다른 기본값을 둬야 "조작=가치체감"이 조작 전/후 모두에서 증명되고,
   기본 상태 자체가 이미 비어 있지 않은 1위를 보여주는 `auto-landing-r9` delta(기준선이 0이 아니게
   하라)를 만족한다.

4. **무엇을 정해야 했나**: 레이더 SVG를 접근성 트리에 어떻게 노출할지.
   **무엇으로 정했나**: `aria-hidden="true"`로 전부 숨겼다.
   **왜 그렇게 정했나**: 레이더가 그리는 세 숫자는 슬라이더(키보드 조작 가능, 값 노출)와 랭크드
   리스트(실제 점수 텍스트)에 이미 전부 중복 노출돼 있어, 숨겨도 정보 손실이 없다 — 장식적
   시각화를 숨기는 것이 "색만으로 의미 전달 금지"보다 더 안전한 선택이라고 판단했다.
