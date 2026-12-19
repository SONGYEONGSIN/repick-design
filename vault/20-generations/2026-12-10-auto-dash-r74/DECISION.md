# DECISION — auto-dash-r74

## 0. Round-budget disposition

This scheduled session requested 2 consecutive `/dash-evolve` rounds. `node scripts/round-budget.mjs --explain "2"` returned **N=1** (0 unfilled `PAGE_TYPES`), so this invocation runs exactly 1 round. Per the established sequential-rounds precedent (`auto-dash-r72`+`r73`, `auto-native-r68`+`auto-landing-r64`, `auto-dash-r55`/`r50` same-session pattern), this session runs the full §0–§7 skill twice sequentially regardless — **this is round 1 of 2**.

## 1. Target selection

UTC Thursday → native-cadence rule not triggered. Unfilled `PAGE_TYPES` queue: 0 types (all 18 filled). Fallback random draw over `{dash, landing, native}` → **dash**. `reassign-queue.md` had no pending dash item at RETRIEVE time (confirmed empty).

## 2. Diversity axes

`scripts/catalog-variety.mjs` banList over the last-3-dash-winners window (r71 dark/rose/mono, r72 dark/amber/grotesk, r73 light/lime/mono) → `theme: []`, `accent: []`, `face: ['mono']` (mono used in 2 of the last 3). Assigned:
- a: dark / orange / `--font-display-wide`
- b: light / green / `--font-display-grotesk`
- c: light / indigo / no display face (Pretendard only)

None use the banned `mono` face.

## 3. Macro-bucket avoidance

Last 5 dash rounds (r69–r73) used: feed-centric, master-detail (×2), 3-pane-market/terminal (×2), funnel-hero (×2), calendar/kanban-board-centric, 8-tile bento-grid, literal map+ranked-list, single-column pipeline-workbench. All assigned away this round:
- a = **Gantt/timeline-centric** — "Flightline", an ad-agency media-flighting ops console. A generative CSS-grid timeline (6 channels × weeks, toggleable to months) as the dominant surface + a co-equal sortable flights table below.
- b = **dense data-grid-centric** — "Portline", a freight-brokerage dispatch load board. A 12-column dense grid IS the dominant surface (not a secondary strip under a chart).
- c = **split/dual-comparison-centric** — "Delta", an A/B experiment readout console. Two equal-weight, fully independent analytical panes (Control vs. Treatment), no shared rail, no single dominant visualization.

## 4. Generation

`Agent` tool confirmed available before dispatch (§0-0 gate). 3 independent, blind `general-purpose` subagents dispatched directly by this top-level session — none read sibling candidates' folders or the existing `/dash` gallery; each only knew its own one-line macro-bucket assignment and the assembled brief excerpt. Not self-judged.

**Environment note (not a skill deviation, infra-local)**: this session's `playwright-core@1.61.1` (root `package.json`) expects Chromium's `chrome-headless-shell` at revision 1228; this container only had revision 1243 pre-staged (the proxy blocks `cdn.playwright.dev` downloads for `npx playwright install`). Resolved with a local symlink `/opt/pw-browsers/chromium_headless_shell-1228 → …-1243/chrome-headless-shell-linux64` — no repo file was touched, and the gate scripts ran unmodified afterward.

Designers completed asynchronously; this session waited for each explicit completion hand-back (not file-existence) before treating any candidate as ready, per §2's "designer completion is not file existence" warning. All 3 confirmed complete; a brief ~15–20s settle-and-recheck window was used before freezing (candidate b in particular continued light edits for a few minutes after its own completion signal in a prior interaction, which the hard rule — never trust a completion claim without a stability recheck — caught).

Freeze hash (pre-1-fix): `cat app/src/app/dash-evolve/r74/*/*.tsx .../*.ts … | shasum` = `74d7e2befb508625c5b776fe679d8769157501c4`.

## 5. Hard gate — attempt 1 (all 3 failed)

| candidate | failures |
|---|---|
| a | lint ×2 (`react/no-unescaped-entities`, `react-hooks/refs`); a11y 93 (`button-name`, `label-content-name-mismatch` ×11) |
| b | lint ×2 (`react-hooks/set-state-in-effect`, unused eslint-disable); sweep table-overflow ×4 (1264/1280/1350/1366px); focus-invisible ×60 (checkbox + expand buttons); a11y `label-content-name-mismatch` ×1 |
| c | a11y 94 (`button-name`, `label-content-name-mismatch`) |

`gate.mjs`'s `violations` array does not carry axe node-level selector/snippet detail for a11y audits, so this session ran Lighthouse directly against the dev server for each route to extract the exact failing DOM node/selector before writing the 1-fix instructions (precise CSS path, class string, and axe `explanation` text for every flagged element).

## 6. 1-fix pass (all 3, via `SendMessage` resuming the same designer subagent — not a fresh dispatch)

- **a**: fixed the unescaped apostrophe. For `react-hooks/refs`, removed the `useMemo` wrapper around `navItems` (misdiagnosed the trigger as memoization-related). Rewrote the 11 timeline-bar `aria-label`s to stop paraphrasing (previously drifted out of sync with the rendered badge text) and instead derive the accessible name purely from the button's own rendered content via a new `sr-only` span. Rewrote the account-menu `aria-label` to include the visible initials as a literal substring.
- **b**: moved `setIsFiltering(true)` out of the effect body into the event handler that changes `checkedStatuses` (correct fix for `set-state-in-effect`, avoiding the catalog's known refs-rule trip-up from the ref-based workaround). Removed the stale eslint-disable. Rebalanced `colgroup` `WEIGHTS` and reduced `BASIS_PX` 992→976 with a 16px `SLACK_PX` reserved once (not per-column) for `sweep`'s table-overflow. Added `focus-visible:outline` to the shared `FOCUS_RING` constant (used by every file in the folder) alongside the existing width/offset/color utilities, reasoning that `outline-2` alone wasn't resolving `outline-style` against `outline-none`. Changed the account-menu `aria-label` from `"Account menu"` to `"MK account menu"` (visible initials now a substring).
- **c**: added `aria-label="New experiment"` to the previously-nameless primary action button (icon-only below `sm`). Wrapped the account-menu avatar's visible `"MR"` text in `<span aria-hidden="true">MR</span>`, intending to remove it as a conflicting accessible-name source.

## 7. Hard gate — attempt 2 / re-gate (all 3 failed again)

- **a**: `react-hooks/refs` re-failed, same rule, shifted by exactly 1 line (123→124) — consistent with one comment line added, not a structural change. **Orchestrator diagnosis**: the actual trigger is not `useMemo` at all — it's that `page.tsx` calls `buildNavItems({ onOverview: () => scrollTo(...), ... })` *during render*, passing closures that read `ref.current` (inside `scrollTo`) as *arguments* into a separately-defined function. The static analyzer flags this indirection regardless of whether the receiving function invokes the callbacks synchronously — it only stores them in a returned array here, but the rule can't prove that. Removing `useMemo` left the identical call shape, hence the identical failure. a11y passed clean (93→100), perf improved (77→84).
- **b**: sweep table-overflow essentially unchanged (3 of 4 widths byte-identical, 1350px improved by only 1px) — the colgroup padding-budget correction was directionally right but still short, likely missing border-width and/or a scrollbar-gutter term at exactly these narrower widths. focus-invisible **regressed in scope**: still 60 total violations, but the *set* of flagged elements widened from the original ~40 (checkbox + expand buttons only) to effectively every interactive element on the page (sidebar nav items, search, new-load, notifications, account menu, status/columns toggles, density toggle, select-all, sortable column headers — all of which share the edited `FOCUS_RING` constant). **Orchestrator diagnosis** (direct Playwright measurement): on a representative button, `getComputedStyle(el).outlineStyle` reads `'none'` both before and after `.focus()`, even though `element.matches(':focus-visible')` returns `true` after focus and `outlineWidth`/`outlineColor` *do* change value between the two states — meaning the `:focus-visible` variant rules are being parsed and partially applied, but whatever sets `outline-style` specifically is not taking effect. This is a third distinct dead focus-indicator idiom for this catalog (after `ring`+`ring-offset` transparency and bare `outline-none`+`focus-visible:outline` self-cancellation, both already documented in `page-brief-core` §2) — root CSS mechanism not fully isolated this round. a11y and lint both passed clean.
- **c**: `button-name` resolved (score 1). `label-content-name-mismatch` re-failed on the identical element (`aria-label="Account menu"`, same button). **Orchestrator diagnosis**: `aria-hidden` on visible text does not satisfy this axe audit — it checks the button's *actual rendered visible text* against its accessible name, independent of what's exposed to the accessibility tree (the rule exists for users who navigate by visible label, e.g. voice control, not for screen-reader users specifically). Confirmed by direct contrast within the same round: candidates a and b both independently fixed the *structurally identical* button pattern (icon/initials-only avatar) correctly, by making the `aria-label` literally *contain* the visible text (`"MK account menu"`, `"{initials}, account menu for {name}"`), and both passed clean on re-gate.

Post-1-fix freeze hash: `fa0eaf0a645a81531c692133a116e3306b73af18`.

## 8. Outcome — zero survivors, no judge panel

All 3 candidates failed their one allowed 1-fix attempt → all 3 eliminated per §3's re-failure rule. With 0 survivors, §4 (JUDGE) does not apply at all (it requires ≥1 survivor for even a solo review) — this matches the exact precedent set by `auto-dash-r50` and `auto-dash-r55`, both zero-survivor, no-judge-panel rounds. **No winner is forced.** Screenshots were still captured for all 3 candidates (16/16/4 frames respectively — b and c had no scroll-triggered content beyond the viewport, so only the 4 base widths were captured; 0 blanks, 0 errors) purely for the forensic/reassignment record, matching the `auto-dash-r55` precedent of capturing shots even in a no-judge round.

## 9. Reassign-queue disposition

- **c ("Delta") → queued** (`reassign-queue.md` #29): single audit, single element, mechanism fully pinned down with a within-round contrastive proof (a/b demonstrate the correct fix on the same pattern). Lowest-risk, most clearly-specified reassignment of the three.
- **a ("Flightline") → not queued**: single defect, single site, but the correct fix requires a structural rewrite (removing the closure-through-factory-function indirection entirely, e.g. by having `Sidebar` accept a stable `(id) => void` dispatcher and resolve the ref read internally) rather than a low-risk one-line swap. The reassign-queue is capped at 1 item/round; c was judged the safer pick. This round's LEARN delta (a) preserves the exact diagnosis for a future queue entry if this pattern recurs.
- **b ("Portline") → not queued**: multi-defect (sweep table-overflow unresolved *and* a widened focus regression, both still open), excluded per the standing multi-defect exclusion rule (precedent: `auto-dash-r71/a`, `auto-dash-r67/c`).

## 10. LEARN

4 entries appended to `dash-deltas-provisional.jsonl` (3 new L1 + 1 immediate L2 reassessment on c's finding — see ledger `note` and the deltas themselves for full text and evidence). No `judge_votes` recorded (`lens1/2/3: 'n/a'`) since none of the three ever reached the JUDGE phase; these are gate-mechanical findings, consistent with the `auto-dash-r73/b` precedent for a gate-only LEARN entry.

The L2 reassessment on c's finding (aria-hidden does not satisfy `label-content-name-mismatch`) is immediate rather than waiting for 2-round reproduction, per `curation-criteria`'s Q29 precedent: the claim is directly Lighthouse-verified and has a same-round contrastive proof (two sibling candidates demonstrating the opposite, correct mechanism on the identical button pattern), which together substitute for round-count reproduction. This finding is flagged as a strong candidate for `page-brief-core` §2 to gain explicit fix-mechanism guidance for this audit (currently the audit is named as a hard-fail with no fix pattern given) — left for the weekly `/dash-falsify` review rather than edited directly here, per this round's invariant that canon stays untouched.

## 11. Refinement gate

No conflicting delta pairs identified. No other L1→L2 promotions this round (a's and b's findings are each single-occurrence this round; L2 requires either 2-round reproduction or the kind of immediate machine+contrastive verification that only c's finding had). No new `questions-queue` entry — all three findings are self-contained mechanical diagnoses, not unresolved judgment calls or criteria conflicts.

## 12. Invariants confirmed

Canon (`dash-brief-v3.md`, `design-principles.md`, `page-brief-core.md`, `page-brief-repo.md`, all `brief-*.md` profiles, `/dash` gallery, `/v1`–`/v5`, `native/GENERATION.md`+`tokens.ts`) fully unchanged. `dash-deltas-provisional.jsonl` append-only (4 new entries). `reassign-queue.md` edited (standard queue operation — added #29; this is queue bookkeeping, not a canon edit). No commit to `main` — all commits on `evolve/dash` (including several WIP checkpoint commits made during generation/1-fix per this repo's stop-hook convention observed this session). Agent tool confirmed available before generation; not self-judged.

Round 2 of this session's 2 requested rounds follows separately, with a fresh §0 target draw (dash is not excluded — the this-session-exclusion rule only applies when a target comes from the unfilled-`PAGE_TYPES` queue, which was empty both times; dash remains eligible for the random fallback draw again).
