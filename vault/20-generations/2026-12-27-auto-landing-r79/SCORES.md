# SCORES — auto-landing-r79

Frozen source hashes (before gate, `cat <route>/*.tsx <route>/*.ts | shasum`):
- a: `a6c30aca906de07b45459a19867d00b7997ce733`
- b: `b8d7341bc2e65c7e9135681392d8d997a835e517`
- c: `6b0e157e5dd38f98b3ed5d4b9cc3fd468a3ce510`

All three candidates passed §3 hard gate **clean on the first attempt** — no 1-fix loop needed.

| gate | a | b | c |
|---|---|---|---|
| route | pass | pass | pass |
| types | pass (에러 0) | pass (에러 0) | pass (에러 0) |
| static | pass (위반 0) | pass (위반 0) | pass (위반 0) |
| lint | pass (위반 0) | pass (위반 0) | pass (위반 0) |
| weights | pass (3종) | pass (3종) | pass (3종) |
| sweep | pass (오버플로 0) | pass (오버플로 0) | pass (오버플로 0) |
| focus | pass (미표시 0건) | pass (미표시 0건) | pass (미표시 0건) |
| console | pass (0 결함 / 117건) | pass (0 결함 / 26건) | pass (0 결함 / 162건) |
| a11y | pass (100) | pass (100) | pass (96 · `aria-prohibited-attr` 실패감사, 승격 목록 밖 — 기록만) |
| perf | pass (84, 기록) | pass (90, 기록) | pass (84, 기록) |

`verdict.pass`: a=true, b=true, c=true. `violations`: 전원 `[]`.

3 생존 후보 모두 judge 패널로 진입.

## 타깃 파라미터
- target: landing · BRIEF: design-principles.md · variety: theme=light(전원, dark 2주 연속 사용으로 금지) / accent a=indigo b=rose c=sky(전원 상이) / face a=wide b=mono c=none(grotesk 전회 사용으로 제외)
