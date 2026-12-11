# auto-native-r67 — SCORES

`node scripts/gate.mjs --target native --screens evolve-r67-a evolve-r67-b evolve-r67-c` → **12/12 클린 (전원 1차)** — 1-fix 불필요.

| 후보 | tsc | export | render | iframe |
|---|---|---|---|---|
| a — Teen Spending Limits | pass | pass | pass | pass |
| b — Schedule a Live Selling Stream | pass | pass | pass | pass |
| c — Appeal Your Suspended Account | pass | pass | pass | pass |

→ 생존 3후보 전원 (a, b, c). §4 JUDGE PANEL로 진행.

## §4 JUDGE 패널 집계

| 렌즈 | 1위 | 2위 | 3위 |
|---|---|---|---|
| 렌즈1 (DNA/a11y) | b | a | c |
| 렌즈2 (모바일 상용완성도) | c | b | a |
| 렌즈3 (화면유형/코드표면 차별성) | a | b | c |

1위 표: a=1(렌즈3) · b=1(렌즈1) · c=1(렌즈2) — **완전 3파전 동률.**

**타이브레이크**(brief 렌즈=렌즈1 우선, archetype 렌즈=렌즈3가 그 후보를 최하위로 판정 시 제외): 렌즈1 1위=b, 렌즈3의 b 순위=2위(최하위 아님) → 제외 미발동 → **승자 = b ("Schedule a Live Selling Stream")**, no-winner 아님.

렌즈3이 c에서 확정 코드표면 중복(`r28/a/AccountAppealScreen.tsx`와 "정지 안내 카드" 서브블록 — 부제 문장·스타일키4·라벨2·필드명2·더미값1 문자적 동일)을 발견했으나, c는 애초에 1위 표 1개(렌즈2)뿐이라 승자 확정에 영향 없음. 전체 판정 전문·중복 상세는 `DECISION.md` 참조.
