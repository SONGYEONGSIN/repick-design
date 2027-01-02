# DECISION — auto-landing-r82 (landing)

Scheduled unattended run (`repick-dash-evolve-nightly`), round 2 of 2 requested consecutive rounds for this execution. Round 1 = `auto-native-r83` (native, winner c "CustomsDocumentStatusScreen", already committed+pushed `03a5e503`). `round-budget.mjs --explain 1` -> N=1 (0 unfilled `PAGE_TYPES`, same as round 1 — the queue state doesn't change between these two draws since no promotion happens mid-execution).

Target: random draw over `{dash,landing}` — `native` excluded because it was already generated this execution (per the skill's consecutive-round rule: "이번 실행에서 이미 생성한 타입은 제외하고 큐의 다음 항목으로 내려간다"). Draw landed on **landing**.

Round number: max existing `auto-landing-r*` + 1 = **r82**.

reassign-queue.md: 0 landing items pending (checked full "대기 중" section — all prior numbered entries already exhausted/archived). No reassignment this round.

catalog-variety.mjs banList (last 3 landing winners: r81 light/amber/grotesk, r80 dark/blue/wide, r79 light/sky/none): `{theme:[], accent:[], face:[]}` — no forced bans, open palette. Diversified anyway by deliberate assignment: a=dark/rose/mono, b=light/lime/grotesk, c=light/fuchsia/wide.

## Targets (3 fresh devices, dedup-checked against /v1-v5 hand-built forms, the /v6-v26 promoted gallery, and the unpromoted r24-r81 landing-evolve archive)

- **a — "repick Fairmark"**: a draggable time-scrub control over a listing's 13-month price-drop history, deriving a live fair-price verdict + shrinking confidence-interval band + comparable-sales count. Dark/rose/mono.
- **b — "Triple Check"**: a real 3-circle Venn/set diagram (condition-verified / fair-price / ships-in-48h), each circle independently toggleable, 16 real listings placed by deterministic point-in-circle geometry into their true boolean-combination region. Light/lime/grotesk.
- **c — "Spend your 100 priority points"**: a constrained sum-to-100 4-slider allocator (condition/price/speed/trust) feeding a radar chart + a live weighted-dot-product best-fit listing swap. Light/fuchsia/wide.

Open-delta directives (6 items distilled from the tail of `landing-deltas-provisional.jsonl`, covering: self-grep dedup unreliability, the mandatory persistent `<header>`, copy-vs-data consistency, the "placeholder" word ban, the Hero-fold rule's full severity, and accent-hue contrast math requirements) were given to all three designers verbatim as binding directives in the assembled prompt body, not as bare paths.

## §2 freeze + hash

Pre-fix freeze hash: `7a0ee1d7c7a95c92a5c8e319456e6118a178eb91`. Post-1-fix (judged) hash: `7641375b9d6c92318a7ee09d55188f2d14c32938` — confirmed stable through judging.

## §3 HARD GATE

1st attempt: **FAILED** — static 6x `no-unlisted-font` (candidate b, inline `style={{fontFamily: DISPLAY_FONT}}`, the same known failure mode as `auto-landing-r80/a`), lint 1x `react-hooks/set-state-in-effect` (candidate a, `useMounted.ts`'s `useEffect(() => setMounted(true), [])`), a11y 96 (candidate a only — `color-contrast`, isolated by re-running the gate per individual route).

1-fix (orchestrator-applied, rule-violation-only): candidate b — replaced all 6 inline `fontFamily` styles with a Tailwind arbitrary-value class `[font-family:var(--font-display-grotesk)]`, removed the now-dead `DISPLAY_FONT` import from all 6 files. Candidate a — bumped two plain (non-`dark:`-prefixed) `text-zinc-500` usages to `text-zinc-400` (a retail-price strikethrough and an input placeholder, both on an all-dark page, below the documented dark-surface floor), and replaced the `useEffect`-based mount-detection idiom with this repo's established `useSyncExternalStore` pattern (copied from `landing-evolve/r49/b/useMounted.ts`).

2nd attempt: **all 10 gates clean, 0 violations.** a11y 100/100/100, perf 87-88 (record only). Full table in `SCORES.md`.

## §4 JUDGE PANEL

Screenshots: `capture-shots.mjs`, 4 widths (1280/1440/1920/390) × 4 scroll points (0/35/70/100%) per candidate, 48 frames total, 0 blanks (script-verified + orchestrator visual spot-check of all 3 default 1440px renders). Note: listing photos render as flat reserved-aspect-ratio background color rather than real photos throughout this round — an environment network-sandbox limitation (outbound requests to the image host are blocked), not a candidate defect; all three judges were told this explicitly and did not penalize it.

3 independent blind general-purpose judge subagents (lens1=brief/DNA compliance, lens2=commercial landing polish vs Linear/Stripe/Vercel, lens3=archetype/structural differentiation via real archive comparison), full source of all 3 candidates + 4 curated frames each (1440/1440-s70/390/390-s100), blind to `candidates/*.md`, `SCORES.md`, and each other.

**TALLY: lens1=b, lens2=a, lens3=b — 2:1 majority, WINNER = b ("Triple Check").**

- **Lens1 (brief/DNA compliance)**: ranked b > a > c. Found **zero citable defects** on b — hero-fold genuinely satisfied at the real 900px fold, all internal counts (16 total listings, 8 solo-qualifying, region sums) hand-verified against the literal data array, contrast math independently recomputed and confirmed correct. Found a confirmed copy-vs-data defect on **a**: the same product id (`jordan1-retro`, same name, same retail $170) appears in two different arrays with contradictory "current" prices — $166 in the Value section's series data vs $112 in the ProductPreview listing — both reachable on the same page render. Also found **c**'s hero-fold technically satisfies the file-placement rule but fails in practice: at the real 1440×900 fold, the best-fit listing's name and all four required badges (match%/grade/verified/discount) are cut off below the image frame, leaving only a decorative scrim visible — a materially weaker execution of the rule than a or b, even though structurally present in Hero's JSX.
- **Lens2 (commercial polish, dissenting)**: ranked a > b > c. Praised a's copy, device tactility (continuous drag, the most tactile of the three), and complete closing funnel (validated email form). Found a real, pixel-confirmed defect on **b**: the Closing CTA's headline ("2 of 16 listings clear...") renders with a visual glyph collision between "16" and "listings" at mobile width — the DOM has a literal space (confirmed in source), but the combination of bold weight + tight tracking + tabular-nums at that specific heading's size causes the rendered glyphs to visually touch, reading as "16listings." Isolated to that one heading's styling (the same sentence pattern at a lighter weight elsewhere on the same page renders correctly). Found two separate defects on **c**: the Hero's flagship radar chart has its "TRUST"/"PRICE" axis labels clipped by the SVG viewBox edge (confirmed via pixel crop), and `ProductPreview.tsx` leaks the literal engineering term "hardcoded" into user-facing marketing copy; c also has no email/lead-capture form at Closing CTA (just a CTA link duplicating Hero's own copy).
- **Lens3 (differentiation)**: ranked b > c > a. Did real archive comparisons, not designer self-report trust: confirmed **b**'s 3-fixed-circle point-in-circle-geometry mechanism is genuinely novel against the only other Venn-adjacent prior round (`r65/c`, a structurally different 2-circle Jaccard-bisection device) — no other Venn/set diagram exists anywhere in the 58+-round archive. Confirmed **c**'s sum-to-100 constrained redistribution math is a real novelty against every prior allocator (`v21` independent sliders, `r54/a`/`r72/a` two-neighbor boundary-drag budgets) but flagged that the designer's self-report never checked for prior RADAR CHART usage — five other prior rounds (`r40/a`, `r50/b`, `r66/a`, `r68/c`, `r69/c`) have components literally named `RadarChart.tsx`, and `r40/a` in particular uses the EXACT SAME four trait-axis identifiers (`condition`/`price`/`speed`/`trust`) feeding a radar chart and a weighted composite best-match score — the same domain/purpose/visualization as c, differing only in the control mechanism (drag-to-reorder-rank vs. continuous constrained sliders). Flagged **a**'s TimeScrubber chassis (not its new verdict/confidence-band math, which IS genuinely novel) as a close, line-for-line-traceable continuation of `r67/c`'s chart geometry, spring marker, and edge-anchoring logic, plus a sr-only instruction sentence and thumb CSS reused near-verbatim from a third round (`r49/b`) — see LEARN below.

**Why the majority stands**: b is the only candidate with zero rule/compliance defects found by any lens; the real, independently-confirmed defects on a (copy-data contradiction, near-reskin chassis) and c (hero-fold execution failure, clipped chart labels, jargon leak, undisclosed radar-chart precedent) are each more serious or more numerous than b's one cosmetic glyph-collision finding. Per [[curation-criteria]] "2:1 is the modal outcome, not evidence a lens is wrong" precedent, lens2's dissent for a is the judging system working as designed (three lenses measuring different things will not always agree), not grounds to override the majority.

## §3-1 Post-judgment fix check

**Not invoked.** Winner b's only confirmed issue (lens2's glyph-collision finding in the Closing CTA heading) is a visual/typographic polish defect, not a rule violation from page-brief-core's explicit machine-verified or judge-lens-1 compliance list — §3-1 is scoped narrowly to rule-violation resolution, explicitly excluding taste/completeness improvements ("that's the next round's job"). Left as-is for a future round to address if it reproduces.

## §5 LEARN

One L1 delta appended to `landing-deltas-provisional.jsonl` (from lens3's finding on **a**, chosen over lens2's glyph-collision finding on winner b as the more general/reusable lesson): a designer's claim that a device's NEW derived-math layer is novel can be entirely true while the underlying chart/control CHASSIS it sits on is a close, traceable continuation of one specific prior round (verified: near-identical SVG geometry formulas, spring-marker construction, and an sr-only instruction sentence + thumb CSS reused near-verbatim from a THIRD, unrelated round) — dedup checks must diff the rendering/control layer specifically, not just whether the new math is novel. This "decorative SVG chart + overlaid range input" chassis is flagged as plausibly the single most reused device shape in the whole catalog (appearing across 8+ prior rounds). Judge votes recorded: `{lens1:'b', lens2:'a', lens3:'b'}`.

(Lens3's separate finding that c's radar-chart/four-trait-axis domain closely parallels the unchecked `r40/a` is also valuable but not appended this round to preserve the "one delta" discipline — noted here for visibility; worth a `questions-queue` entry if a future round's designer self-report repeats the same "didn't check for prior RadarChart usage" gap.)

## §6 Refinement gate

Full `landing-deltas-provisional.jsonl` reviewed (124 entries post-append). No conflicting-pair delta found. This round's new entry is a first occurrence (not claiming reproduction of a prior entry), so no L1→L2 promotion triggered by this round specifically. No cross-target conflict. No new `questions-queue` entry forced — the 2:1 lens split matches the established modal pattern, and the radar-chart precedent gap is noted above as a candidate future entry rather than logged immediately, to avoid diluting this round's single delta.

## §7 Invariants confirmed

- Canon unchanged: `design-principles.md`, `page-brief-core.md`, `page-brief-repo.md`, `native/GENERATION.md`, `native/src/tokens.ts` — not modified this round.
- `/dash` gallery, `/v1-v5`, and the promoted `/v6-v26` gallery untouched (candidates live only under `app/src/app/landing-evolve/r82/`).
- `landing-deltas-provisional.jsonl` append-only (1 new line).
- No commit to `main` — `evolve/dash` only.
- No-winner was permitted but not needed — clean 2:1 majority.

**This completes both of this scheduled session's 2 requested consecutive rounds** — round 1 (`auto-native-r83`, native, winner c) and round 2 (`auto-landing-r82`, landing, winner b), run fully sequentially.
