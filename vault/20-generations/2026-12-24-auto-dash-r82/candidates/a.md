# Candidate a — Routehive (map-centric operations console)

Routehive is a last-mile delivery dispatch SaaS for a regional logistics carrier. The page
(`app/src/app/dash-evolve/r82/a/`) is a single-screen operations console whose dominant surface
is a generative hex-grid "service area" map (no tile library — pure SVG, trig-derived, rounded to
2 decimals): 7 named territories (axial hex coordinates, pointy-top hexagons) plus 12 dimmed
"fringe" hexes for out-of-coverage context, with 14 vehicle markers plotted as real focusable
HTML `<button>`s layered over the SVG (never SVG-focusable elements, so focus paint never depends
on a sibling). A Fleet rail (vehicle list, filterable) and a per-vehicle Detail/inspector panel sit
beside the map in a fixed 7/2/12-col split at `xl`, never a trailing full-width table and never a
hero/stat-band before the map — the page title bar is a plain title + subtitle, and KPI chips live
inline in a slim map toolbar next to the layer-view segmented control, not as a separate stat row.

Interactions implemented (5, all `'use client'`, deterministic, `motion-reduce`-gated where
animation exists): **(1)** selection sync — clicking a vehicle marker on the map, a row in the
Fleet rail, or a command-palette result all drive the same `selectedVehicleId` state, which
highlights the marker, the rail row, the vehicle's home hex outline, and repaints the Detail panel
and its route-trace dashed line to the vehicle's next stop; **(2)** a real sortable/filterable
Stops table in the Detail panel (`aria-sort`, three sort keys, a status segmented-control filter,
`table-fixed` + `colgroup` % widths, no horizontal scroll at any tested width); **(3)** a map
layer toggle (Capacity vs. On-time) that re-drives the hex choropleth fill and the persistent
per-hex metric text; **(4)** a keyboard-accessible crosshair-tooltip trend chart (on-time rate,
last 8 hours) — arrow keys move the crosshair, an `aria-live` region announces the value, focus
ring lives on the chart's own wrapper `div`; **(5)** a ⌘K command palette (vehicles, territories,
quick actions). Font: Pretendard body throughout; `--font-display-grotesk` used only on the page
`h1` ("Operations console") and the sidebar wordmark ("Routehive"), nowhere else. Exactly 3
rendered weights (400 body default / 500 `font-medium` / 600 `font-semibold`); no `font-bold`,
`<strong>`/`<b>`, or unstyled `<th>` anywhere (every `<th>`'s text lives inside a `font-medium`
button, overriding the browser's default bold). Completeness markers aimed at Mercury/Asana/n8n
level: one `Surface` card recipe reused by every panel, a real component system (`ui.tsx`:
Surface/SurfaceHeader/Eyebrow/StatusBadge/ProgressBar/Segmented/Tabs/Dropdown), reconciling
aggregates computed from the vehicle/stop arrays (never hand-typed totals), `Intl`-free but
`tabular-nums` numeric formatting throughout, and a state-branch contrast audit (bumped several
`zinc-500`s to `zinc-600` on tinted surfaces, e.g. the disabled "Stop queued" dispatch button).

## 브리프에 없던 것

1. **도메인/브랜드 구체화** — ① 정확히 어떤 산업의 지도 콘솔을 만들지 브리프가 지정하지 않음.
   ② "라스트마일 배송 디스패치"를 선택하고 브랜드명 "Routehive"(hex-grid territory = hive)를
   발명함. ③ 배정된 예시 목록("fleet tracking, field-service territory, delivery routing...")
   중 하나를 고르되, 헥스그리드 지오메트리와 자연스럽게 어울리는 "벌집=구역" 은유를 브랜드명에
   반영해 지도 중심성을 이름에서부터 강화하기 위함. 충돌 체크: `Harborline`, `Meridian`,
   `Driftline`, `Switchback`, `Waypost`가 이미 카탈로그에 있어 모두 탈락시키고 `Routehive`로
   확정(grep 결과 깨끗함).

2. **지도를 "진짜 지도"처럼 보이게 할 지오메트리 선택** — ① 브리프는 "SVG/CSS로 만든 결정론적
   지도"만 요구하고 구체적 투영법은 지정하지 않음. ② 정육각형(flat/pointy-top) 축좌표(axial
   coordinate) 그리드를 선택, 중심+1링(7개)을 "구역"으로, 2링(12개)을 "미배정 외곽"으로 명명.
   ③ Uber H3 같은 실제 지리공간 업계 관행(hex-bin coverage map)을 참고해 "필드서비스 구역"
   도메인과 직접적으로 들어맞고, 좌표를 trig 공식(axialToPixel)으로 계산해 "삼각함수 좌표
   2자리 반올림" 규칙을 자연스럽게 만족시킬 수 있었음.

3. **차량/구역 개수, 배치, 상태 분포** — ① 몇 개의 구역·차량·정류장을 둘지, 구역별 차량 수를
   균등/불균등 중 무엇으로 할지 브리프가 정하지 않음. ② 구역 7개, 차량 14개(구역당 1~4대
   불균등 분배: 4/2/1/3/1/2/1), 차량당 정류장 3~5개, 상태는 en_route/delayed/on_break/idle/
   returning 5종을 수작업 배열로 고정 배분. ③ 균등 분배(구역당 2대 고정)로는 "Capacity"
   맵 레이어의 단계(tier)가 전혀 안 보여 시각화가 무의미해지므로, 합이 14로 재귀적으로
   검증되는 선에서 일부러 불균등하게 설계함(브리프의 "합계가 재귀적으로 맞아야 한다" 규칙은
   지키되 다양성 확보).

4. **좁은 Detail 패널(열두칸 중 3칸, ~1280px에서 ~246px)에서 표 레이아웃 수치** — ① 표 컬럼
   폭 비율과 상태 라벨 문구 길이를 브리프가 지정하지 않음. ② colgroup을 50/22/28%로, 상태
   라벨을 "Open/Late/Done"(기존에 쓰려던 "Pending/Delayed/Completed"보다 짧게), ETA를
   "47m" 형식(공백·"min" 생략)으로 단축. ③ 브리프의 "table-fixed + % colgroup이 실제 콘텐츠보다
   좁으면 텍스트가 다음 칸과 겹쳐 보인다"는 경고를 그대로 따른 결과 — 1280px 폭에서 실제 렌더
   폭을 역산해 라벨이 배지 안에 들어가는지 수작업으로 계산해 확정함.

5. **상태별 톤 매핑(색상 의미)** — ① 어떤 상태에 어떤 색을 쓸지 브리프가 정하지 않음(accent는
   indigo 하나로 고정하되 상태 배지는 보통 별도 semantic 색을 쓰는 관행이 있음). ② en_route=
   emerald, delayed=amber, on_break/idle=zinc(음영 2단계), returning=indigo(단일 accent와
   의미적으로 맞물리는 "복귀 중" 상태에만 accent 재사용)로 매핑. ③ 업계 관행(성공=초록,
   경고=호박색, 중립=zinc)을 따르되, "accent는 indigo 하나만"이라는 규칙을 깨지 않기 위해
   근거 있는 상태(귀환 중)에만 accent를 재사용하는 절충안을 택함.

6. **지도 마커를 SVG가 아닌 HTML 버튼으로 구현하는 결정** — ① 브리프는 "SVG를 포커스 가능하게
   만들 경우" 주의사항만 주고, 마커 자체를 SVG로 할지 HTML로 할지는 정하지 않음. ② 지도의
   헥스/경로/텍스트는 순수 장식용 SVG로 두고, 실제 상호작용(포커스·클릭)이 필요한 차량 마커
   14개는 모두 `<button>` 절대위치 오버레이로 구현. ③ 브리프가 명시한 "SVG 형제 요소에 의존한
   포커스 표시는 자동 검사기에 안 잡힌다"는 함정을 원천적으로 피하기 위한 아키텍처 선택 —
   포커스 스타일이 항상 포커스된 요소 자기 자신에 칠해지도록 보장.

7. **페이지 제목(h1)의 위치와 표시 여부** — ① "page h1에 디스플레이 폰트를 쓰라"는 규칙은
   있지만 앱 셸 안에서 h1을 어디에 보이게 둘지는 지정 안 됨. ② 처음엔 `sr-only` h1만 두려다,
   display 폰트를 실제로 눈에 보이는 헤드라인급 요소에 쓰는 취지를 살리기 위해 Topbar 아래에
   별도의 얕은 타이틀 바("Operations console", `--font-display-grotesk`, 19px)를 추가. ③
   브리프가 명시적으로 경고한 "hero/stat-band → dominant-viz+rail → trailing table" 수렴
   패턴을 피하려고, 타이틀 바에는 통계 카드 없이 제목+부제만 두고 KPI는 별도의 맵 툴바로
   분리함.
