# auto-dash-r71 — SCORES

Target: dash. Round: 71 (next after r70, 2026-12-01).

## Round-budget / target determination (§0-0-1, §0)
- `node scripts/round-budget.mjs --explain "2"` → `1\t미채움 0종 — N≥2 의 근거(커버리지)가 없다`. `PAGE_TYPES` 전부 채워져 미채움 0종 → 이 세션의 `N=1`. (스케줄 프롬프트가 2회 연속을 요청했으나, 스킬 §연속 라운드 절대로 "라운드마다 §0 재확인" 규칙에 따라 각 라운드가 독립적으로 round-budget을 재확인한다 — 이번이 그 첫 번째 독립 호출이다.)
- Date 2026-12-02 is UTC Wednesday (`getUTCDay()===3`) → native 주기(월요일 고정) 불발동.
- 미채움 0종 → dash/landing/native 균등 난수 → `dash`.
- reassign-queue.md "대기 중": 공란 (마지막 소진 #27, r69). 이번 라운드에 재배정 배정 없음.
- catalog-variety banList (최근 3건: native-r65(undefined) · dash-r70(dark/cyan/mono) · native-r64(RN 고정)) → `{theme:[], accent:[], face:[]}` — 강제 금지 축 없음. 직전 dash 승자(r70, dark/cyan/mono)와 겹치지 않게 소프트 가이드만 부여.

## Macro-bucket assignment (사전 체크)
최근 5개 dash 라운드(r66-r70) 버킷: 3-pane-market(r66a, r70b) · calendar-board(r66b, r67a — 2연속) · railless-treemap(r66c) · network-graph(r67b) · hero+inline-stat(r67c) · master-detail(r69a, r70a). 이번 라운드는 master-detail/3-pane-market-with-watchlist-rail/calendar-board 전부 회피:
- **a**: feed-centric (Tern — trust & safety escalation feed)
- **b**: hero + single dominant visualization, funnel/flow chart (Pathlight — PLG 전환 퍼널)
- **c**: workbench — 토글형 inspector drawer + box plot (Vetra — vendor security review)

다양성 축 배정: a=light/teal/wide · b=dark/amber/grotesk · c=dark/rose/mono.

## Hard gate — 1차

| 후보 | static | lint | types | weights | sweep | focus | console | a11y | perf |
|---|---|---|---|---|---|---|---|---|---|
| a (Tern) | **FAIL** 2 (no-random-image-host, no-next-image-unopt) | **FAIL** 2 (set-state-in-effect, no-unused-vars) | pass | pass 3종 | pass | pass | pass | **FAIL** 88 (aria-hidden-focus·button-name·color-contrast·definition-list·label-content-name-mismatch) | pass 94 |
| b (Pathlight) | **FAIL** 1 (no-random-image-host) | pass | pass | pass 3종 | **FAIL** 2 (cell-overlap 26px·page-overflow 12px @390) | pass | pass | pass 100 | pass 92 |
| c (Vetra) | pass | **FAIL** 7 (set-state-in-effect×3, static-components×4) | pass | pass 3종 | **FAIL** 3 (page-overflow 176px@390, table-overflow 47px@1264/31px@1280) | pass | pass | **FAIL** 92 (button-name·label-content-name-mismatch) | pass 90 |

## 1-fix 루프

- **a**: 9건 전부 수정 지시 전달 → static 2/2, lint 2/2 해소. a11y는 96으로 상승했으나 **재실패** — `color-contrast`·`label-content-name-mismatch` 잔존 (aria-hidden-focus는 해소). **재실패 2회 동일 결과(재측정 확인) → §3 규칙상 탈락.**
- **b**: 3건 수정 지시 전달(picsum 교체 + sweep 2건) → static 1/1 해소, **sweep 재실패(동일 26px/12px)**. 원인 오진단 — 수정자가 `funnel.tsx` 헤더 행을 고쳤으나 실제 원인은 `cohort-table.tsx`의 `headerCell("activated")`·`headerCell("paid")`가 `hideMobile` 미설정으로 390px에서도 노출되어(`verified`·`onboarded`만 숨김) 헤더 5열이 좁은 폭에 몰려 겹침. **수정이 실제 원인을 해소하지 못해 재게이트 동일 실패 → 탈락.** 정확한 진단을 reassign-queue에 등재.
- **c**: 12건 전부 수정 지시 전달 → lint 7/7, sweep 3/3, a11y 2/2 전부 해소. **재게이트 10/10 클린 (a11y 98, landmark-one-main은 비승격 감사라 기록만).** 생존.

## 생존 후보
**c (Vetra) 단독 생존** — a·b는 1-fix 재실패로 탈락. 스킬 §4 "생존 후보 1개면 단독심사로 승자/no-winner만 판정" 적용 — 블라인드 3렌즈 다수결 불가(비교 대상 없음), 독립 디스패치된 솔로 judge가 세 렌즈를 전부 적용해 단독 판정.

## Freeze hash (candidate c, post-fix, pre-judge)
```
cat app/src/app/dash-evolve/r71/c/*.tsx app/src/app/dash-evolve/r71/c/**/*.tsx app/src/app/dash-evolve/r71/c/**/*.ts | shasum
```
`6e1f62e3fd3749d7e2251f88bf533ac13f42b036` (측정 시각: 재게이트 통과 직후, judge 디스패치 전)

## Screenshots
`vault/20-generations/2026-12-02-auto-dash-r71/shots/c-{1280,1440,1920,390}.png` (scroll=0; 문서 레벨 스크롤 없음 — 내부 스크롤 영역만 존재, scrollPlan이 60% 오프셋을 0과 동일하게 산출해 중복 프레임 자동 스킵됨. 단일 스크롤 위치로 완전함).
