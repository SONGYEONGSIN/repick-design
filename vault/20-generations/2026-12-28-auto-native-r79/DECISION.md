# DECISION — auto-native-r79

## S0 — round budget / target

This is round 1 of this scheduled session's (`repick-dash-evolve-nightly`) 2 requested consecutive rounds (`/dash-evolve 2` equivalent).

`node scripts/round-budget.mjs --explain 2` → **N=1** — 0 unfilled `PAGE_TYPES` (all 18 types have ≥1 catalog entry). Per this project's established house precedent (see e.g. `auto-dash-r28`, `auto-native-r24` DECISIONs), the outer task's "2 consecutive rounds" is satisfied by running the full §0-§7 skill cycle as two independent top-level invocations, each computing its own round-budget fresh — not by a single invocation's internal N.

Today (2026-12-28) is **Monday (UTC)**. Per SKILL.md §0's fixed weekly native cadence ("N=1이면 그날은 native 한 라운드만 돈다"), this round's target is forced to **native**.

Agent-tool availability confirmed present (§0-0, not a self-judged round): 3 independent `general-purpose` subagents dispatched for GENERATE (mutually blind, worked only on their own candidate directory), 3 independent `general-purpose` subagents dispatched for JUDGE (mutually blind, no cross-reading).

Round number: `auto-native-r79` (max existing native round = r78, +1, per `vault/30-ledger/auto-ledger.jsonl`).

Reassign-queue check: `vault/00-principles/reassign-queue.md` "대기 중" has 0 active native-target items (only one dash-target item, #34, unrelated) → no reassignment slot consumed; all 3 candidates free-generated.

Native variety note (per `auto-native-r78` precedent): `tokens.ts` fixes theme/accent/face (pure white bg + single indigo accent + no display-face choice) regardless of round — `catalog-variety.mjs` does not track a native diversity axis. The `variety` ledger field below records the fixed token values, not an orchestration choice.

`native/` npm install run fresh this session (first native round this clone/session).

## S1 — RETRIEVE

- BRIEF: `native/GENERATION.md` (full, §1-8) + `native/src/tokens.ts` (full) — read in full by orchestrator and handed to each designer as excerpted directives, not just a path.
- `vault/20-catalog/ux-guidelines.catalog.md` "## Native / Mobile" section — consumed into designer prompts (touch-target floor, hover-absence, SafeArea, FlatList virtualization, native a11y idioms, gesture affordance, determinism/no-emoji).
- `reassign-queue.md` "대기 중" — 0 native items pending (see S0).
- `native-deltas-provisional.jsonl` — last 6 entries read in full and distilled into mandatory designer directives:
  1. `tokens.color.accentBg` is documented inline as selection/emphasis-only, never a flood color — yet independently violated by a majority (2/3) of a recent round's designers anyway; explicitly warned against.
  2. RN's `onLayout.y` is immediate-parent-relative, not ScrollView-relative — any "jump to field" helper must either walk up accumulating each ancestor's offset or use `measureLayout` against the real scroll node.
  3. Any screen offering multiple discrete preset/shortcut values must have those presets' outputs actually hand-verified distinct against real sample data (silent no-op presets have shipped undetected before).
  4. Any confirmation/completion copy's claims must be traced against the actual state-update code — a UI-only boolean flip while the claimed data/list stays unmodified is a real, previously-shipped, machine-undetectable bug class.
  5. Full-archive dedup grep must include the designer's own planned constant/helper names (code-surface-level convergence), not just domain keywords — class-level structural duplicates (same doctrine, different domain words) have slipped past domain-only grep before.
  6. One live region at a time; no `accessible={true}` on wrappers with nested interactive children; no `accessibilityHint` promising unperformed actions.
- Pre-assignment dedup: orchestrator pre-checked 3 candidate starting domains against the full `native/src/evolve/` + production archive before assigning them (grep for exact and adjacent keyword sets) to reduce the risk of assigning an already-exhausted domain; each designer was additionally required to independently re-verify and pivot if they found a true duplicate.

## S2 — GENERATE

3 independent, mutually-blind `general-purpose` subagents, each given the full brief excerpts above + a distinct starting domain (chosen by the orchestrator to span genuinely fresh mechanics, avoiding the heavily-mined finance/payout/appeal/moderation space of recent rounds r69-r78):

- **a — Request a Replacement Part** (`ReplacementPartRequestScreen`): buyer flags one or more specific missing/damaged components from a delivered order's parts checklist and sends one combined replacement request, instead of returning the whole item. Selection-count-derived contextual bottom bar (own key names, not reused from the ~14 other catalog screens using this shape).
- **b — Pair Your Barcode Scanner** (`PairBarcodeScannerScreen`, **winner**): Bluetooth handheld barcode-scanner device-pairing flow for bulk listing intake — discover → connect → test-scan-confirm → ready/disconnect state machine. Genuinely novel mechanic for this catalog (hardware/peripheral pairing), not a disguised finance/moderation/appeal screen.
- **c — Convert to a Business Seller Account** (`ConvertToBusinessSellerScreen`): individual→business seller account-type conversion, eligibility-gated (account standing/identity/age/no minimum sales required), with a before/after fee-schedule comparison table and an irreversible two-button confirm-in-place final step. Explicitly differentiated from `r76/a` (Submit Seller Tax Withholding Information) by terminal vs. repeatable state and by a correct `measureLayout`-based scroll-to-field fix (avoiding the documented `onLayout` undershoot bug).

All 3 designers self-registered in `native/src/screens.ts` + `native/screens.json` under slugs `evolve-r79-{a,b,c}` — concurrent edits from independent subagents landed correctly with no lost/corrupted entries (verified by grep post-hoc).

Candidate concept + brief-gaps reports: `candidates/a.md`, `candidates/b.md`, `candidates/c.md`.

## S3 — HARD GATE

Freeze hash (pre-gate, all 3 candidates' source concatenated): `7ce6142f6dd4222feb684fb6afd8e54e574ce630`

`node scripts/gate.mjs --target native --screens evolve-r79-a evolve-r79-b evolve-r79-c`

1st attempt: **fail**. `evolve-r79-b/tsc` — 2 errors (`data.ts:68,76`, `TS2741`: `connectOutcome` required but missing on two `isCompatible:false` device literals). Per the `blockedBy` rule, candidates a and c's `export/render/iframe` steps were blocked by b's global-tsc failure and did **not** consume their own 1-fix budget — only b's own tsc error counted as its 1-fix.

**1-fix applied** (orchestrator, rule-violation-only per §3-1): widened `connectOutcome` from required to optional in `NearbyDevice` (`native/src/evolve/r79/b/data.ts`) — the field was already only ever read behind an `isCompatible`-gated branch, so no ranking-relevant behavior changed, pure type-narrowing.

2nd attempt (final): **12/12 pass**, 0 violations. Full table in `SCORES.md`.

## S4 — JUDGE

Screenshots: `EXPO_PUBLIC_SCREEN=evolve-r79-<v> npx expo export --platform web --output-dir dist --clear` → `npx serve dist -l 8091` → `npx playwright screenshot --viewport-size=<390|768>,844 http://localhost:8091/ shots/<v>-<w>.png`, sequentially per candidate (export bakes in `EXPO_PUBLIC_SCREEN` at build time, so dist had to be re-exported between candidates). All 6 frames confirmed non-blank by visual inspection (real rendered UI, not white/crashed pages).

3 independent `general-purpose` subagents dispatched as judges (lens1=DNA/a11y compliance, lens2=mobile-app completeness/logic-correctness, lens3=screen-type differentiation/full-archive dedup), each given: GENERATION.md + tokens.ts, full source of all 3 candidates, all 6 screenshots (2 widths × 3 candidates, within the "3-4 frames per candidate" budget), and lens-specific instructions distilled from this project's accumulated curation-criteria (copy-vs-state honesty tracing, onLayout pitfall, preset no-op check, accentBg-flood anti-pattern, independent re-grep rather than trusting designers' self-reported dedup). None read each other's output.

**Result: unanimous 3-0 for b (Pair Your Barcode Scanner).**

- **Lens 1 (DNA/a11y)**: 1st b, 2nd a, 3rd c. All 3 compliant on hard-gate-level items (tokens, determinism, no emoji/Korean, accentBg correctly scoped, one live region, truthful hints). Ranking turned on finer RN-idiom discipline: b's live region is unconditionally-mounted (most robust possible single-live-region satisfaction) and its `Done` gate is doubly-checked in both UI and handler; a deviates from "list→FlatList" for its static checklist rows (justified — avoids nested-VirtualizedList — but still a literal departure); c nests three `scrollEnabled={false}` FlatLists inside one ScrollView, which triggers RN's nested-VirtualizedList warning regardless of `scrollEnabled`, a real (if minor) RN-idiom violation unique to c.
- **Lens 2 (mobile completeness/logic)**: 1st b, 2nd a, 3rd c. All 3 passed every logic-trace check (no copy/state mismatch, no gating bypass, no preset no-op — not applicable to any of the three as built). b wins on native-grade polish breadth: most complete press-feedback coverage (every interactive element across every phase uses `({pressed}) => …`), a real multi-phase async hardware-simulation state machine with no race conditions. a has partial press-feedback coverage (chips/stepper lack it) and the same FlatList-vs-`.map()` nit as lens 1. c has the richest domain logic (correctly solves the exact onLayout bug the brief warns about) but has **zero** press-feedback styling anywhere, including on its single irreversible "Confirm conversion" button — the most consequential native-polish gap found — plus a visual craft defect (hand-built checkmark glyph renders as an upward chevron in both screenshots, confirmed in `c-390.png`/`c-768.png`).
- **Lens 3 (differentiation)**: 1st b, 2nd c, 3rd a. No domain, structural, or code-surface duplicate found for any candidate (each independently re-grepped against the full archive with both domain and structural/own-identifier search terms, not trusting the designers' self-reports). b introduces a genuinely new interaction class (hardware/peripheral pairing) with no precedent anywhere in ~56 prior rounds + 25 production screens. c's domain is new but recombines several already-well-established archetype shapes (eligibility-gated form, destructive confirm-in-place, jump-to-field, before/after comparison table). a's domain is new but its mechanism (selection-count-derived bar + submit-appends-to-history-list) is the single most reused band-shape in the whole catalog (19 prior files share the `selectedCount > 0` idiom) — differentiation carried by domain dressing more than mechanism.

Aggregate: **b wins 3-0 (unanimous)** on both brief-compliance and differentiation lenses simultaneously — no tie-break rule needed.

Self-reported uncovered scope (all 3 judges): none ran `tsc`/gate themselves (took "already passed" as given, correctly); none tested live interaction/gesture behavior (static source trace only); lens 3 could not grep rounds below r23 (do not exist in this checkout — archive starts at r23, confirmed, not a gap); lens1/lens2 did not visually inspect the non-default-state screens (connecting/failed/confirming/sent states) beyond source-code tracing, since only scroll-0 default-state frames were captured.

## S5 — LEARN

Delta appended to `vault/00-principles/native-deltas-provisional.jsonl` (see command below) — see entry text for full detail. Summary: a `FlatList` wrapped with `scrollEnabled={false}` around a short fixed-length list, nested inside a `ScrollView`, technically satisfies GENERATION.md §1's literal "list → FlatList, not `.map()`" rule but (a) provides zero actual virtualization benefit since scrolling is disabled, and (b) still triggers React Native's "VirtualizedLists should never be nested inside plain ScrollViews with the same orientation" structural warning, which fires on component type regardless of the `scrollEnabled` prop. Observed independently in 2 of 3 candidates this round (a's static component checklist used `.map()` instead — correctly avoiding this — while c used the FlatList+scrollEnabled=false pattern in three separate places).

## S6 — 지식 정제 게이트

- Clustering: this round's only new delta (FlatList/scrollEnabled nesting) does not cluster with or supersede any existing entry in `native-deltas-provisional.jsonl` — checked via grep for `scrollEnabled`/`nested`/`VirtualizedList` across the file, no prior hits. Stays **L1** (single round; the project's L2 bar requires reproduction across 2+ *rounds*, not 2 candidates within one round — observing it twice in the same round's sibling candidates does not itself clear that bar).
- No conflicting delta pairs identified this round (all 3 judges' findings were consistent with each other and with existing canon — no cross-judge contradiction requiring adjudication).
- **Forced question raised** (meta-criteria does not currently resolve this): `GENERATION.md` §1 says "리스트 → `FlatList`(`.map()` 대신 data/renderItem)" without qualifying list length/independent-scroll-need — this round's split designer behavior (candidate a correctly judged its short fixed checklist didn't need virtualization and used `.map()`; candidate c instead wrapped three similar short fixed lists in non-scrolling FlatLists, which both lenses flagged as idiom debt) suggests the brief's literal wording may be over-broad for short, non-independently-scrolling lists nested in a larger ScrollView. Logged to `questions-queue.md` as **Q89** below rather than resolved unilaterally by this autonomous round, per convention (brief-text changes are not this round's authority).

## S7 — Record + commit

- `auto-ledger.jsonl` entry appended: target=native, round=auto-native-r79, date=2026-12-28, winner=b, no_winner=false, hardgate={tsc, export, render, iframe: all pass after 1 candidate 1-fix}, judges={lens1:b, lens2:b, lens3:b}, variety={theme:"fixed-white", accent:"indigo-600", face:"n/a (native has no display-face axis)"}.
- `vault/index.md` "세대 기록" section updated with a link to this DECISION.
- No canon files modified (`native/GENERATION.md`, `native/src/tokens.ts`, `/dash` gallery, `/v1-v5` all untouched). `jsonl` append-only, confirmed (no existing lines edited, only appended).
- Commit + push to `evolve/dash`.
