# DECISION — auto-dash-r84

## §0 Round-budget note
Round 2/2 of this scheduled session's 2 requested consecutive rounds (round 1 = `auto-landing-r79`, landing, winner c, already committed/pushed `4ab58093`). `node scripts/round-budget.mjs --explain "2"` → **N=1 again** (0 unfilled `PAGE_TYPES`, re-checked fresh at this round's §0 — the queue did not change between round 1 and round 2 since no `/dash-falsify apply` ran between them). Target draw (unfilled queue empty → uniform random over `{dash, landing, native}`, **landing excluded** since this execution already generated it in round 1): **dash**. Round number (dash's independent sequence): **r84**. Not Monday UTC, so native weekly-cadence does not force a target.

Re-read `landing-deltas-provisional.jsonl`'s newly-appended entries and `auto-ledger.jsonl`'s round-1 entry before this round's own §1 RETRIEVE, per the skill's consecutive-round requirement — no cross-target conflict found (round 1's landing deltas don't bear on dash).

Agent-tool availability re-checked (§0-0, per-round requirement) — available. No `self_judged` needed.

## §1 RETRIEVE — summary
Read in full: `dash-brief-v3.md`, `charts.catalog.md`, `colors.catalog.md` (plus the already-loaded `page-brief-core.md`/`page-brief-repo.md`/`curation-criteria.md`/`ux-guidelines.catalog.md`/`motion.catalog.md` from round 1, target-neutral). `dash-deltas-provisional.jsonl` (127 entries, 0 refuted; last 8 reviewed in full depth — macro-shell convergence, brand-name collision, chrome-component convergence, display-face-on-small-text, color-only status dots, selection-fan-out 3-tier pattern). `reassign-queue.md` "대기 중": **0 dash items pending** (confirmed — #33 was the last dash item, archived at round r83's apply). Last-5 `dash` ledger entries (r79–r83) reviewed for macro-bucket/brand dedup.

**Diversity check**: `banList()` over last-3 dash winners (r81 light/emerald/wide, r82 light/sky/none, r83 dark/cyan/mono) → `theme: [light]` banned (2 consecutive) → **dark forced for all 3 candidates**. No accent/face hard bans from the script; per the "직전 2라운드 승자 활자 제외" rule, `mono` (r83) excluded from this round's assignment.

**Variety assignment**: theme=dark (all 3, forced) · accent a=orange b=rose c=indigo (mutually distinct, avoiding the last-3-rounds' emerald/sky/cyan) · face a=`--font-display-wide` b=`--font-display-grotesk` c=none (mutually distinct, `mono` excluded).

**Macro-bucket/domain assignment** (surveyed r80–r83's candidate concepts in full, documented here, not duplicated elsewhere): avoided the ten buckets used across r80–r83 (3-pane market ×2, map-centric hex-grid ×2, box-plot statistical grid, 6-lane kanban, bento-mosaic, 8-module-card-grid+drawer, Gantt/calendar-scheduling, 12-col wizard triad) and assigned three genuinely distinct, unused buckets: **a** = FEED-CENTRIC (support/dispute-triage console) · **b** = CALENDAR-GRID (capacity-planning month view, explicitly distinguished from the just-used Gantt/timeline-scheduling bucket) · **c** = MASTER-DETAIL (vendor/contract console — a long-standing catalog archetype absent from the last several rounds). Each also given the explicit macro-SHELL avoidance instruction (sidebar→topbar→KPI-band→split→table, per the r76 delta lineage) and the established selection-fan-out 3-tier architecture as the required pattern for interaction #4.

## §2 GENERATE
3 independent blind `general-purpose` subagents (no custom "designer" agent exists in this environment; substituted consistent with round 1 and this catalog's own prior-session precedent). Each received the full assembled brief verbatim, its domain/macro-bucket/visual assignment, the open-deltas-as-directives list (macro-shell convergence, brand-collision self-check instruction, chrome-component convergence awareness, display-face-on-small-text trap, color-only-status-dot trap, SVG-focus-gate blind spot, selection-fan-out 3-tier pattern), repo conventions, and a brand-name dedup list (21 promoted catalog names + 15 recent round names) with a live self-check instruction (`grep -n 'brand:' app/src/lib/works.ts`, since these agents do have Bash for read-only lookups).

Source frozen before gating:
- a: `af090c205fdfdb18f8f42bc313aa1558a357654e`
- b: `9f387daacd40f7ff06278d7ce77488f004b736ff`
- c: `8073acb4c8d69bdd8a2b3ab1f2f1adc1cf3d83dc`

Concepts: a = "Backstop" (dispute-triage feed console, orange/dark/wide) · b = "Benchlight" (capacity-planning calendar, rose/dark/grotesk) · c = "Baleworks" (vendor-contract master-detail, indigo/dark/none). Full gap reports in `candidates/{a,b,c}.md`.

## §3 HARD GATE
Full detail and 1-fix history in `SCORES.md`. Summary:
- **a**: 1st attempt failed (`sweep` page-overflow 53px@390 from a Topbar search button missing `flex-1 min-w-0` + `cell-overlap` 2px@1264 in a QueueRail table header + `a11y` `target-size` from a Sparkline's 14 tiny 14px-wide per-point hit buttons). Orchestrator-diagnosed and fixed directly (measured the real render via Playwright rather than guessing); re-gate **clean** (a11y 100, 0 violations).
- **b**: 1st attempt failed (`lint` ref-during-render + `sweep` table-overflow + `a11y` `label-content-name-mismatch` on the account-menu button). Fixed all three precisely; re-gate **re-failed the same named audit** on a different, pervasive instance (a "·" bullet in `StatusChip`, visible only at desktop widths, missing from `DayCell`'s `aria-label` across ~31 day cells, plus a second instance on the Topbar search button's missing "⌘K"). Per §3 ("재실패 시 탈락") and this catalog's own established precedent, **ELIMINATED** — did not enter judging. Both newly-diagnosed root causes queued to `reassign-queue.md` as item #34 with exact fixes specified for a future round.
- **c**: 1st attempt failed (`a11y` `label-content-name-mismatch`, same defect class as b's but a different, independently-occurring instance — the account-menu button, visible "HC" vs a paraphrased `aria-label`). Fixed with the literal-substring pattern; re-gate **clean** (a11y 98, remaining `landmark-one-main` is not in the promoted hard-fail list — recorded only).

2 survivors (a, c) proceeded to judging.

## §4 JUDGE PANEL
3 blind `general-purpose` judges, 4 frames/candidate (`<v>-1440.png`, `-1440-s35.png`, `-1440-s100.png`, `-390.png`) + full source, concept names/order withheld, candidate b excluded (already eliminated).

| lens | 1st | 2nd |
|---|---|---|
| lens1 (brief/DNA compliance) | **a** | c |
| lens2 (commercial completeness) | **a** | c |
| lens3 (archetype differentiation) | **a** | c |

**Clean 3-0 unanimous decision — no tie-break needed. Winner: a ("Backstop").**

### Lens reasoning highlights
- **lens1**: Both candidates correctly implement the required independently-scoped selection-fan-out architecture (not the penalized shared-id-everywhere anti-pattern) — a tie on that axis. Tie-break by data discipline: a has one narrow, low-impact violation (a 4th font weight, `font-bold` on a single decorative sidebar-logo letter — the display face itself was used correctly, confined to the single h1). **c has a pervasive, systemic violation**: zero `tabular-nums` usage anywhere in its entire tree despite extensive numeric surfaces (hero quality score, KPI tiles, every sortable numeric table column) — a much broader hit against an explicitly-named brief rule.
- **lens2** (after an initial self-correction mid-review): a's dominant interaction (queue rail + severity filters + sortable breakdown + live case feed + inspector with buyer/seller/order/SLA/summary/sparkline/action buttons) is judged a more convincing, tightly-reconciled fit for its stated job (dispute triage) than c's vendor console. **c has a real, screenshotted rendering defect**: at 1280px, the Contract Terms column visibly truncates values ("$4...", "May 18, 2...", "600 u...") — a reproducible responsive-layout bug lens2 explicitly distinguishes from a matter of taste.
- **lens3**: a's feed is confirmed, via both screenshots (scrolling card feed dominant across all 3 vertical scroll frames) and source (`order-1` on mobile), to be genuinely feed-centric — not a 3-pane-market in disguise (the only chart on the page is a minor, secondary sparkline inside one Inspector tab). **c, despite being assigned the MASTER-DETAIL bucket, reduces almost exactly to the catalog's previously-flagged recurring macro-shell** (sidebar→topbar→full-width 4-tile KPI band→[dominant quality-chart + side contract-terms pane]→trailing full-width sortable shipments table) — the master-detail framing turned out to be an outer label wrapped around the same inner shell, not a structural escape from it.

## §3-1 Post-judgment fix (narrow, applied)
Lens1 flagged a's isolated 4th-font-weight violation (`font-bold` on the sidebar logo letter "B", `Sidebar.tsx:37`) in the **winning** candidate. This is a named, enumerable brief rule ("정확히 3종"), the fix is purely mechanical (one class: `font-bold` → `font-semibold`, matching an already-used weight on a single decorative, non-content element), and it does not touch any copy, data, layout, or interaction that the judges actually ranked. Applied; re-gated — `weights` now reads 3종, all 10 gates clean, 0 violations, a11y 100, perf 95. No ranking-relevant change; per §3-1, ranking is not recomputed.

c's two flagged issues (zero `tabular-nums`, 1280px value truncation) belong to the **non-winning** candidate and are left as-is — not applicable to §3-1 (that provision concerns the promoted candidate only). Both are genuine, useful findings; neither was reproduced a 2nd time this round so neither is promoted to a delta on its own, but the 1280px truncation is consistent with this catalog's broader "single-width verification is insufficient" lineage and is noted here for visibility.

## §5 LEARN
1 delta appended (variant c, the non-winning candidate's finding — delta attribution follows whichever candidate's structure the finding concerns, not strictly the round's winner): a second, independent confirmation that a candidate's ASSIGNED MACRO-BUCKET LABEL does not guarantee escape from the previously-flagged recurring macro-shell (sidebar→topbar→KPI-band→[chart+side-panel]split→trailing table) — `auto-dash-r76` found this under divergent domain/chart-type assignment; this round finds it under divergent BUCKET-NAME assignment (c was explicitly assigned and labeled "master-detail," and explicitly instructed to avoid the flagged shell, yet instantiated it almost exactly). Promoted L1→L2 (`supersedes: auto-dash-r76`) per the class-not-mechanism reproduction rule.

## §6 지식 정제 게이트
- Clustered against the existing 127-entry dash lineage: no conflicting pairs found.
- **L1→L2 promotion**: the macro-shell-despite-bucket-label finding above, detailed in §5.
- **Questions-queue**: no new entry — the 3-0 unanimous verdict required no tie-break adjudication, and both non-winner findings (tabular-nums gap, 1280px truncation) are single-occurrence observations already correctly scoped as DECISION-only notes rather than delta/question material per the 2-round reproduction threshold.

## Canon integrity check
`git diff` against the pre-round base confirms `dash-brief-v3.md`, `design-principles.md`, `page-brief-core.md`, `page-brief-repo.md`, `/dash` gallery, and `/v1`–`/v26` are **unchanged**. `reassign-queue.md`: edited to add item #34 (candidate b's eliminated form, precisely diagnosed) — this is the queue's intended write path (gate-mechanical eliminations), not a canon edit. `dash-deltas-provisional.jsonl`: append-only, 2 new lines. No commit to `main` — `evolve/dash` only. Dev server (3100), bootstrapped at session start, left running at session end per standing convention.

**This completes both of this scheduled session's 2 requested consecutive rounds.**
