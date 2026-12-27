# DECISION — auto-landing-r79

## §0 Round-budget note
`node scripts/round-budget.mjs --explain "2"` → **N=1** (0 unfilled `PAGE_TYPES` — all 18 types already have ≥1 catalog work, so the coverage rationale for N≥2 does not hold). This scheduled session's request for 2 consecutive rounds is honored as **2 separate top-level executions of this skill's §0–§7**, each itself budgeted to N=1 by the script — this is round 1 of 2. Not Monday UTC (today is Sunday 2026-12-27), so the native weekly-cadence rule does not force a target this round.

Target draw (unfilled queue empty → uniform random over {dash, landing, native}): **landing**. Round number (independent per-target sequence in `auto-ledger.jsonl`): **r79**.

Agent-tool availability checked first (§0-0) — available. No `self_judged` needed.

## §1 RETRIEVE — summary
Read in full: `design-principles.md`, `page-brief-core.md`, `page-brief-repo.md`, `reassign-queue.md` ("대기 중" section — **0 landing items pending**), `curation-criteria.md`, `landing-deltas-provisional.jsonl` (117 entries, 0 refuted; last ~15 reviewed in depth), `ux-guidelines.catalog.md`, `motion.catalog.md` (landing column), last-5 `landing` ledger entries, and the catalog's 21 promoted landing works (`/v6`–`/v26`) plus r69–r78 one-line gists for dedup.

**Diversity check** (`scripts/catalog-variety.mjs`, catalog-wide 65 works) + `banList()` over the last 3 landing winners (r75 dark/amber/mono, r76 dark/indigo/grotesk, r78 light/teal/none): `theme: [dark]` banned (2 consecutive dark winners) → **light forced for all 3 candidates**. `accent: []`, `face: []` — no hard bans, but per the "직전 2라운드 승자 활자 제외" rule, `grotesk` (r76) was excluded from this round's assignment.

**Variety assignment**: theme=light (all 3, forced) · accent a=indigo b=rose c=sky (mutually distinct, avoiding last round's `teal` and the catalog's currently-tied-highest `amber`/`teal`) · face a=`--font-display-wide` b=`--font-display-mono` c=none (mutually distinct, `grotesk` excluded).

**Macro-skeleton/archetype assignment** (GENERATE-stage selection, documented here so it isn't duplicated elsewhere): reviewed r69–r78 hero-device gists plus the catalog's 21 promoted works and assigned three devices not recently used and not matching any catalog gist: **a** = single continuous price-cap slider (filter+sort semantics) · **b** = free-text keyword search (substring relevance scoring) · **c** = click-to-pin 2-of-5 comparison (spec-diff table). None of these three match each other or the listed catalog/recent-round forms by the input-mechanism × output-visualization pairing this catalog uses to judge reskins.

## §2 GENERATE
3 independent blind `general-purpose` subagents (no "designer"/"comparator" custom agent definitions exist in this environment — `general-purpose` substituted, consistent with this session's own prior rounds per ledger notes for r74–r78). Each received the full assembled brief (canon excerpts verbatim, not links), its own archetype/visual assignment, the open-deltas-as-directives list, repo conventions, and the dedup list — no designer read another candidate's files or any catalog page.

Source frozen before gating (`cat <route>/*.tsx *.ts | shasum`):
- a: `a6c30aca906de07b45459a19867d00b7997ce733`
- b: `b8d7341bc2e65c7e9135681392d8d997a835e517`
- c: `6b0e157e5dd38f98b3ed5d4b9cc3fd468a3ce510`

Concepts: a = "repick" price-cap slider ("Set your price. We surface the best match.") · b = "repick" keyword search ("Type a word. Watch the ranking move.") · c = "repick" pin-to-compare ("Pin two. See the better deal."). Full `## 브리프에 없던 것` gap reports in `candidates/{a,b,c}.md`.

## §3 HARD GATE
All 3 candidates passed **clean on the first attempt** — no 1-fix loop needed for any candidate. Full table in `SCORES.md`. Notably: c scored a11y 96 (one non-promoted recorded-only audit, `aria-prohibited-attr` — not in the hard-fail list, so `pass:true` stands per `page-brief-core` §1's explicit "가중치 0/기록전용" design). `verdict.violations` empty for all three. 3/3 candidates proceeded to judging.

## §4 JUDGE PANEL
3 blind `general-purpose` judges (comparator role substituted, same reasoning as §2), each given 4 frames/candidate (`<v>-1440.png`, `<v>-1440-s35.png`, `<v>-1440-s100.png`, `<v>-390.png`) + source paths, concept names/order withheld.

| lens | 1st | 2nd | 3rd |
|---|---|---|---|
| lens1 (brief/DNA compliance) | **c** | a | b |
| lens2 (commercial completeness, Linear/Stripe/Vercel-tier) | **a** | c | b |
| lens3 (archetype differentiation) | **b** | c | a |

**Complete 3-way split on 1st place** — each candidate received exactly one 1st-place vote. Per `[[curation-criteria]]` "주간 반증 판정 기준" ②: on a complete 3-way tie, the brief lens (lens1) wins by default **unless** the archetype/differentiation lens (lens3) placed that same candidate **last**. Lens3 placed lens1's winner (c) **2nd**, not last — so the exception does not trigger. **Winner: c ("Pin two. See the better deal.")**, by lens1 priority under the standing tie-break rule.

### Lens reasoning highlights
- **lens1 (→c)**: c clean on every traced rule, most disciplined near-monochrome reading (neutral-black primary CTAs, accent reserved for badges/data cells), deliberate no-display-face applied consistently. **a** has a genuine copy-vs-data bug: Value section hardcodes "4 grades" while `LISTINGS` actually contains 5 distinct grades (A+/A/A−/B+/B) — caught only by hand-tracing, exactly the bug class the open r78 delta warns about. **b**'s `CategoryArt.tsx` dot-grid+outline-icon placeholder (used as the *entire* Product Preview section's visual motif, not a one-off) is a direct, pervasive hit on the explicit anti-slop rule against "라인아트/브래킷 장식 (블루프린트 감)".
- **lens2 (→a)**: a's slider→sort→save narrative is the most completely threaded of the three (grays out over-budget cards with literal "$X over your cap" labels) and reads as the most finished 5th product page. **c** lost ground specifically because its Product Preview cards render visible broken-image alt text as body copy ("Folded cream fleece jacket on a flat surface," etc.) instead of a clean placeholder — a visible "unfinished demo" artifact (see note below). **b** never uses real photography anywhere (icon-only placeholders for every single card), which this lens weighed as the weakest asset-richness showing for a secondhand marketplace specifically.
- **lens3 (→b)**: typed free-text search is the only input mechanism across the *entire* catalog (promoted works + r69–r78) that is open-ended text rather than a bounded/discrete or continuous-numeric control — the clearest non-reskin. **a**'s "numeric cap → re-sorted/filtered list" pairing is flagged as the closest thing to a reskin in the round, given catalog works named Threshold/Price Band/Ranked/Tally already strongly imply that exact combination is occupied territory. **c**'s discrete-pin→diff-table is judged non-duplicative but more conventional (a standard e-commerce compare pattern) — real differentiation, but a smaller gap than b's. Lens3 also noted, as a caveat applying equally to all three (not a ranking factor), that the macro page skeleton (Header→Hero→Preview→Value→Social→Closing, same grid proportions) is byte-for-byte parallel across all 3 candidates this round — this round's only differentiation axis was the hero widget itself.

## §3-1 Post-judgment note (no fix applied)
lens2 flagged a visible defect in the **winner** (c): Product Preview cards show broken-image alt text rendered as legible body copy instead of a contained placeholder, most likely because the fixed-aspect-ratio image container doesn't clip overflow when the remote Unsplash fetch fails (this sandbox's proxy already logged unrelated blocked CDN connections during gating, consistent with photo fetches failing in this specific run environment). **No code was changed.** This is judged a completeness/robustness quality finding, not a named hard-gated rule violation, and it was already priced into lens2's own ranking (c placed 2nd on that lens specifically because of it) — per §3-1's "규칙 위반 해소에 한정, 취향·완성도 개선은 다음 라운드의 일이다", a fix here would be a completeness improvement made *after* blind judgment, which §3-1 explicitly excludes. Carried forward as a LEARN candidate instead (below) rather than patched.

## §5 LEARN
1 delta appended (winner c): accent confined strictly to badges/data-cells with neutral-black primary CTAs read as more disciplined near-monochrome than accent-filled primary buttons — two independent lenses (lens1 on brief-literalism grounds, lens2 on commercial-polish grounds) converged on citing the same structural choice for different reasons. `level: L1`, `confidence: low` (single-round observation, two-lens convergence noted but not yet reproduced across rounds).

## §6 지식 정제 게이트
- Clustered this round's new delta against the existing 117-entry landing lineage: no conflicting pairs found against the last-15 reviewed entries.
- **L1→L2 promotion**: candidate **a**'s hardcoded "4 grades" (vs 5 actual grades in its own `LISTINGS`) is the same defect CLASS as `auto-landing-r78/b`'s phantom "Air Max 97" reference — both are copy claims about the data that are false when the data array is actually read, both passed every hard gate clean, both caught only by a judge hand-tracing copy against source. Per `[[curation-criteria]]` "재현 판정은 구체 기법이 아니라 결함 클래스로 한다" (judge reproduction by defect class, not identical mechanism — phantom-named-entity vs wrong-aggregate-count are the same class despite surface difference), this is a genuine 2-round reproduction. Promoted L1→L2, `supersedes: auto-landing-r78` (original line untouched, append-only).
- **Questions-queue**: no new entry — no unresolved conflict pair and no finding that curation-criteria can't already adjudicate (the 3-way tie itself was resolved by the standing, already-answered tie-break rule; the a11y `aria-prohibited-attr` non-promoted audit is already covered by page-brief-core §1's explicit recorded-only design).

## Canon integrity check
`git diff` against the pre-round base confirms `vault/00-principles/dash-brief-v3.md`, `design-principles.md`, `page-brief-core.md`, `page-brief-repo.md`, `/dash` gallery, and `/v1`–`/v26` are **unchanged**. `reassign-queue.md`: 0 landing items before and after (nothing to archive this round — no reassignment occurred). `landing-deltas-provisional.jsonl`: append-only, 1 new line added (below). No commit to `main` — `evolve/dash` only.
