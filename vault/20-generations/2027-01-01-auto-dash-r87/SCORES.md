# SCORES — auto-dash-r87

freeze hash (post-fix, pre-judge): `c297ab9e4d0a5d9b752d9f36282f53264ba93e99`

| candidate | route | static | lint | types | weights | sweep | focus | console | a11y | perf |
|---|---|---|---|---|---|---|---|---|---|---|
| a — "Keyline" (master-detail, seller-verification queue) | OK | 0 | 0 (fix) | 0 | 3종 | 0 | 0 누락 | 0 | 100 (fix) | 97 |
| b — "Custody" (feed-centric, trust & safety signal console) | OK | 0 | 0 (fix) | 0 | 3종 | 0 | 0 누락 | 0 | 100 | 92 |
| c — "Payrail" (KPI-hero+inline-stats, seller payout reconciliation) | OK | 0 | 0 (fix) | 0 | 3종 | 0 | 0 누락 | 0 | 100 | 95 |

## 1차 하드게이트 실패 — 전 후보 공통 1건
3후보 전원이 **독립적으로 같은 결함**을 냈다: 커맨드 팔레트(a, c)와 피드 페이지네이션(b)에서 "열릴 때/의존값이 바뀔 때 상태를 리셋"하는 로직을 `useEffect` 안에서 `setState`를 직접 호출하는 방식으로 구현 — `react-hooks/set-state-in-effect` 하드페일. 3인이 서로를 모른 채 같은 실수를 낸 사례(이 레포가 이미 여러 번 관측한 수렴 패턴).

## 1-fix 진단/수정 로그

**a ("Keyline")** — 복합 실패, 2단계 진단이 필요했다:
1. 1차: lint `set-state-in-effect`(CommandPalette.tsx:65, 쿼리 변경 시 activeIndex 리셋) + a11y 96(color-contrast 3건 — 선택된 행의 `bg-violet-50` 틴트 배경 위 `text-zinc-500`가 4.4:1로 미달, muted 표면 하한은 zinc-600 — `dash-brief-v3` "상태 분기 대비" 조항 그대로 + label-content-name-mismatch 5건 — 계정메뉴 버튼(가시 텍스트 "DW" 이니셜이 `aria-label="Account menu for Dana Whitcombe"`에 리터럴로 없음) + 리스크차트 막대 4개(가시 텍스트가 SVG 숫자+라벨 두 조각인데 `aria-label`에 없음).
   1차 수정: `useEffect` 리셋을 `useRef` 기반 렌더-중 비교로 치환(이전 쿼리 대조) → **재게이트에서 새 결함 발생**: `react-hooks/refs`(렌더 중 `ref.current` 읽기/쓰기 금지 — 이 레포 lint 설정이 React 기본보다 엄격, `auto-dash-r36/b` "Ledgerline" 선례와 동일 함정) + `text-zinc-500`→`text-zinc-600` 3건 해소 + 계정메뉴 `aria-label`에 이니셜 리터럴 추가로 해소 + 차트 막대 `aria-label`에 `{count} {label}` 접두 추가했으나 **여전히 재실패**(동일 4건).
   2차 수정: `useRef` 패턴을 이 레포의 기존 검증된 관용구(`app/src/app/dash/d37/CommandPalette.tsx`의 `useState` 미러링 패턴)로 교체 — `react-hooks/refs` 해소. 차트 막대 `label-content-name-mismatch`는 axe-core 소스(`labelContentNameMismatchEvaluate`/`visibleVirtual`)를 직접 읽어 원인 확정: 가시 텍스트 연결은 **구분자 없이 `join('')`** 되므로("4"+"Low risk" → "4low risk", 공백 없음) `aria-label`에 아무리 "4 Low risk"처럼 공백을 넣어도 문자열 포함 검사(`curatedName.includes(curatedVisibleText)`)가 실패한다. 해소: SVG와 라벨 span 사이에 명시적 `{" "}` 텍스트 노드를 추가해 **가시 텍스트 자체**가 공백을 갖게 함(기존 `aria-label` 문구는 그대로 유지) — `auto-dash-r85` "Benchlight" 선례와 동일 기법.
   **최종 재게이트: 10/10 클린.**

**b ("Custody")** — 단일 원인: `page.tsx:100` (피드 윈도우 변경 시 페이지네이션 리셋)도 같은 `set-state-in-effect`. `useState` 미러링 패턴(a에서 쓴 것과 동일)으로 1차 시도에서 바로 해소. 재게이트 10/10 클린.

**c ("Payrail")** — 3건 동일 계열: `BatchInspector.tsx:38`(패널 열릴 때 탭 리셋) + `CommandPalette.tsx:34,41`(팔레트 열릴 때 쿼리/인덱스 리셋 + 결과 축소 시 인덱스 클램프). 포커스·키다운 와이어링은 진짜 외부 시스템 동기화라 effect에 남기고, `setState` 리셋 부분만 `useState` 미러링 패턴으로 분리. 1차 시도에서 바로 해소. 재게이트 10/10 클린.

**일반화**: `useRef` 기반 "렌더 중 이전 값 비교"는 React 공식 문서의 권장 패턴처럼 보이지만 **이 레포의 lint 설정은 그보다 엄격**하다(`react-hooks/refs`가 렌더 중 ref 읽기/쓰기 자체를 금지) — 같은 결함 클래스를 `auto-dash-r36/b`·`r67/b`가 이미 남겼다. 올바른 관용구는 `useState` 쌍(현재값+미러)이다.
