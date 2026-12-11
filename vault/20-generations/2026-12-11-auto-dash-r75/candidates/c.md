# Candidate C — Tideline: Studio Delivery Calendar & Board

**Concept in one line**: Tideline is a shared delivery calendar for a creative-studio ops team (Lumen Studio) whose hero is a view toggle between a full December month grid and a four-column kanban board — both built from the same deterministic deliverable list — with a persistent weekday/status rollup strip and a detail side panel, where selecting a day/card updates only the detail panel and hovering a weekday/column header updates only the rollup strip's highlighted tile, two deliberately separate reactions on two different widgets.

Dark theme, teal accent (`teal-400`/`teal-500`), wide display face (`--font-display-wide`) on the wordmark and h1 only. Avoided the round's other two macro-skeletons (A/B split console, master-detail list+pane) entirely — there is no comparison pane and no list-driving-a-single-pane pattern anywhere on the page.

## 브리프에 없던 것

1. **무엇을 정해야 했나**: 캘린더/보드 두 축 중 어느 쪽이 "진짜 캘린더"다운 폭(다중 월 탐색)을 가질지, 아니면 데이터 범위를 얼마나 좁게 잡을지.
   **결정**: 12월 한 달만 생성하고(이전/다음 버튼은 범위 양끝에서 비활성), 42칸이 아닌 실제 필요한 5주(35칸) 그리드로 맞췄다. 보드도 같은 한 달치 deliverable 리스트를 상태별로 재그룹한 것일 뿐, 별도 데이터셋을 만들지 않았다.
   **왜**: 브리프의 핵심은 "캘린더/보드가 지배적 시각 요소"라는 매크로 골격이지 "몇 개월을 넘나드는 탐색"이 아니다. 여러 달 데이터를 만들면 결정론적 생성 로직과 롤업 합산 검증(부분합=총합)이 불필요하게 복잡해지고 회귀 위험이 커지는데, 얻는 것은 비활성 상태인 prev/next 버튼뿐이었다.

2. **무엇을 정해야 했나**: 보드 컬럼 헤더에서 "호버하면 롤업 스트립의 해당 타일만 강조"를 구현하면서 동시에 그 헤더 라벨을 `<h3>`로 두려 했는데, `<h3>`를 `<button>` 안에 넣으면 HTML 콘텐츠 모델(버튼은 heading content를 담을 수 없음) 위반이라는 걸 발견했을 때 어떻게 구조를 바꿀지.
   **결정**: 헤더를 비대화형 `<div onMouseEnter/onMouseLeave>`로 바꾸고 그 안에 `<h3>`는 평범한 텍스트로 두되, 키보드 포커스로 같은 효과를 내는 별도의 작은 `<button>`(보이는 텍스트는 카운트 숫자, `aria-label`에 그 숫자를 포함한 전체 설명 문장)을 헤딩 옆에 추가했다.
   **왜**: 시맨틱 위반을 감수하고 넘어가는 대신, 마우스 호버와 키보드 포커스 양쪽 경로를 모두 유효한 HTML로 보존하는 쪽을 선택했다. "캘린더의 수많은 작은 버튼이 전부 키보드로 닿아야 한다"는 브리프의 명시적 요구를 보드 컬럼 헤더에도 똑같이 적용한 결과다.

3. **무엇을 정해야 했나**: discipline(5종)과 status(4종)라는 두 개의 독립된 분류축에 각각 색을 입히면 총 색상 수가 늘어나는데, "ONE accent(teal) used sparingly"를 어디까지 지킬지.
   **결정**: discipline은 작은 점(dot) + 중립 `zinc-300` 텍스트로만 표시해 색이 "장식적 보조 신호"로만 작동하게 하고, status는 배지(배경+텍스트 모두 컬러)로 표시하되 "Shipped"에는 teal을 재사용했다. 새 채도 높은 색을 늘리는 대신 있는 축(teal)을 완료 상태 의미로 재사용했다.
   **결정**: dot 색만 쓰는 discipline 태그는 색맹 사용자에게도 항상 텍스트 라벨이 함께 있어 "color + text/icon together" 요구를 자연스럽게 만족시키면서, 전체 페이지가 8~9가지 포화색으로 번잡해지는(브리프가 경계한 "world-building/극장식" 쪽) 것을 피했다.

4. **무엇을 정해야 했나**: 보드 카드와 캘린더 상세 패널의 담당자 표시가 이니셜 배지(`PS`, `MW` 등) 하나뿐인 자리에서, 그 배지를 `aria-hidden`으로 완전히 숨기면 스크린리더 사용자는 그 deliverable의 담당자를 전혀 알 수 없게 되는 문제를 어떻게 풀지.
   **결정**: `InitialsBadge`를 `aria-hidden` 제거하고 `aria-label="Assigned to {name}"`을 달되, 내부의 두 글자 이니셜 자체는 장식으로 숨겼다. 이 배지가 담긴 상위 `<button>`의 접근 가능한 이름 계산에 그 라벨이 자동으로 합류한다.
   **왜**: 브리프의 "aria-hidden은 대비 예외가 아니다"와 같은 정신을 확장해, "유일한 정보 전달 수단을 장식으로 숨기면 안 된다"는 더 근본적인 문제로 봤다. 이미 이름이 텍스트로 병기되는 자리(상세 패널의 주간 로드 블록)에서는 약간 중복 안내가 되지만, 정보 누락보다 약간의 중복이 안전하다고 판단했다.

5. **무엇을 정해야 했나**: 390px에서 7열 월 그리드를 그대로 줄이면 날짜 숫자와 칩이 터치에 부적합할 만큼 좁아지는데, 브리프가 제안한 "month view → agenda/list view" 전환을 정확히 어떤 기준(브레이크포인트)과 어떤 콘텐츠 밀도로 구현할지.
   **결정**: `sm`(640px) 미만에서는 그리드를 완전히 숨기고, 31일 전부를 한 줄씩 보여주는 세로 아제다 리스트로 바꿨다(빈 날도 "No deliverables"로 표시). 롤업 스트립의 요일-호버 상호작용은 아젠다 모드에서는 제공하지 않는다 — 요일 헤더 자체가 없기 때문이다.
   **왜**: 31일을 전부 보여주는 쪽을 택한 건 "정보 숨김 없음" 원칙에 더 부합하고, 날짜가 없는 날들의 패턴(예: 주말 공백)도 그대로 드러난다. 요일-호버 상호작용을 모바일에서 생략한 것은 터치 기기에 "hover"가 의미 있는 입력이 아니기 때문이며, 최소 요구 4개 상호작용은 이미 데스크톱에서 전부 충족하므로 모바일에서 이 하나가 빠지는 건 저하(degradation)가 아니라 적절한 입력 양식 대응으로 봤다.
