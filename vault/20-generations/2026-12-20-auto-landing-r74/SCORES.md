# auto-landing-r74 — SCORES

Source hash (frozen before gating): `4eb918e4d5d357bedf2447757a489b7b74a01980`
(`cat app/src/app/landing-evolve/r74/*/*.tsx app/src/app/landing-evolve/r74/*/*.ts | shasum`)

| candidate | route | static | lint | types | weights | sweep | focus | console | a11y | perf | result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| a — Horizon Trail 3 (spatial defect tagger) | pass | pass | pass (1차) | pass | 3종 | pass | pass | 결함 0 | 100 | 98 | **생존 (1차 클린)** |
| b — Floorline (trust-threshold knob) | pass | **1차 실패**(`react/no-unescaped-entities` ×2, FloorExplainer.tsx:35,44) → 1-fix(`&apos;` 치환, 카피 불변) → 재게이트 클린 | pass | 3종 | pass | pass | 결함 0 | 100 | 95 | **생존 (1-fix 후 클린)** |
| c — Rareform (persona reasoning reweight) | pass | pass | pass (1차) | pass | 3종 | pass | pass | 결함 0 | 100 | 99 | **생존 (1차 클린)** |

모든 후보 생존. 3후보 모두 judge 패널로 진행.
