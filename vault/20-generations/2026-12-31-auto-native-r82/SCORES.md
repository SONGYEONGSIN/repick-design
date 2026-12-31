# SCORES — auto-native-r82

Target: native. Round budget: N=1 (round-budget.mjs — unfilled PAGE_TYPES queue empty).

Environment: `native/node_modules` was missing at the start of this round (not covered by the scheduled task's own bootstrap steps, which named only root + `app/`) — `cd native && npm install` (503 packages) resolved it before gating.

## Candidate a — "Claim Timeline" (read-only record, no band / always-available action bar)
1st gate: `node scripts/gate.mjs --target native --screens evolve-r82-a evolve-r82-b evolve-r82-c` → **all 12 cells pass on the first attempt** (tsc/export/render/iframe × 3 candidates). No 1-fix needed for any candidate.

## Candidate b — "Connected Apps & Access" (row-level destructive-confirm generalization, no fixed band)
Same gate run — clean.

## Candidate c — "Bulk Archive Listings" (selection-count-derived contextual bar)
Same gate run — clean.

## Process note
During generation, the designer prompt for candidate c was sent with its closing sections (UX guidelines, repo conventions, final instruction) accidentally omitted on the first message due to an orchestrator drafting error — caught immediately and corrected via a `SendMessage` follow-up to the same agent (not a redispatch, so no context/work was lost) before it had produced any files. All three candidates' deliverables (screen + `data.ts` + `candidates/*.md`) were complete and reviewed as such.

Designer self-reported tool-use deviations (both self-caught, both before any violation occurred, both transparently reported in their hand-back):
- Candidate a's designer ran a few early Bash commands (directory listing, a brace-balance check, checking for a local `tsc`) before noticing its role was restricted to Read/Grep/Glob/Write/Edit, then stopped and continued correctly. No repo state was modified by those calls.
- Candidate b's designer used one `Bash mkdir -p` call to pre-create its two target directories before switching to the Read/Glob/Write/Edit-only workflow for the rest of the task.

Neither deviation produced any gate-relevant effect (confirmed: all files these designers created live only inside their assigned folders, and the hard gate above is clean).

## Registration
`native/src/screens.ts` (imports + `COMPONENTS` map) and `native/screens.json` (`check` strings) updated by the orchestrator for `evolve-r82-a/b/c` — this integration step is outside any single candidate's isolated folder, so it is done centrally rather than by a designer, consistent with the skill's registration step.
