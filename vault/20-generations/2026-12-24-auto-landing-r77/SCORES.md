# auto-landing-r77 — SCORES

Hash at freeze (pre-1-fix, all 3 candidates): `63f1a9cf350c6ebded833f7306ee0f76ef74d18b`
(`cat app/src/app/landing-evolve/r77/*/*.tsx app/src/app/landing-evolve/r77/*/*.ts | shasum`)

## Candidate a — drag-to-reorder priority ranker (light/emerald/wide) — SURVIVED

1st attempt: **FAIL** — a11y 99, but `heading-order` is a promoted hard-fail audit regardless of score: `live-matches.tsx:26`'s `<h3>` ("Live matches, for your order") appeared in document order right after the page `<h1>` with no `<h2>` in between (it's nested inside Hero per the hero-containment rule, and the other sections' `<h2>`s all render later in the DOM) — a level skip.

1-fix: changed that one heading from `<h3>` to `<h2>` (same className/text, single tag change) — correct because it sits at the same structural depth as the page's other top-level section headings.

Re-gate: **PASS** — a11y 100, perf 64, all gates clean.

## Candidate b — swipe-decision card deck (light/rose/grotesk) — SURVIVED

1st attempt: **PASS** — a11y 100, perf 86, all 10 gates clean on the first try. No 1-fix needed.

Flagged during RETRIEVE/GENERATE: this device (swipe-decide deck) already exists in the catalog at `landing-evolve/r71/b` (emerald accent, now-banned `--font-display-mono`, "Keep/Pass" wording, quantitative price/savings/grade-average derived state) — the designer caught this via its own collision self-check and differentiated deliberately: different hue (rose vs emerald), different display face (grotesk vs the now-banned mono), different wording (Reject/Accept vs Keep/Pass), qualitative category/era/price-tier taste-profile vs. their quantitative tray, an added second interaction (profile-following filter chips) and a persistent header, both absent from r71/b. Flagged to judges for lens3 (differentiation) to weigh.

## Candidate c — branching 2-step quiz funnel (light/emerald/wide) — SURVIVED

1st attempt: **FAIL** — static 7 violations + lint 1 error:
- `no-unlisted-font` ×5 (`closing-cta.tsx:43`, `hero.tsx:25`, `showcase.tsx:30`, `social-proof.tsx:41`, `value-split.tsx:39`) — false-positive from the gate's regex, which can't resolve a `style={{ fontFamily: DISPLAY_FACE }}` indirection through an imported constant (the constant's actual value, `"var(--font-display-wide)"`, was already correct and whitelisted).
- `no-random-image-host` ×2 (`closing-cta.tsx:61`, `product-card.tsx:27`) — genuine violation: used `picsum.photos/seed/...` for product photos (this specific ban wasn't restated verbatim in this round's assembled designer brief, an orchestrator-side gap — noted for future rounds).
- `react-hooks/set-state-in-effect` ×1 (`match-finder.tsx:70`) — `setLiveMessage` called synchronously inside the phase-change `useEffect`.

1-fix: inlined the literal `"var(--font-display-wide)"` string at all 5 JSX call sites instead of referencing the `DISPLAY_FACE` import; replaced both picsum usages with a new deterministic `CategoryArt` component (fixed flat-color tile + fixed lucide icon per category, same container/fallback/accessible-name contract as the removed images); converted `liveMessage` from effect-set state to a `useMemo` derived value, keeping only the focus-management `.focus()` calls in the effect.

Re-gate: **PASS** — a11y 100, perf 92, all gates clean.

## Within-round diversity note (not a rule violation, recorded for the ledger)
Candidates a and c both independently chose **emerald** as their accent hue (candidate b chose rose) — an unavoidable blind-coordination miss, not a brief violation (nothing forbids two candidates sharing a hue within a round). Both computed their own independent WCAG contrast numbers for emerald rather than copying each other (a: `#059669`/`#047857`; c: `#059669`/`#047857` — coincidentally identical shade picks too, both landing on standard Tailwind emerald-600/emerald-700).

## Hard-gate summary (for ledger `hardgate` field)
- static: a/b 전원 위반 0 both attempts; c 1차 7건(`no-unlisted-font` x5 false-positive + `no-random-image-host` x2 genuine) → 1-fix → 0.
- sweep: a/b/c 전 폭 오버플로 0 (both attempts where applicable).
- lighthouse: a a11y99→100(1-fix: heading-order h3→h2)/perf64; b a11y100(1st attempt)/perf86; c a11y100(1-fix, unrelated to a11y itself — static/lint only)/perf92.
