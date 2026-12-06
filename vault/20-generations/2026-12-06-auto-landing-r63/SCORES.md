# auto-landing-r63 — SCORES

Source hash (frozen before gate, `cat r63/*/*.tsx r63/*/*.ts | shasum`): `b53c7287b1d8df553bd02ebb90e2c34d32969b9f`

All three candidates passed the hard gate clean on the first attempt — no 1-fix loop was needed.

| Candidate | route | static | lint | types | weights | sweep | focus | console | a11y | perf | pass |
|---|---|---|---|---|---|---|---|---|---|---|---|
| a — "Build-Your-Bundle Invoice" (dark/cyan/grotesk) | OK | 위반 0 | 위반 0 | 에러 0 | 3종 | 오버플로 0 | 누락 0 | 결함 0 (26 msgs) | 100 | 84 | ✅ |
| b — "Eligibility Flow" (light/orange/mono) | OK | 위반 0 | 위반 0 | 에러 0 | 3종 | 오버플로 0 | 누락 0 | 결함 0 (26 msgs) | 100 | 86 | ✅ |
| c — "30-Day Price Heatmap" (dark/lime/none) | OK | 위반 0 | 위반 0 | 에러 0 | 3종 | 오버플로 0 | 누락 0 | 결함 0 (49 msgs) | 100 | 89 | ✅ |

## Candidate concepts (one line each)
- **a**: Five independent quantity steppers + a camera-body chip-select drive a live itemized receipt (line items, running subtotal) and a "bundle vs buying separately" savings bar, all inside the hero; `computeInvoice()` is the single source every number (including the closing CTA) reads from.
- **b**: Two independent multi-select tag groups (acceptable-condition tolerance / required turnaround) filter a fixed 96-listing synthetic catalog through a live 3-node Sankey-style flow diagram (Full catalog → Condition fit → Eligible for you), all inside the hero.
- **c**: Three independent toggle switches (verified-seller-only / original-packaging-only / no-visible-wear) AND-filter a fixed 30-day price/condition record for one listing, recoloring a 30-cell calendar heatmap live and recomputing a rolling pass-rate %, all inside the hero.

All three are genuinely distinct input-mechanism x output-medium combinations, none overlapping the dedup list (production v6-v26 + landing-evolve r24-r62 winners) given to the designers.

Full candidate notes with brief-gap reporting: `candidates/a.md`, `candidates/b.md`, `candidates/c.md`.
