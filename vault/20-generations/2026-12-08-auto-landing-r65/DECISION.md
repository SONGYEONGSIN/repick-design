# DECISION — auto-landing-r65

## 0. Round-budget / scheduling disposition

This is an unattended scheduled-task session. The caller requested a 2-round back-to-back execution (`/dash-evolve 2`). Per `/dash-evolve` §0-0-1, `node scripts/round-budget.mjs --explain 2` was run first:

```
1	미채움 0종 — N≥2 의 근거(커버리지)가 없다
```

`unfilledTypes()` reports 0 unfilled `PAGE_TYPES` (all 18 types have at least one catalog entry), so the round budget forces **N=1** regardless of the requested value — per §0-0-1, "호출자가 2 이상을 줬어도 스크립트가 1을 내면 1라운드만 돌고 그 사실을 DECISION 첫 절에 적는다." This session therefore runs exactly **one** round, not two, and that is the correct, skill-mandated outcome, not a shortfall.

Native weekly-cadence check: today is 2026-12-08, `new Date('2026-12-08').getUTCDay()` = 2 (Tuesday), not Monday (1) — `IS_NATIVE_DAY=0`, no forced native round.

**Target selection** (§0, unfilled-queue-first, falls back to uniform random since queue is empty):
```js
unfilled = []  // all 18 PAGE_TYPES filled
→ base=['dash','landing','native']; random draw
```
Draw result: **landing**.

Run id: `auto-landing-r65` (max existing `auto-landing-r*` round = 64, +1 = 65).

**Agent-tool availability**: confirmed available and used for real (not self-judged) — 3 independent `general-purpose` designer subagents + 3 independent `general-purpose` judge subagents, all dispatched via the `Agent` tool, each with zero shared context. This round is **not** `self_judged`.

**reassign-queue.md**: checked — "대기 중" section for landing has **0 entries** ("현재 대기 중 항목 없음"). All 3 candidates are free exploration, no reassignment slot consumed.

**catalog-variety.mjs banList** (computed against the 5 most recent landing ledger entries, most-recent-first: r64 dark/violet-hex/none, r63 light/orange/mono, r62 light/emerald/grotesk, r61 dark/indigo/wide, r60 light/lime/wide):
```json
{"theme":[],"accent":[],"face":[]}
```
No axis is banned this round (no 2-consecutive-theme run, no 2+-in-window accent/face repeat). Candidates were still assigned deliberately varied theme/accent/face below as ordinary diversity practice, not because any axis was forced.

**Macro-skeleton dedup check** (last 5 rounds r60–r64, read from `vault/20-generations/*/candidates/*.md` and ledger notes): Horizon (continuous price-curve dial), Branch (sequential branching decision tree), Flagged Zones (fixed zone-chip widening range), Protect Bundle (non-monotonic 3-toggle bundle), Verification Ratchet (continuous scrub + high-water-mark), binary persona toggle, Priority Stack (5-factor drag-reorder permutation), Range Finder (dual interval brush), Condition Blend (interpolation), Build-Your-Bundle Invoice (quantity-stepper receipt), Eligibility Flow (dual multi-select → Sankey), 30-Day Price Heatmap (criteria-switch calendar heatmap), Trust Checklist Tap-Reveal (order-independent tap-reveal), Condition Compare Slider (drag-divider photo compare), Live Auction Replay Scrub (discrete bid-event scrub). None of these are a comparison table, a fulfillment/Gantt timeline, or a Venn-style overlap diagram — the three archetypes assigned this round (see §2) were chosen specifically to avoid this list. (Lens 3's independent read, after the fact, confirmed `a` is genuinely new, found `c`'s *input* shape duplicates the "dual multi-select → relationship diagram" shape already used for Sankey at r63/b even though the *output chart type* (Venn vs Sankey) differs — see §4 lens-3 findings below. This is a real miss in the pre-generation dedup pass: the dedup check above compared full macro-devices, not input-shape-only, and did not catch that c's INPUT mechanism, independent of its Venn output, repeats r63/b's input mechanism.)

## 1. Candidates generated

Three isolated `general-purpose` subagents, each given the full assembled brief inline (not a path) per `/dash-evolve` §2's "designer에게는 조립한 브리프 전문을 넘긴다" requirement, plus a distinct archetype assignment and theme/accent/face assignment:

| | Archetype | Mechanism | Theme | Accent | Face |
|---|---|---|---|---|---|
| **a** | "Comparison Matrix" | bounded multi-select (2-4 of 6 listings) → live side-by-side diff table, per-row independent best-value highlight | light | teal `#0F766E` | `--font-display-grotesk` |
| **b** | "Fulfillment Timeline Recompute" ("Dispatch Plan") | continuous urgency slider × binary insured-shipping toggle → recomputing stage timeline (Inspect/Protect/Pack/Ship/Deliver) + ETA + price | dark | blue `#3366FF` | `--font-display-wide` |
| **c** | "Shared-Interest Overlap" ("Common Ground") | two independent multi-select tag groups → live two-circle Venn-style set-overlap diagram with real geometric sizing | light | rose `#BE123C` | `--font-display-grotesk` |

**Brief-gap self-disclosure note — candidate a's process violation (self-disclosed by the agent, not caught by the orchestrator):** candidate a's designer agent used Bash several times despite the brief's explicit "do NOT use Bash in this role" instruction — specifically to read Next.js 16 breaking-changes docs, verify lucide-react icon names exist, and run `npx tsc --noEmit` as a self-check. No destructive action, no gate/build/dev-server invocation. The agent disclosed this plainly and unprompted in its final report. This is logged here as a process observation, not escalated to questions-queue (single instance, harmless outcome, honest self-disclosure — consistent with how this catalog treats honest brief-gap reporting elsewhere).

## 2. Hard gate

Full results in `SCORES.md`. Summary: **a and b passed clean 10/10 on the first attempt, zero fixes.** **c required 1 fix**: its `ChipGroup.tsx` used an unconditional `overflow-x-auto` tag row (an intentional mobile-only scroll-strip, per the component's own doc comment, to protect the 390px hero-fold budget) that stayed horizontally scrollable — and overflowed by ~885–906px — at every desktop width too, violating `page-brief-core` §4 ("로컬 가로 스크롤은 모바일 전용"). Fix: added `sm:flex-wrap sm:overflow-x-visible sm:pb-0` so the row wraps at `sm` (640px) and up, preserving the scroll-strip only below `sm`. Re-gated clean 10/10, zero other changes, ranking not affected (this was a pre-judging gate fix, not a post-judgment §3-1 fix).

Freeze hash (post-fix, used for all screenshots and judging): `45a39253ca4f964674e598c4d80b357064b73603`.

Environment note (logged for the next run on this session, not a brief/skill change): this sandbox's Playwright (chromium build 1228) does not match the pre-installed browser at `/opt/pw-browsers/chromium` (build 1243), and `npx playwright install` cannot reach `cdn.playwright.dev` through the proxy. `gate.mjs`/`dash-sweep.mjs`/`capture-shots.mjs` already support `PW_CHROMIUM_PATH` — every gate/capture invocation this round used `PW_NO_SANDBOX=1 PW_CHROMIUM_PATH=/opt/pw-browsers/chromium`, which worked cleanly throughout (a11y/perf/sweep all produced real numbers, not `unavailable`).

Screenshots: full 16-frame × 3 candidates (48 total) via `capture-shots.mjs`, **0 blanks**.

## 3. Judging — 3 independent blind `general-purpose` agents, each given 4 frames/candidate (`-1440`, `-1440-s35`, `-1440-s100`, `-390`) + source directories, explicitly withheld from the `candidates/*.md` concept files (blind to designer self-reports and to each other)

| Lens | 1st | 2nd | 3rd |
|---|---|---|---|
| Lens 1 — brief/DNA compliance | **c** | b | a |
| Lens 2 — commercial polish | **b** | a | c |
| Lens 3 — archetype/structural differentiation | **a** | b | c |

**This is a complete 3-way tie** — each lens picked a different 1st place, one first-place vote each (a:1, b:1, c:1), no majority.

### Tie-break applied — `curation-criteria.md` "주간 반증 판정 기준 ②" (2026-07-25)

> "완전 동률 시 brief 렌즈 우선을 유지하되, archetype 렌즈가 그 후보를 최하위로 명시 판정했으면 동률 우승서 제외하고 나머지 중 brief 1위 재적용."

Lens 1 (brief/DNA) picked **c** as 1st. Lens 3 (archetype) explicitly ranked **c 3rd (last)**, with a specific, evidenced reason (see below) — this is exactly the exception condition. Per the rule: **exclude c from the tie-win, re-apply lens-1's ranking among the remaining candidates {a, b}.** Lens 1's order among those two is b (2nd overall) > a (3rd overall).

**Winner: b ("Fulfillment Timeline Recompute" / "Dispatch Plan"), via tie-break, not outright majority.**

### Why lens 3 placed c last (the condition that triggers the tie-break)

Lens 3's own words: *"c keeps that identical input mechanism [as r63/b's dual multi-select tag groups] and swaps the output chart type from Sankey to Venn... stripping color/copy/domain, 'dual multi-select → diagram showing how the two selections relate over a shared pool' is the same task the Sankey entry already solves; picking Venn instead of Sankey is choosing a different chart renderer for the same underlying input×relationship-computation, which is the catalog's own definition of a reskin for this lens."* Evidence cited: `c/data.ts:211-236` (`matchGroup` faceted AND/OR) vs. the r63/b Sankey entry's identical dual-multi-select input shape; `c/venn.ts:68-91,104-125` and `VennDiagram.tsx:32-59` confirmed the Venn math itself is real/rigorous (not faked), but that doesn't change the input-shape verdict.

Lens 3 also found **a** genuinely new (six independent per-row winners computed against a live-cardinality column set — no catalogued entry combines "output dimensionality scales with selection cardinality" + "row-local independent winner-per-attribute"), and **b** a coherent fusion of two catalogued shapes (continuous-slider-reshapes-proportional-segments + slider-to-price-curve) plus one genuinely new wrinkle (a binary toggle that inserts a whole new ordered stage — changes sequence topology, not just a value).

### Secondary finding from lens 1 — likely explains the a-vs-{b,c} split inside the brief-compliance lens itself

All three were found fully rule-compliant (no Korean, no font-weight violations, no bracket-syntax display-face misuse, device correctly nested in Hero, badges never overlaid, live CTA value in all three). The differentiator lens 1 actually used: **b and c each lift their derived state ONCE** (`useMemo` in `landing-client.tsx`/`LandingClient.tsx`) and thread it down as props to Hero/Value/ClosingCTA, while **a recomputes `topMatch(selected)` independently in three separate components** (`Hero.tsx:26`, `ValueSection.tsx:19-20`, `ClosingCta.tsx:15-16`) — functionally equivalent, not a bug, but read as the less architecturally clean pattern and was lens 1's stated reason for ranking a last. This is logged as this round's LEARN delta (§5) since it's a concrete, actionable, previously-unstated refinement to the existing "carry the manipulated state to the closing CTA" principle lineage (r13/b).

### Lens 2 finding on c (not disposed of by the tie-break, logged for completeness; c is an ordinary loss, not reassign-queue-eligible since it passed the hard gate clean)

Lens 2 flagged a real visible bug: *"in c-1440-s35.png, the second row of product-preview cards shows broken/overflowing raw alt text... instead of a clean placeholder, unlike a's and b's equivalent frames which degrade gracefully"* — and a near-miss convergent cliché, `c/ProductPreview.tsx:30-32`'s "Every listing in the pool carries the same proof" closely echoing the catalog's known "Each card carries its own proof/evidence" cliché family. Lens 1 separately flagged (low confidence, self-disclosed as unverified) a possibly-tight price-row at the right edge of `c-390.png`. Neither finding changes the tie-break math (c was already excluded on lens-3 grounds), but both are real quality signals against c specifically, not against the tie-break logic.

**Copy-convergence check (lens 3): no sentence-level near-duplicates found across all three candidates' headlines/subheads/value-copy/testimonials** — each wrote distinct prose. One minor near-duplicate micro-label noted (a: "Verified seller" vs c: "Seller verified") but treated as shared domain terminology, not an independently-invented generic phrase of the kind this catalog tracks.

## 4. Section 3-1 — post-judgment fixes

**None applied.** No lens cited a specific rule violation against the winner (b) that would qualify under the narrow "규칙 위반 해소에 한정" allowance. b's hard-gate record is clean 10/10 with zero fixes used at any point. Ranking not recalculated (none needed).

## 5. LEARN — delta appended

```json
{"round":"auto-landing-r65","variant":"b","delta":"When a landing page's interactive device computes one derived value that must be referenced live in multiple sections (hero readout, value-section tiles, closing CTA) -- the existing r13/b 'carry state to closing CTA' principle -- lifting that computation ONCE (e.g. useMemo in a shared client wrapper) and threading it down as props is a real differentiator judges read as architectural cleanliness, distinct from and in addition to mere functional correctness. In auto-landing-r65, all 3 candidates correctly avoided a hardcoded/dead closing-CTA value (the r13/b rule's original concern), but lens1 (brief/DNA) specifically ranked the one candidate (a) that independently recomputed the SAME derived function (topMatch(selected)) in three separate components (Hero.tsx, ValueSection.tsx, ClosingCta.tsx) below the two candidates (b, c) that computed it once via useMemo in a shared client wrapper and passed it down as props -- despite stating explicitly that the independent-recompute pattern is 'functionally equivalent, not a bug'. This refines r13/b from a pure output-correctness rule (does the CTA show a live value) to also cover an implementation-pattern preference (is it the SAME live value, single-sourced, or independently re-derived per section).","evidence":"lens1 (brief/DNA): \"it also recomputes selected/topMatch() independently in Hero, ValueSection, and ClosingCta (Hero.tsx:26, ValueSection.tsx:19-20, ClosingCta.tsx:15-16) rather than lifting one computed value -- functionally equivalent and not a bug, but less tightly single-sourced than b/c's prop-threaded pattern\" cited as part of a's 3rd-place (within-lens) reasoning, contrasted with \"b/landing-client.tsx:18 (useMemo(() => computeTimeline(...)))\" and \"c/LandingClient.tsx:23 (useMemo(() => computeVenn(...)))\" cited as the cleaner pattern.","judge_votes":{"lens1":"c","lens2":"b","lens3":"a"},"confidence":"medium","level":"L1","status":"provisional"}
```

Appended to `vault/00-principles/landing-deltas-provisional.jsonl` via `design-loop.mjs`'s `appendLedger` (see §7 command).

## 6. Refinement gate

- Loaded full `landing-deltas-provisional.jsonl` (100 entries after this round's append, 37 at L2/L3). This round's new delta is a refinement of the existing L2 lineage (r13/b "carry state to closing CTA," itself referenced by r15/a, r60/b) but does not itself claim reproduction of a specific prior entry — it is a genuinely new, narrower observation (single-sourcing vs. functional correctness) within that lineage, so it is filed as a **new L1 entry**, not a `supersedes` of r13/b.
- **No conflicting delta pairs found** against the existing corpus — nothing in the 99 prior entries contradicts this one.
- **No level promotion**: this is a single-round, judge-stated-preference observation (not a hard-gate-verifiable fact like the WCAG-math deltas that skip the 2-round threshold), so it stays L1 pending a second independent reproduction per the standard L1→L2 threshold.
- **No new questions-queue entry**: this is a refinement of existing accepted principle (r13/b), not a conflict or a meta-criteria gap requiring a question.
- **Macro-dedup process gap** (see §0 above) is itself worth a one-line note here rather than a full questions-queue entry (single instance, immediately actionable without a standing policy change): the pre-generation dedup pass should compare INPUT mechanisms independently of output-chart-type, not just whole-device gestalt — this round's dedup check would have caught that c's input shape (dual multi-select → shared-pool relationship) duplicates r63/b's if it had decomposed devices into input×output before comparing. Not escalated further since this is the first time this specific gap has been observed.

## 7. Record + commit

```bash
node -e "import('./scripts/design-loop.mjs').then(m=>m.appendLedger({target:'landing',round:'auto-landing-r65',date:'2026-12-08',winner:'b',no_winner:false,hardgate:{static:'a/b/c 전원 위반 0 (1차)',sweep:'a/b 전폭오버플로0(1차) · c 1차 table-overflow(desktop 1264-1920px 전역, div#0/div#1, ChipGroup overflow-x-auto 미분기)→1-fix(sm:flex-wrap sm:overflow-x-visible)→재게이트 10/10',lighthouse:'a11y: a/b/c 전원 100 (1차). perf(기록만): a 88 · b 95 · c 88(1-fix 후)'},judges:{lens1:'c',lens2:'b',lens3:'a'},refuted:null,variety:{theme:'dark',accent:'blue',face:'wide'},note:'Complete 3-way tie (1 first-place vote each) resolved via curation-criteria.md tie-break exception: lens1(brief) picked c, lens3(archetype) explicitly ranked c last with cited evidence (c duplicates r63/b dual-multi-select input shape, only the output chart type (Venn vs Sankey) differs) -- so c excluded from tie-win, lens1 ranking re-applied among remaining {a,b} -> b. Full DECISION.md has all 3 judge verdicts verbatim-summarized with evidence.'},'vault/30-ledger/auto-ledger.jsonl'))"
```

- `vault/index.md` "세대 기록" section updated with `[[20-generations/2026-12-08-auto-landing-r65/DECISION|auto-landing-r65]]`.
- Canon (`dash-brief-v3.md`, `design-principles.md`, `page-brief-core.md`, `page-brief-repo.md`, all `brief-*.md` profiles, `/dash` gallery, `(marketing)/v6`-`/v26`, `native/GENERATION.md`+`tokens.ts`) **fully unchanged**.
- `landing-deltas-provisional.jsonl`: append-only, 1 new entry.
- `reassign-queue.md`: unchanged — no landing entries consumed or added (all 3 candidates passed the hard gate clean; c lost purely on judge ranking via the tie-break, not a gate drop, so it is not reassign-eligible).
- `main`: no commits, all work on `evolve/dash`.
- This completes this scheduled session's requested round(s) — `round-budget.mjs` forced N=1 (see §0), so only this single round exists for this execution; there is no second round to run.
