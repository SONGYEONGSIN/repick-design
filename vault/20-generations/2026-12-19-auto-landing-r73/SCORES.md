# SCORES — auto-landing-r73

Freeze hash (post 1-fix, all candidates final): `cat app/src/app/landing-evolve/r73/*/*.tsx app/src/app/landing-evolve/r73/*/*.ts | shasum`

## candidate a — "Lot 014" price-decay slider (amber/dark/grotesk)

| gate | result | detail |
|---|---|---|
| route | pass | 1개 라우트 응답 OK |
| types | pass | 에러 0 |
| static | pass | 위반 0 |
| lint | pass | 위반 0 |
| weights | pass | 3종 (렌더 실측) |
| sweep | pass | 전 폭 오버플로 0 |
| focus | pass | 포커스 표시 0건 누락 |
| console | pass | 메시지 26건 · 결함 0 |
| a11y | pass | 100 |
| perf | pass | 96 (기록만) |

1-fix: 불요 (1차 클린).

## candidate b — "Orbit X2 vs Haven M6" drag-to-resize split-panel compare (violet/dark/no-display-face)

| gate | result | detail |
|---|---|---|
| route | pass | 1개 라우트 응답 OK |
| types | **1차 FAIL → 1-fix → pass** | 1차: TS2322 (`Reveal.tsx:20`, `HTMLMotionProps<"div">`의 `children` 타입(`MotionValue` 유니온 포함)이 일반 `ReactNode` 분기에 안 맞음). 수정: `children` prop을 `Omit<HTMLMotionProps<"div">, "children"> & { children?: ReactNode }`로 재선언해 reduced-motion 분기가 쓰는 평범한 `ReactNode` 타입과 분리. 재게이트 에러 0. |
| static | pass | 위반 0 |
| lint | pass | 위반 0 |
| weights | pass | 3종 (렌더 실측) |
| sweep | pass | 전 폭 오버플로 0 |
| focus | pass | 포커스 표시 0건 누락 |
| console | pass | 메시지 13건 · 결함 0 |
| a11y | pass | 100 |
| perf | pass | 67 (기록만) |

1-fix: 1회 사용, 해소. 재실패 없음.

## candidate c — e-bike checkbox comparison table (sky/dark/grotesk)

| gate | result | detail |
|---|---|---|
| route | pass | 1개 라우트 응답 OK |
| types | pass | 에러 0 |
| static | pass | 위반 0 |
| lint | pass | 위반 0 |
| weights | pass | 3종 (렌더 실측) |
| sweep | pass | 전 폭 오버플로 0 |
| focus | pass | 포커스 표시 0건 누락 |
| console | pass | 메시지 26건 · 결함 0 |
| a11y | pass | 100 |
| perf | pass | 61 (기록만) |

1-fix: 불요 (1차 클린).

## 생존 후보

a, b, c 전원 생존 → 3렌즈 judge 패널 정상 진입.
