# SCORES — auto-landing-r67

Freeze hash: `0476b724a2124c051119a57db69ea6f360ec9a35`

**환경 메모**: 1차 게이트 시도에서 전 라우트가 `/` 포함 500 응답(`.next` 캐시 손상 — `pages-manifest.json`/`build-manifest.json` ENOENT). 스케줄 프롬프트가 지시한 복구 절차(dev 서버 종료 → `rm -rf app/.next` → 재기동) 수행 후 전 라우트 200 복구, 재게이트 진행.

| 후보 | 1차 게이트 | 1-fix | 2차 게이트(완결) |
|---|---|---|---|
| a — "the shape of your budget" (dual-range slider+histogram, dark/rose/wide) | sweep: 데스크톱 전 폭(1264~1920, 12개)에서 히어로 수평스크롤 레일(`overflow-x-auto`)이 자기 자신을 725px 초과(page-brief-core §4 "로컬 가로 스크롤은 모바일 전용" — table-overflow 검사가 `[class*="overflow-x"]` 전체에 적용됨) · a11y `heading-order`(h1→h3, h2 누락) | `lg:flex-wrap lg:overflow-x-visible`로 데스크톱 스크롤 제거 + 레일 라벨을 `<h2>`로 승격 | **PASS** — 10/10, a11y 100, perf 94 |
| b — "Reckon" (compare-tray table, light/amber/mono) | lint 경고 1건(`CompareTable.tsx:55` 미사용 eslint-disable) | 불필요 disable 주석 제거 | **PASS** — 10/10, a11y 100, perf 92 |
| c — "Dial" (timeline scrubber+price history, dark/teal/grotesk) | 없음 — 1차부터 클린 | 불요 | **PASS** — 10/10, a11y 100, perf 70 |

## 메모
- c는 디자이너 자신이 사전에 `next build` 산출물을 직접 열어 opacity:0 SSR 잔존·SVG 라벨 스케일축소를 찾아 선제 수정(게이트가 걸리기 전에 해소) — 하드게이트 1차부터 클린한 이유.
- 3후보 전원 accent 비-기본값(rose/amber/teal) 사용, 전원 콘셉트 노트에 WCAG 상대휘도 직접 계산 기록(필수 조항 충족).
- 생존 후보 3개 전원 — §4 JUDGE 패널 3파전으로 진행.
