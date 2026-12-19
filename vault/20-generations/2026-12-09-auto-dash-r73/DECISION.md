# DECISION — auto-dash-r73

## §0 — deviations / round-budget disclosure (disclose first, per SKILL §0-0 / §0-0-1)

- This execution is a scheduled unattended session whose stored prompt asked for **2 consecutive rounds** (`/dash-evolve 2` equivalent). `node scripts/round-budget.mjs "2"` → **`1`**; `node scripts/round-budget.mjs --explain "2"` → `미채움 0종 — N≥2 의 근거(커버리지)가 없다` (`app/src/lib/works.ts`'s `PAGE_TYPES` — all 18 types have ≥1 catalog entry, so the coverage-queue mechanism that would justify N≥2 for a single `/dash-evolve` call doesn't apply). Per skill §0-0-1 this single call runs exactly **1 round**.
- This scheduled session's own prompt separately asks for "2 consecutive rounds" at the session level, and the skill's "연속 라운드" section documents the established precedent (observed in this ledger across multiple prior sessions, e.g. `auto-dash-r72`+`auto-native-r67`, `auto-native-r68`+`auto-landing-r64`) that a scheduled session satisfies that outer request by running the full §0–§7 sequence **twice, sequentially**, each call independently re-running `round-budget.mjs` (which will again return N=1 per call, since the coverage queue stays empty across a single day) — rather than treating "N=1 per call" as capping the whole session to one round. This round (`auto-dash-r73`) is **round 1 of this session's 2 requested rounds**; round 2 is a separate, later `/dash-evolve`-equivalent pass that re-reads this round's appended delta/questions-queue and re-runs §0 target selection fresh (excluding `dash`, since it was just generated this execution).
- **Agent-tool availability**: confirmed available and used for real — 3 independent `general-purpose` designer subagents dispatched in parallel for GENERATE, and 3 independent `general-purpose` judge subagents dispatched in parallel for the solo-review JUDGE panel. No agent shared context with any other; no `self_judged` flag applies.
- **Native weekly cadence**: today is UTC Tuesday 2026-12-09 (not Monday), so the fixed native cadence did not force this round's target.
- **Target selection**: ran the §0 PAGE_TYPES-unfilled-type script verbatim — 0 unfilled types — fell through to the uniform random draw over `{dash, landing, native}`, which returned `dash`.
- **reassign-queue**: read `vault/00-principles/reassign-queue.md` §"대기 중" — empty (0 items waiting) for every target. All 3 candidates this round were free exploration, no reassignment.
- **Environment-specific recovery** (not a skill change): dev server came up clean on the first `npm run dev` in `app/` — no `.next` cache corruption encountered, so the documented `rm -rf app/.next` recovery step was not needed this round. Playwright chromium required an explicit `executablePath`/`PW_CHROMIUM_PATH=/opt/pw-browsers/chromium` + `PW_NO_SANDBOX=1` env override (the installed `playwright` package's bundled-revision lookup path didn't match the environment's pre-installed browser revision) — this is environment plumbing, not a skill or brief change, and all gate/capture-shots/dash-sweep invocations this round used that override.
- **Minor self-disclosed deviations from designer subagents** (neither escalated, both harmless, single-instance, honestly self-reported — same disposition as prior precedent, e.g. `auto-landing-r65`'s single stray Bash use): candidate a's designer made one stray `mkdir` Bash call early on before catching the Read/Grep/Glob/Write/Edit-only restriction (no other Bash use, no destructive action, had no effect beyond creating a directory Write would have created anyway).

## §1 RETRIEVE

Read in full: `vault/00-principles/dash-brief-v3.md`, `vault/00-principles/page-brief-core.md`, `vault/00-principles/page-brief-repo.md`, `vault/00-principles/reassign-queue.md` ("대기 중" — empty), `vault/00-principles/curation-criteria.md`, all 4 `vault/20-catalog/*.catalog.md` files, the 15 most recent non-superseded `dash-deltas-provisional.jsonl` entries (r56–r72), and the last 5 `auto-dash-r*` ledger entries (r68–r72) for macro-bucket/variety history. `scripts/catalog-variety.mjs` run for the diversity ban-list (last-5-dash-winners: theme dark×4/light×1, face mono×3, all 5 accents distinct → candidates steered toward light theme + non-mono faces + under-used accents this round).

## §2 GENERATE

3 parallel blind `general-purpose` designer subagents, each given the fully assembled brief text (not paths — excerpted hard rules, completeness bar, 15-lesson digest, and per-candidate assignment) plus a distinct macro-bucket + diversity (theme/accent/face) assignment, explicitly avoiding the last-5-round buckets (master-detail, 3-pane-market/terminal, feed-centric, calendar/board, hero+funnel+cohort-table):

- **a** — "Loopline" (returns/reverse-logistics ops for DTC e-commerce), **stat-tile/bento-grid** dominant, light/custom-hex-`#2541B2`/wide.
- **b** — "Redline" (contract-lifecycle/legal-review pipeline), **single-column rail-less pipeline workbench**, dark/lime/grotesk.
- **c** — "Gridline" (multi-region edge-network/CDN monitoring), **two-column map+ranked-list**, light/lime/mono.

Each wrote a `candidates/<v>.md` concept + "브리프에 없던 것" (brief-gap) writeup. No designer opened another candidate's files or any existing `/dash` catalog work.

## §3 HARD GATE

See `SCORES.md` for the full attempt-1/attempt-2 tables. Summary: all 3 candidates failed attempt 1. Each was sent its exact violation list via one 1-fix pass (not a fresh redispatch — the same subagent resumed with full context of what it built). Re-gate:

- **a eliminated** — the `react-hooks/refs` lint violation recurred (the designer's restructuring to pass string keys instead of refs still gets flagged, because the static analyzer traces ref access through `scrollTo`'s own function identity into the `useMemo`-constructed closures that call it — a genuinely tricky static-analysis behavior, not a careless fix), and `label-content-name-mismatch` also recurred (the specific mismatched element wasn't the one the fix targeted). Two separate rule categories still failing after the single fix = eliminated per §3, no second attempt.
- **b eliminated** — `table-overflow` recurred, in a *worse* form (5 widths failing instead of 2, same peak magnitude). The designer's colgroup percentage rebalance (to 99%) didn't resolve it. Orchestrator traced this directly with Playwright at 1264px: the table's `scrollWidth` (917px) exceeds its `clientWidth` (902px) by exactly the reported 15px, but no single `<td>`/`<th>` individually has `scrollWidth > clientWidth` — this is a table-wide discrepancy, most likely `table-layout:fixed` + percentage `<colgroup>` not fully absorbing the `px-4` per-cell padding into the declared percentage math (8 columns × 32px padding is a lot of unaccounted-for width at a 99%-but-not-safety-margined budget). Documented here rather than queued to [[reassign-queue]] — see SCORES.md's note on why (orchestrator-level measurement was needed to even localize it, not a cleanly single designer-diagnosable instruction, and the magnitude/width-range actually grew after the "fix," which is a bad sign for handing it back a second time without a clearer root-cause fix than "redistribute percentages").
- **c survives** — all 3 original violations (lint `set-state-in-effect`, sweep `page-overflow` 47px@390, a11y `button-name`) fixed cleanly on the first attempt; re-gate 10/10, a11y 100, perf 86.

Freeze hash (c, pre-§3-1-fix, judged state): computed from `app/src/app/dash-evolve/r73/c/*.{tsx,ts}` immediately before dispatching judges.

## §4 JUDGE — solo review (1 survivor)

Per skill §4, with exactly 1 survivor this is a solo pass/no-winner judgment, not a 3-way ranking. 3 independent blind `general-purpose` judges (lens1=brief/profile compliance, lens2=commercial completeness, lens3=structural differentiation), each given 3-4 frames (`c-1440`/`c-1920`/`c-1280`/`c-390` + one scrolled frame each) + full source path, no shared context with each other or with the designer.

**Unanimous 3:0 WINNER.** See SCORES.md for full per-lens evidence. Two real-but-non-disqualifying findings surfaced:
1. (lens2) Region subtitle mid-word truncation at 1440px specifically (fine at 1920px) — addressed below via §3-1.
2. (lens3) The map's own hover caption text says "click a node to filter the ranked list," but the click mechanism actually reorders (moves-to-top + highlight), not removes non-matching rows — real filtering is the separate status-filter buttons. This is a UI-copy accuracy bug, not a mechanism-collapse (the 3 independent state axes are still genuinely disjoint, traced in source). **Not fixed this round** — per §3-1 this is a copy/taste polish issue, not a named hard rule, so it is out of scope for the narrow post-judgment-fix allowance (unlike the truncation, which matches dash-brief-v3's own named "말줄임 최소화" rule). Left as a known issue for anyone revisiting this candidate.

## §3-1 post-judgment fix (applied)

See SCORES.md "§3-1 post-judgment fix" section. One edit: `RankedList.tsx`'s city/country subtitle span, `truncate` → `min-w-0 break-words` (wraps to 2 lines instead of mid-word-clipping at 1440px). Re-gated clean (10/10, a11y 100, perf 90). Ranking not recalculated — all 3 lenses already independently verdicted WINNER, and this fix only closes the gap lens2 explicitly flagged as a deduction (not decisive).

## §5 LEARN — delta appended

```
{"round":"auto-dash-r73","variant":"b","delta":"table-layout:fixed + percentage <colgroup> widths that sum to slightly under 100% (e.g. 99%) can still overflow a narrow desktop container by a small table-wide margin (not attributable to any single cell) when the per-cell horizontal padding (e.g. px-4 = 32px/cell) isn't subtracted from the percentage budget before allocation -- direct Playwright measurement at the failing width showed table.scrollWidth exceeding table.clientWidth by exactly the gate-reported overflow, while every individual <td>/<th>'s own scrollWidth matched its clientWidth (no single column was the culprit). This is mechanically distinct from this catalog's existing colgroup-percentage lessons (worst-case-row sizing, meridiem-elision width budgeting) because those are about mis-measuring CONTENT width; this is about the colgroup percentage math never accounting for padding/border overhead at all, so even a content-correct percentage split can still leave the table wider than its container at narrow desktop breakpoints. A second designer attempt at the same candidate (auto-dash-r73/b) tried redistributing percentages without addressing this and the overflow range got WORSE (2 widths failing -> 5 widths failing), suggesting percentage redistribution alone is not a reliable fix for this failure class -- the fix likely needs to either reduce per-cell padding on the affected breakpoints or budget colgroup percentages against (container_width - total_padding_px) rather than container_width directly.","evidence":"Direct orchestrator Playwright measurement at 1264px: table.clientWidth=902, table.scrollWidth=917 (gate-reported overflow: 15px, exact match); all individual td/th measured scrollWidth==clientWidth (no single-cell culprit). Gate re-run after designer's percentage rebalance (24/12/14/12/9/8/12/8=99%, down from the original 26/14/15/13/11/10/11/10=110%) still failed, and across MORE widths (1264/1280/1350/1366/1424px, 5 widths) than the original failure (1264/1280px, 2 widths).","judge_votes":{"lens1":"n/a","lens2":"n/a","lens3":"n/a"},"confidence":"high","level":"L1","status":"provisional"}
```

(This delta is about a gate-mechanical finding, not a judge-panel finding — `judge_votes` is `n/a` for all 3 lenses since candidate b never reached the judge panel; the observation is orchestrator-level, mechanically verified via direct measurement, consistent with this catalog's "계측을 만들 때는 계측 자신을 반증해야 한다" discipline of measuring rather than guessing.)

## §6 지식 정제 게이트

- Loaded full `dash-deltas-provisional.jsonl` cluster context (15 most recent, read in §1). No conflicting delta pairs found against the new r73/b entry above — it is additive to, not in tension with, the existing colgroup-percentage lessons (r67/a's worst-case-row-width lesson, the original "min-w belongs on `<table>` not `<td>`" L2 rule). No reproduction claim is made in the new delta's text (it doesn't say "extends r<N>" or "same defect as"), so no L1→L2 promotion check is triggered this round — single-instance observation, provisional.
- No new `questions-queue.md` entry — this round surfaced no unresolved conflict between delta and meta-criteria, and no cross-target contradiction.
- Canon (`dash-brief-v3.md`, `design-principles.md`, `page-brief-core.md`, `page-brief-repo.md`, all `brief-*.md` profiles, `/dash` gallery, `/v1-v5`, `native/GENERATION.md`+`tokens.ts`) **fully unchanged**. `dash-deltas-provisional.jsonl` append-only (1 new entry). `reassign-queue.md` unchanged (no new entries — see §3 note on why a/b weren't queued). `main` branch untouched — `evolve/dash` only.

## §7 record

- `auto-ledger.jsonl`: 1 new entry (`auto-dash-r73`, winner `c`, `variety:{theme:"light",accent:"lime",face:"mono"}`).
- `vault/index.md`: this run added under "세대 기록".
- Candidate a ("Loopline") and b ("Redline") source left in place under `app/src/app/dash-evolve/r73/{a,b}/` (not deleted — eliminated candidates' code stays for potential future reassignment per this catalog's convention, even though neither was queued this round).
- This completes **round 1 of this scheduled session's 2 requested rounds**. Round 2 (target TBD via fresh §0 unfilled-queue check, excluding `dash` since generated this execution) follows as a separate round in this same session, reading this round's appended delta.
