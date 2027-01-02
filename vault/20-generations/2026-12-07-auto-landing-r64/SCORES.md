# auto-landing-r64 — SCORES

Target: landing (round 2 of this scheduled session's 2 requested rounds; round 1 was `auto-native-r68`, target drawn randomly from `{dash,landing}` after native was already used this execution). Reassign-queue: empty for landing, all 3 free exploration.

## Hard gate (`node scripts/gate.mjs --target web --routes /landing-evolve/r64/<v>`, `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium` for env-local Playwright recovery)

- **a** ("Trust Checklist Tap-Reveal"): 1st pass failed `lint` (2× `react/no-unescaped-entities`, `ValueSplit.tsx:32-33` — two bare apostrophes). 1-fix: escaped both (`&apos;`) → re-gated **10/10 clean** (a11y 100, perf 59).
- **b** ("Condition Compare Slider"): **10/10 clean on first attempt** (a11y 100, perf 86).
- **c** ("Live Auction Replay Scrub"): **10/10 clean on first attempt** (a11y 100, perf 79).

Freeze hash (`find app/src/app/landing-evolve/r64/*/*.ts* | sort | xargs cat | shasum`, computed after a's 1-fix): `9dd6e82e01a709d2670ffb160828a196e8bba716`.

## Orchestrator screenshot review — a possible hero-fold violation flagged for judge verification

Visually reviewing `c-390.png` (390×900, scroll 0): the hero's own flagship product card (Leica M6 camera) shows the photo frame and "LEICA · ELECTRONICS / Leica M6 Camera, chrome" label, but **none of the 4 required proof badges (match %/grade/verified/discount) are visible within the 390×900 viewport** — the frame cuts off right at the item title. By `c-390-s35.png` (35% scroll), the viewport has already moved well past the hero into the second `ProductPreview` card ("Wool Field Coat") with its own badges fully visible. This is the exact machine-adjacent rule `design-principles.md` §Landing-구조-기본형-1 calls out as a repeat judge-stage elimination cause (`auto-landing-r16`: 2 of 3 candidates failed this identically, by putting the badges below the hero's own immediate render). Not re-dispatched for a pre-judgment fix — this call belongs to judge lens 1 (brief/DNA compliance), per this skill's doctrine that only confirmed, judge-found rule violations get a narrow §3-1 post-judgment fix, never a preemptive one. Flagged here so lens 1 checks it directly rather than missing it, and so the finding is traceable regardless of how lens 1 rules. `a` and `b` were both visually confirmed by the orchestrator to show all 4 badges within the 390×900 fold.

## Candidates

- **a — "Trust Checklist Tap-Reveal"**: 5-item vertical, order-independent tap-to-reveal trust checklist; each tap adds 20 points to a live trust score and flips one of 5 real listings from "Protection pending" to "Protected." Dark/violet (`#6E56CF` default), no display face (Inter/system only — an explicitly valid brief choice). Closing CTA branches on actual score reached (0/partial/100), never a hardcoded number.
- **b — "Condition Compare Slider"**: continuous single-axis drag divider over a seller-photo/repick-inspection-photo pair of the same jacket; drag position is a pure function driving a live Condition Match score, grade badge, and adjusted price. Dark/violet (default accent), keyboard-operable via a native `<input type="range">` under a styled overlay. Closing CTA quotes the exact score the visitor left the divider at.
- **c — "Live Auction Replay Scrub"**: continuous drag scrub (native range input) stepping between 5 fixed, pre-recorded bid events of one past auction (not a smooth interpolation) — price/bidder-count/status snap to each event. Dark/violet (default accent). Closing CTA quotes back whichever event the visitor left the scrub at. **Possible hero-fold violation — see above.**

## Judge panel result

3 blind lenses, 2:1 for **a** (lens1=a›b›c, lens2=b›c›a, lens3=a›c›b — a holds 2 first-place votes, not a complete tie). Full reasoning in DECISION.md §4. Key findings: c confirmed to fail the 390px hero-fold rule (lens1); a has a missing-space typo bug and no brand lockup (lens2); b has a near-literal code-surface collision with `r62/c/conditionBlend.ts`'s `getDiscountPercent` (lens3). Winner: **a — "Trust Checklist Tap-Reveal."**

## Brief-gaps reports
See `candidates/a.md`, `candidates/b.md`, `candidates/c.md`. (Note: `a.md` was initially miswritten to `app/vault/...` by its designer subagent — moved to the correct path before judging; see DECISION.md.)

## Variety note
All 3 candidates independently kept the default dark theme + default `#6E56CF` violet accent + no/Inter display face (a) or default accent on dark (b, c) — i.e. **zero variety across the 3 candidates on all 3 axes this round** (theme/accent/face all identical). `catalog-variety.mjs`'s cross-target banList (last 3 ledger entries at RETRIEVE time) returned empty (`theme:[]`, `accent:[]`, `face:[]` — the two most recent native entries carry no variety field, diluting the window), so nothing was technically banned, but this is worth flagging explicitly: the designer prompts in this round did not carry an explicit per-candidate theme/accent/face assignment instruction (an omission on the orchestrator's part, not the designers'), and all 3 defaulted to the same safe choice. Recorded here rather than silently passed over, per this catalog's "measure the axis, don't just report the number" discipline — not escalated to a questions-queue entry this round (single-instance, proportionate; if it reproduces, that's the trigger).
