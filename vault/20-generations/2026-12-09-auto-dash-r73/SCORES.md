# SCORES — auto-dash-r73

Target: dash. Round: auto-dash-r73. Round-budget: N=1 per `round-budget.mjs` call (session ran this as round 1 of 2 scheduled rounds — see DECISION §0).

## Hard gate — attempt 1 (all 3 candidates)

| candidate | static | lint | weights | sweep | focus | console | a11y | perf | pass |
|---|---|---|---|---|---|---|---|---|---|
| a (Loopline, bento-grid) | 0 | **3 err** (`react-hooks/refs` x1, `set-state-in-effect` x2) | 3종 | **47 오버플로** (39 cell-overlap@390 + 8 table-overflow@1264-1366) | 0건 | 0 | **label-content-name-mismatch** (100점) | 86 | **false** |
| b (Redline, pipeline workbench) | 0 | **1 err** (`set-state-in-effect`) | 3종 | **3 오버플로** (page-overflow 436px@390 + table-overflow@1264/1280) | 0건 | 0 | **color-contrast** (96점) | 88 | **false** |
| c (Gridline, map+ranked-list) | 0 | **1 err** (`set-state-in-effect`) | 3종 | **1 오버플로** (page-overflow 47px@390) | 0건 | 0 | **button-name** (94점) | 86 | **false** |

All 3 failed attempt 1 — 1-fix dispatched to each designer with exact violations.

## Hard gate — attempt 2 (1-fix re-gate)

| candidate | lint | sweep | a11y | pass |
|---|---|---|---|---|
| a | **react-hooks/refs recurred** (page.tsx:85, same rule, restructured code still flagged by static analyzer tracing through `scrollTo`'s ref access via function identity) | 0 (fixed) | **label-content-name-mismatch recurred** (100점) | **false — ELIMINATED** |
| b | 0 (fixed) | **table-overflow recurred, wider** (5 widths 1264–1424px, 15/13/8/6/2px — colgroup rebalance to 99% did not account for cell padding/border overhead, confirmed via direct Playwright measurement: table scrollWidth 917 vs clientWidth 902 at 1264px, no single cell individually overflowing — a table-wide ~15px discrepancy) | 100 | **false — ELIMINATED** |
| c | 0 (fixed) | 0 (fixed) | 0 (fixed, 100) | **true — SURVIVES, 10/10 clean, perf 90** |

Per skill §3 ("1회 수정 기회 → 재실패 시 탈락"): a and b are eliminated after their single fix attempt still failed (a on two separate rule categories recurring; b on the same rule category recurring in worse form). Neither is added to [[reassign-queue]] this round — a's failure is multi-category (lint + a11y) and b's, while single-category, needed orchestrator-level direct measurement (not a clean single designer-diagnosable instruction) to even localize; both are documented here for future reference instead, consistent with precedent (`auto-dash-r55`'s non-queued multi-defect siblings).

Freeze hash for c pre-fix (judged state): `55a7603c8d0fbfe0ffa9099f4b1e3c4b974efa3c` is the POST-§3-1-fix hash (see below) — the judged hash (before the truncation craft fix) was computed from the same files before the one-line `RankedList.tsx` edit; judges reviewed the pre-fix frames/source, which are unaffected by that fix (see §3-1 note in DECISION).

## Judge panel — solo review (1 survivor: candidate c "Gridline")

Per skill §4 ("1개면 단독 심사로 승자/no-winner만 판정"): 3 independent blind `general-purpose` judge subagents, each given 3-4 frames + full source path, no comparison required (nothing to compare against).

| lens | verdict | key evidence |
|---|---|---|
| lens1 (brief/profile compliance) | **WINNER** | App shell complete (workspace switcher, account menu, notifications all real); 3 independently-scoped selection axes verified in source (`activeRegionId`/`hoveredRegionId`/`pinned`, disjoint writers); all 7 claimed interactions wired; zero dead controls; data internally consistent (1.5B header sum verified against `data.ts`); exactly 3 font weights, `--font-display-mono` scope exactly as assigned. |
| lens2 (commercial completeness) | **WINNER** | Consistent `CARD` token system across all panels; map is a genuine SVG topology with always-visible per-node labels; ranked list richly populated; weighted-average global-uptime stat (99.649%) independently recomputed from `data.ts` and matched exactly. One real bug found (region subtitle mid-word truncation at 1440px specifically, fine at 1920px) — weighed as a deduction, not disqualifying. |
| lens3 (differentiation) | **WINNER** | Traced all 3 axis state writes to confirm genuine independence (not two collapsed into one under different names); map+list does not behave like master-detail (both panes fully populated at all times, selection only reorders/highlights, never switches an empty→populated detail pane); no prior literal-map component found elsewhere in `dash-evolve/` via grep. One UI-copy bug flagged (map caption says "filter" but click actually reorders/moves-to-top, not a removal filter) — judged as a copy-accuracy bug, not a mechanism-collapse, so non-disqualifying. |

**Aggregate: 3:0 unanimous WINNER.** No no-winner votes.

## §3-1 post-judgment fix (rule-violation-adjacent craft fix, narrow)

Lens2 flagged mid-word truncation of region subtitles ("Ashburn, Unit…") at 1440px — this matches [[dash-brief-v3]]'s named grid-craft rule "말줄임 최소화" ("제목이 ...로 절반쯤 잘리면... 해결"), not mere taste. Fix: removed `truncate` (forced single-line ellipsis) from `RankedList.tsx`'s city/country subtitle span, replaced with `min-w-0 break-words` so it wraps to 2 lines instead of clipping mid-word. Re-gated: still 10/10 clean (static/lint/weights/sweep/focus/console/a11y 100/perf 90). Ranking not recalculated (all 3 lenses already independently said WINNER with this noted only as a minor deduction, not decisive to any lens's verdict) — per §3-1, this is in-scope as it closes a named rule gap without changing which candidate the panel judged as more complete.

Final candidate c freeze hash (post-fix): `55a7603c8d0fbfe0ffa9099f4b1e3c4b974efa3c`
