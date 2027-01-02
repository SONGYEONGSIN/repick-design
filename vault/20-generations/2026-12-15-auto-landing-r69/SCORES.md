# SCORES — auto-landing-r69

Freeze hash (post-1-fix): `42aafc2ce1d324a2e86fddca77f53c6e72a88ad5`

## Hard gate — `node scripts/gate.mjs --target web --routes /landing-evolve/r69/<v>`

| route | a11y | perf | sweep | focus | weights | lint/types/static |
|---|---|---|---|---|---|---|
| a — Switchback (category tabs) | 99→**100** (1-fix: ProductCard h3→h2, heading-order skip) | 82 | 전 폭 오버플로 0 | 0건 누락 | 3종 | 전원 통과 |
| b — Flip it (buy-new/resale toggle, winner) | 100 (1차) | 82 | 전 폭 오버플로 0 | 0건 누락 | 3종 | 전원 통과 |
| c — Union Cycles CB-3 (Fleet Floor reassignment) | 100 (1차) | 64 | 전 폭 오버플로 0 (390/1264/1280/1920 전수 재검증 — reassign 원인 재현 없음) | 0건 누락 | 3종 | 전원 통과 |

1-fix 1건 (a, heading-order). b/c 1차부터 클린. 최종 3/3 PASS.
