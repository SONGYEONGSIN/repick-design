# SCORES — auto-landing-r68

Freeze hash (post-fix, judged state): `055c16fedeb7099f8815bc6245ec9214c90ae667`

| 후보 | 1차 게이트 | 1-fix | 2차 게이트(완결) |
|---|---|---|---|
| a — "Query Ledger" (free-text keyword search scoring 8 fixed listings, dark/teal/grotesk) | 없음 — 1차부터 클린 | 불요 | **PASS** — 10/10, a11y 96(실패 감사 `aria-prohibited-attr` — 승격 하드페일 목록 밖, 기록만), perf 89 |
| b — "Two Signatures" (continuous trust dial blending seller-claim vs verification score, tilting SVG balance scale, amber/mono) | 없음 — 1차부터 클린 | 불요 | **PASS** — 10/10, a11y 100, perf 92 |
| c — "Fleet Floor" (4단 조건등급 스테퍼 + 2중 레이더차트, emerald/no-display-face) | sweep 3건: 390px page-overflow 166px · 1264px 42px · 1280px 34px | `RadarLegend.tsx` 그리드 안전장치(`1fr`→`minmax(0,1fr)`+`min-w-0`) + `Hero.tsx` 패널 그리드 동일 수정 | **FAIL (탈락)** — 1264/1280px 2건은 해소됐으나 **390px 1건이 수정 전후 동일 수치(166px)로 재실패**(실제 원인이 레전드가 아니라 바깥 패널 2열 그리드 자체로 추정 — designer 자진 보고). 1-fix 규칙상 재실패=탈락. [[reassign-queue]] #30 등재(바깥 패널 그리드를 `sm:` 미만 1열로 스택하라는 구체 지시 포함). |

## 메모
- 3후보 전원 콘셉트 노트에 WCAG 상대휘도 직접 계산 기록(필수 조항 충족) — a: teal fill `#0F766E`+white≈5.48:1(off-the-shelf teal-600 백색 텍스트는 3.75:1로 실패했을 것이라 직접 더 어둡게 선택) · b: amber(문서화, 요약 미확인) · c: emerald-600 fill+dark-ink(캔버스색) 텍스트≈5.21:1(흰 텍스트는 3.77:1로 대형전용 — 일반 가이드의 반대 방향임을 직접 계산으로 확인).
- 디스플레이 활자 라운드 배정(직전 승자 r67=wide 금지): a=grotesk, b=mono, c=none(미사용) — 3종 모두 서로 다르게 배정, wide 전원 회피.
- c는 §3 하드게이트 1-fix 1회 실패로 탈락 — **생존 후보 2개(a, b)로 §4 JUDGE 패널 진행**(스킬 §4: "생존 후보 2개 이상일 때" 정상 판정, 1개 미만 아님).
