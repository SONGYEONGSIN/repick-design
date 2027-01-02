# auto-dash-r85 — SCORES

Freeze hash (pre-gate, first source snapshot before orchestrator fixes): `114e2e0ffe32404b601c00ac45c35f026dd6e929`

## 1st gate attempt (per-candidate, single route each)

`node scripts/gate.mjs --target web --routes /dash-evolve/r85/<v>`

| screen | route | types | static | lint | weights | sweep | focus | console | a11y | perf |
|---|---|---|---|---|---|---|---|---|---|---|
| a (Benchlight, reassignment) | pass | pass | pass | pass | 4종(기록만) | pass | pass | pass | **fail — `label-content-name-mismatch` (24 elements, desktop preset only)** | pass |
| b (Provenance) | pass | pass | pass | pass | 3종 | pass | pass | pass | pass (100) | pass |
| c (Signalhouse) | pass | pass | pass | pass | 3종 | pass | pass | pass | pass (97, `listitem` — not a promoted audit, record-only) | pass |

## Orchestrator diagnosis + fix (candidate a, 1-fix — this is the reassignment's SECOND re-failure of the same audit)

Candidate a's designer made a narrow fix to the reassignment's two named defects ("·" literal in aria-label, "⌘K" literal in aria-label), passing a quick self-check. The project's own precedent for this exact reassignment item (`reassign-queue.md` #34) explicitly warned this audit re-failed once already on a *different, broader* instance after a first narrow fix, and demanded a *direct desktop-preset Lighthouse re-verification* rather than trusting the designer's own check — which is exactly what caught this.

Direct `npx lighthouse --preset=desktop` against the live route showed the audit still failing on **every one of the 31 day cells plus the search button** (not fixed by the designer's patch at all — the "·" and "⌘K" literal additions were necessary but not sufficient). Root-caused via the raw Lighthouse node detail (axe's `label-content-name-mismatch` explanation: "Text inside the element is not included in the accessible name") through 3 iterative attempts, each re-measured directly against desktop-preset Lighthouse before moving on:

1. **Attempt 1** (designer's own, pre-existing): add literal "·"/"⌘K" substrings to a hand-written `aria-label` sentence. **Re-failed** — the mismatch was never about one missing character; the whole sentence's wording/order diverges from the literal visible text.
2. **Attempt 2** (orchestrator): mark the visible content `aria-hidden` on the theory hidden content is excluded from the comparison. **Re-failed, same 24-25 elements** — this axe rule is a Voice-Control-user concern (not purely a screen-reader one) and deliberately does **not** exempt `aria-hidden` text from the visible-text side of the comparison.
3. **Attempt 3** (orchestrator, final): replace the overriding `aria-label`/`aria-hidden` approach entirely with `aria-labelledby` referencing the **actual visible DOM nodes** (date digit, `StatusChip`, phrase/kbd spans) plus `sr-only` nodes for extra context, so the accessible name is structurally built *from* what's on screen rather than restating it in different words. **Re-failed again, in a new way** — adjacent JSX elements with no whitespace between them render with **zero actual space character** in the DOM, while `aria-labelledby`'s join algorithm always inserts a space between each referenced id's computed name — so the visible text ("115/16· On target", no space) was never a literal substring of the now-correctly-composed accessible name ("...1 15/16 · On target...", with a space). Final fix: added explicit `{" "}` text nodes between the previously-adjacent elements (DayCell's date↔StatusChip, Topbar's phrase↔kbd). **Verified clean**: 0 failed audits, a11y 100, both desktop and mobile Lighthouse presets, re-confirmed via the full per-candidate gate.

Also fixed in the same pass: 1 `@typescript-eslint/no-unused-vars` lint warning (stale `STATUS_META` import left over from attempt 1's aria-label string, no longer needed once `StatusChip` owns that text internally).

All three fixes are narrow (type-level/attribute-wiring only, no visual/behavioral/content change) and are documented as a **third superseding layer of inline code comments** in `DayCell.tsx`/`Topbar.tsx`/`ui.tsx`, each explaining why the prior attempt failed, per this project's convention of leaving a diagnostic trail for the next reassignment if this recurs a fourth time.

## 2nd gate attempt (final)

`node scripts/gate.mjs --target web --routes /dash-evolve/r85/<v>` → **all 3 candidates pass clean**, 0 violations each.

| screen | a11y | perf |
|---|---|---|
| a | 100 (both presets) | 92 |
| b | 100 | 86 |
| c | 97 (`listitem`, record-only) | 95 |

All 3 candidates survive to JUDGE.
