# SCORES — auto-dash-r76

Freeze hash (concat of all candidate `.tsx`/`.ts` under `app/src/app/dash-evolve/r76/*/`, `shasum`): `96fd5c4422e990a7464a04e28030fe65f123a22f`

| 후보 | 1차 게이트 | 1-fix | 2차 게이트(완결) |
|---|---|---|---|
| a — Tracebase (log-search console, light/blue/wide) | sweep cell-overlap(390 Status↔Message 22px; 1264/1280 notifications-svc↔500 13/10px) · a11y label-content-name-mismatch(Account menu) | fix#1: 컬럼폭+ServiceBadge flex 구조 수정+sr-only 라벨. 재게이트에서 미보고 lint 6건(react-hooks/set-state-in-effect×3·unescaped-entities×3) 신규 노출 + sweep 잔존 3px → fix#2(같은 1회 범위의 보정): 전부 해소 | **PASS** — static/lint/sweep/focus/console 0, types 0, weights 3종, a11y 97(aria-progressbar-name만 — 승격 하드페일 목록 밖), perf 98 |
| b — Vantage (radar/bar vendor cockpit, dark/violet/mono) | lint 3건(set-state-in-effect×2·static-components×1) · sweep cell-overlap(390 Lighthouse↔Fathom 8px) · a11y(button-name·color-contrast·label-content-name-mismatch) | fix#1: CommandPalette 조건부 마운트 재구조화+SortIcon 모듈스코프 이동+뱃지 flex min-w-0+버튼 aria-label+아바타 색상. 재게이트에서 데스크톱 프리셋 전용 신규 contrast(New comparison 버튼 white-on-violet-500, 4.4:1) 노출 → fix#2: violet-600 1단 어둡게 | **PASS** — static/lint/sweep/focus/console 0, types 0, weights 3종, a11y 100, perf 97 |
| c — Keel (status-grid terminal, light/orange/no-display-font) | a11y label-content-name-mismatch(Account menu + 54개 그리드 셀 버튼, 총 55건) | fix#1: 그리드 셀 버튼 공통 컴포넌트 1곳 + Account menu 버튼 1곳 — aria-label 제거, sr-only 컨텍스트 스팬으로 교체 | **PASS** — static/lint/sweep/focus/console 0, types 0, weights 3종, a11y 100, perf 93 |

## 메모
- a/b는 1-fix 뒤 재게이트에서 **오케스트레이터가 최초 보고에 빠뜨린 위반**(a: 사전 존재하던 lint 6건을 tail 절삭으로 미전달 / b: 데스크톱 전용 Lighthouse 프리셋 대비 실패를 mobile 프리셋만 확인해 놓침)이 추가로 드러났다. 둘 다 같은 1회 수정 기회의 **완결**로 처리했다(디자이너의 코드 결함 재발이 아니라 오케스트레이터 보고 불완전이 원인이므로, 두 번째 메시지를 새 1-fix 라운드로 소모하지 않음) — 상세는 DECISION.md "정제 조치" 절.
- c 디자이너가 자진 신고: Cell Inspector의 핀 상태에서만 보이는 4개 미니바 버튼에도 같은 유형의 aria-label 순서 불일치가 있을 수 있음(기본 뷰 스캔 밖이라 하드게이트가 못 봄) — judge 렌즈1이 상태를 열어 직접 감사 대상.
- 생존 후보 3개 전원 — §4 JUDGE 패널 3파전으로 진행.
