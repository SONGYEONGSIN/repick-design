# Candidate c — repick: "Secondhand that actually fits"

## Concept

A trustworthy-minimalist, true-light landing page for **repick**, framed around a single
mechanism: a genuine two-key branching quiz nested inside the hero. Step 1 asks "What are you
shopping for?" with four category options (Clothing & style / Tech & electronics / Home & living
/ Rare & collectible). The category picked swaps in an entirely different step-2 QUESTION and
option set — clothing gets a fit-preference question, electronics gets a budget-ceiling question,
home gets a vibe question, collectibles gets an authenticity-preference question — not just
different labels on the same question. The (step1, step2) pair then indexes a 4×3 = 12-cell
lookup table (`RESULTS` in `data.ts`), where every cell owns its own two sample items, match
percentages, condition grades, discounts, and — critically — its own reasoning sentence that
names both answers explicitly (e.g. "Clothing plus statement vintage relaxes the condition floor
on purpose… but keeps the authenticity check strict"). Flipping either answer changes which cell
is read; there is no shared fallback. That same lifted `(step1, step2)` state is read again, live,
in the closing CTA section (`ClosingCta`), which shows a real top-match echo once answered and a
plain "take the quiz above" placeholder before that — not a hardcoded phrase.

**Decision table (abbreviated):**
| Step 1 | Step 2 options | Example result label |
|---|---|---|
| Clothing & style | True-to-size basics / Statement vintage / Designer archive | "Wardrobe staples, verified in your size" / "Vintage with proven character" / "Archive pieces, fully authenticated" |
| Tech & electronics | Under $200 / $200–$600 / $600+ | "Dependable tech under $200" / "Verified mid-range tech" / "Flagship tech, fully diagnosed" |
| Home & living | Minimal & functional / Warm & vintage / Statement piece | "Clean-lined, functional pieces" / "Lived-in character pieces" / "Pieces built to stand out" |
| Rare & collectible | Provenance documents / Seller verification / Expert-graded only | "Paper-trail verified rarities" / "Top listings from verified sellers" / "Independently graded, top-tier only" |

Focus management: each of the three panels (step 1 / step 2 / result) has its own heading with
`tabIndex={-1}`; a `useEffect` keyed on `phase` moves focus to the new heading after the first
render and sets a single `aria-live="polite"` status message in the same effect (after DOM
commit), so there's no double-announce or stale read. `AnimatePresence mode="wait"` handles the
slide transition; `useReducedMotion()` collapses it to a near-instant, non-animated swap.

**Theme / accent / type:**
- True light theme: `#FFFFFF` / `#FAFAFA` (zinc-50) backgrounds, ink `#14120F`, one pale emerald
  tint `#F2F7F4` for the quiz result panel and the showcase filter bar — no cream/sepia anywhere.
- Accent: **emerald** (`#059669` / `#047857`), chosen deliberately over the closer-to-default
  violet and over rose/orange, because it reads naturally as "resale reduces waste" without being
  a literal leaf icon or green-washing cliché — the hue carries meaning, not just freshness-for-
  freshness's-sake. Not amber/teal/sky/indigo.
- Display face: `--font-display-wide` (Archivo Display) only, on the h1 and four section h2s.
- Exactly 3 rendered weights: 400 / 600 / 800 (verified via `grep -onE "font-(thin|...)"` across
  every file in the route — only `font-normal`, `font-semibold`, `font-extrabold` appear).

**Contrast math actually computed (Node script, sRGB→linear→WCAG luminance, not estimated):**
- `ACCENT` `#059669` vs white: **3.768:1** — clears only the 3:1 large-text/non-text floor. Used
  for: step-dot fill (non-text UI bar), large stat figures (26–30px), oversized accent numerals.
  Never used for small text.
- `ACCENT` vs ink `#14120F`: **4.962:1** — clears 4.5:1 too, verified but left unused (see
  `ON_ACCENT_TEXT_LARGE` in `tokens.ts`) since no ink-on-accent chip ended up needed.
- `ACCENT_SMALL` `#047857` vs white: **5.484:1** — clears 4.5:1 small-text floor. Used for every
  small text/icon/link/focus-ring/badge-text use (match-% badge fill, eyebrow color, icons).
- White vs `ACCENT_SMALL` fill: **5.484:1** (symmetric) — white text on the emerald-700 pill/
  button is the verified safe choice at small sizes.
- `ACCENT_SMALL` vs ink: **3.409:1** — only the 3:1 floor, so never used as accent-text directly
  on the ink color (not needed anywhere in this build).
- Muted text floor: zinc-500 `#71717A` vs white **4.833:1** (body/caption text at rest); on the
  one tinted surface (`#F2F7F4`) zinc-500 drops to **4.461:1** (fails by a hair) so the quiz
  result reasoning line and the showcase filter bar's secondary text step up to zinc-600
  `#52525B`, which holds **7.136:1** there. This exact floor-stepping rule is also why the
  `OptionButton` description text gets `group-hover:text-zinc-600` — its background tints to
  `#F2F7F4` on hover, and without the upgrade the hover state alone would drop under 4.5:1
  (state-branch contrast).
- Error/success copy: red-700 `#B91C1C` vs white/`#FAFAFA` **6.470 / 6.199:1**; success text
  reuses `ACCENT_SMALL` (5.484:1). Input border bumped to zinc-500 (**4.833:1**, clears the 3:1
  non-text-UI floor) after the original zinc-300 (**1.478:1**) was caught in review.

**Line-length math, using the required 0.44em/char constant (not `ch`):**
`chars = container_px / (0.44 × font_px)`. Six real combinations from the shipped code:
- Hero subhead, 17px, `max-w-[460px]`: 460 / (0.44×17=7.48) = **61.5 chars**.
- Quiz result reasoning, 14px, `max-w-[300px]`: 300 / 6.16 = **48.7 chars**.
- Showcase intro, 16px, `max-w-[480px]`: 480 / 7.04 = **68.2 chars**.
- Value-pillar body, 14px, `max-w-[240px]`: 240 / 6.16 = **39.0 chars**.
- Social-proof quote, 15px, `max-w-[460px]`: 460 / 6.6 = **69.7 chars**.
- Closing CTA subhead, 16px, `max-w-[440px]`: 440 / 7.04 = **62.5 chars**.
All six sit under the 75-char hard ceiling, most clustered near the ~70-char target. (First draft
had the social-proof quote at 500px against an 18px assumption that didn't match the shipped
15px — caught and recomputed to 460px/69.7 chars during review.)

**Completeness vs. Linear/Stripe/Vercel-level references:** persistent sticky header with real nav
+ CTA; hero with asymmetric 7/5 grid and the quiz genuinely nested inside it; value-split (3
pillars with inline stat figures); secondary product-preview grid with a real category filter
(re-slices the same data the quiz draws from); social proof with a stat row + 3 testimonials;
closing CTA with a live quiz echo + validated email-capture form; footer with secondary nav. Four
real interactions: the quiz itself, scroll-triggered `Reveal` entrances (CSS/`framer-motion`
`whileInView`, `motion-reduce`-gated), the showcase category filter, and the closing-CTA email
form with inline validation states. What's missing relative to a true production site: real
backend wiring (the quiz/email form are client-only, as expected for a static marketing build),
and a few secondary pages (pricing, seller onboarding) that this brief's scope doesn't call for.

## 브리프에 없던 것

1. **Eyebrow/caption visual idiom** — ① Brief only fixes the tracking values (0.28em / 0.16em /
   0.12em), not the surrounding size/weight/case. ② Decided: the hero's true eyebrow ("AI-matched
   resale") is sentence case at 13px/600, preceded by a small filled square dot instead of an
   uppercase transform; section kickers ("Browse matches", "Why people trust it") are also
   sentence-case at 13px/0.16em (the "caption" tier). ③ A prior round's convergence-risk note
   named the identical `text-xs + font-semibold + uppercase` combo as something all 3 designers
   defaulted to independently — this route deliberately drops the uppercase transform to diverge.

2. **Step-progress visual motif** — ① The brief explicitly flags oversized ghost-numeral step
   markers as an unprompted convergence risk. ② Decided: three small horizontal dash/dots
   (`StepDots`) using plain `ACCENT` fill vs. a neutral gray, with an `aria-hidden` decorative
   role and a `sr-only` text label for the actual current-step name. ③ Avoids the ghost-numeral
   trap entirely while still giving a lightweight sense of progress; the dots are a non-text UI
   element so only the 3:1 floor applies, and `ACCENT` (3.768:1) clears it.

3. **Decorative quote glyph vs. ghost numeral for social proof** — ① Brief allows "ghost numerals
   + figure captions + quote marks" as one valid editorial-density approach but warns specifically
   against oversized ghost numerals. ② Decided: a single oversized (`34px`) quote-mark glyph per
   testimonial, `aria-hidden`, zinc-300 — not a numeral. ③ Keeps the editorial density beat without
   reproducing the named failure mode.

4. **Brand/campaign framing** — ① Brief allows using "repick" directly or inventing a sub-brand.
   ② Decided: use "repick" directly, no sub-brand, with the tagline "Secondhand that actually
   fits." ③ The product's own name already frames the AI re-matching mechanic ("re-pick") well
   enough that a separate campaign name would add naming surface without adding clarity.

5. **Quiz option control type** — ① Brief allows "button or radio-style." ② Decided: plain native
   `<button type="button">` elements grouped under `role="group" aria-labelledby`. ③ Simpler and
   fully native-keyboard-correct (Tab + Enter/Space) without needing a hand-rolled roving-tabindex
   ARIA radiogroup, while still satisfying "never a clickable `<div>` with no semantic role."

6. **4th required interaction** — ① Brief lists "a form/contact capture, or a toggle" as one
   example 4th interaction. ② Decided: a validated email-capture form in the closing CTA
   (`EmailCapture`), with inline error/success states via a single `aria-live="polite"` status
   paragraph. ③ Doubles as a believable conversion mechanism for a resale marketplace (weekly
   matched picks by email) rather than a throwaway toggle with no product rationale.

7. **AI match-reasoning tags as a distinct badge type** — ① Brief's beat #2 names "AI match-
   reasoning tags" as one of four badge types, separate from grade/verified/discount, but doesn't
   specify their form. ② Decided: two short tags per item (`matchTags`, e.g. "Size-band match",
   "Low measured wear") shown as a small bulleted sub-list under a divider at the bottom of every
   `ProductCard`, distinct from the one full-sentence "why these" reasoning line shown once above
   each result/grid. ③ Keeps the per-card reasoning scannable while still giving every one of the
   24 unique items its own specific, non-generic reasoning evidence.

8. **Non-text UI contrast pass beyond the brief's literal checklist** — ① Brief's common-a11y list
   says "AA contrast" without singling out non-text UI components (WCAG 1.4.11, borders/dots/
   icons that are "required to understand content"). ② Decided to still fix two real issues found
   during self-review: the original strikethrough price color (zinc-400, 2.56:1) and the email
   input's border (zinc-300, 1.48:1) both failed even the lenient 3:1 non-text floor and were
   bumped to zinc-500 (4.83:1). ③ Treated as in-scope because the brief's a11y section says these
   are "the same hard rules as any page type in this repo," and a visibly broken discount/price
   comparison is exactly the kind of thing a resale marketplace's conversion argument depends on.

## Collision self-check

`grep -rliE "branching.quiz|quiz.funnel|2.step.quiz|personalized.result" app/src/app/landing-evolve app/src/app/"(marketing)"`
returned no matches before this route was written.

## Files

- `app/src/app/landing-evolve/r77/c/page.tsx`
- `app/src/app/landing-evolve/r77/c/landing-client.tsx`
- `app/src/app/landing-evolve/r77/c/hero.tsx`
- `app/src/app/landing-evolve/r77/c/match-finder.tsx`
- `app/src/app/landing-evolve/r77/c/product-card.tsx`
- `app/src/app/landing-evolve/r77/c/value-split.tsx`
- `app/src/app/landing-evolve/r77/c/showcase.tsx`
- `app/src/app/landing-evolve/r77/c/social-proof.tsx`
- `app/src/app/landing-evolve/r77/c/closing-cta.tsx`
- `app/src/app/landing-evolve/r77/c/frame.tsx`
- `app/src/app/landing-evolve/r77/c/reveal.tsx`
- `app/src/app/landing-evolve/r77/c/tokens.ts`
- `app/src/app/landing-evolve/r77/c/data.ts`
