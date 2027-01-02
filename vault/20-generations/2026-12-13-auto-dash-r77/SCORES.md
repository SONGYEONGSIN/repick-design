# SCORES — auto-dash-r77

Freeze hash (all 3 candidates' `.tsx`/`.ts` concatenated, post-1-fix): `04671ffe967c3d9974c3d0a5a05514cf67d76550`

Gate: `node scripts/gate.mjs --target web --routes /dash-evolve/r77/<v>` (run per candidate — single-route calls, not combined; `/dash-evolve/r77/a`, `/dash-evolve/r77/b`, `/dash-evolve/r77/c`).

| Gate | a — Parity | b — Perimeter | c — Signal |
|---|---|---|---|
| route | ✅ 1개 라우트 응답 OK | ✅ | ✅ |
| types | ✅ 에러 0 | ✅ | ✅ |
| static | ✅ 위반 0 | ✅ | ✅ |
| lint | ✅ 위반 0 (1-fix 후) | ✅ 위반 0 | ✅ 위반 0 |
| weights | ✅ 3종 (렌더 실측) | ✅ 3종 | ✅ 3종 |
| sweep | ✅ 전 폭 오버플로 0 | ✅ | ✅ 전 폭 오버플로 0 (1-fix 후) |
| focus | ✅ 포커스 표시 0건 누락 | ✅ 0건 누락 (1-fix 후) | ✅ 0건 누락 |
| console | ✅ 결함 0 | ✅ 결함 0 (1-fix 후 — 하이드레이션 불일치 해소) | ✅ 결함 0 |
| a11y | ✅ 100 (1-fix 후) | ✅ 100 (1-fix 후) | ✅ 100 (1-fix 후) |
| perf | ✅ 94 | ✅ 98 | ✅ 94 |

## 1-fix 상세 (전 후보 1차 실패 → 재게이트 클린)

- **a**: `lint` 2건(`react-hooks/set-state-in-effect` × 2 — CommandPalette가 effect 안에서 열림 상태를 리셋하려 setState를 직접 호출) + `unused-vars` 1건(`NAV_ITEMS` 미사용 import) + `a11y` `color-contrast`(1건) + `label-content-name-mismatch`(14건 — 테이블 행의 "상세 열기" 버튼). 전부 1차 수정으로 해소.
- **b**: `console`(하이드레이션 불일치 — SVG `<title>`의 JSX 텍스트+표현식 교차가 서버/클라이언트 공백 처리 차이를 냄) + `focus`(SVG 포커스 가능 서클 3건 — 포커스 표시를 형제 엘리먼트에만 그려서 게이트의 포커스 계측이 못 봄) + `a11y` `color-contrast`(다크 테마에 `zinc-500`을 써서 바닥값 `zinc-400` 미달, 12건). 전부 1차 수정으로 해소.
- **c**: `sweep` `page-overflow`(390px, 10px — "다음 큐" 레일 버튼이 `w-full` 없이 flex 콘텐츠 폭대로 늘어남) + `a11y` `color-contrast`(라이트 테마에 `zinc-400`을 써서 바닥값 `zinc-500` 미달, 2건). 전부 1차 수정으로 해소.

세 후보 모두 1회 수정 후 전 관문 클린 통과. 재실패 없음 — §3-1 "판정 후 수정"은 발동하지 않았다(모든 수정이 판정 **전**에 일어났다).
