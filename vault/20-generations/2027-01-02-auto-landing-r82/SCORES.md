# SCORES — auto-landing-r82

Pre-fix freeze hash: `7a0ee1d7c7a95c92a5c8e319456e6118a178eb91`
Post-1-fix freeze hash (judged state): `7641375b9d6c92318a7ee09d55188f2d14c32938`

Gate command: `CHROME_PATH=/opt/pw-browsers/chromium PW_CHROMIUM_PATH=/opt/pw-browsers/chromium PW_NO_SANDBOX=1 node scripts/gate.mjs --target web --routes /landing-evolve/r82/a /landing-evolve/r82/b /landing-evolve/r82/c`

## 1st attempt — FAILED

| gate | result |
|---|---|
| route | pass (3/3 2xx) |
| types | pass (0 errors) |
| static | **FAIL** — 6x `no-unlisted-font` in candidate b (inline `style={{fontFamily: DISPLAY_FONT}}` unverifiable by the literal-source-text checker, same known failure mode as `auto-landing-r80/a`) |
| lint | **FAIL** — 1x `react-hooks/set-state-in-effect` in candidate a (`useMounted.ts`, `useEffect(() => setMounted(true), [])`) |
| weights | pass (4 species, record-only, no threshold) |
| sweep | pass (0 overflow) |
| focus | pass (0 missing) |
| console | pass (311 msgs, 0 defects) |
| a11y | **FAIL** — candidate a only: score 96, `color-contrast` hard-fail (isolated by re-running gate per-route individually; b and c were both already 100 on the 1st attempt) |
| perf | pass (87, record-only) |

## 1-fix applied

- **Candidate a**: `ListingCard.tsx` retail-price strikethrough text and `ClosingCTA.tsx` email input placeholder both used plain (non-`dark:`-prefixed) `text-zinc-500` on an all-dark page — below the documented dark-surface floor (`zinc-400`). Bumped both to `text-zinc-400`. Separately fixed the unrelated lint error: replaced the `useEffect(() => setMounted(true), [])` mount-detection idiom in `useMounted.ts` with this repo's established `useSyncExternalStore`-based pattern (copied from `landing-evolve/r49/b/useMounted.ts`), which avoids `react-hooks/set-state-in-effect` entirely.
- **Candidate b**: replaced all 6 inline `style={{ fontFamily: DISPLAY_FONT, color: INK }}` occurrences (`ClosingCTA.tsx`, `Hero.tsx`, `ProductPreview.tsx`, `SocialProof.tsx`, `ValueSection.tsx`, `VennDevice.tsx`) with a Tailwind arbitrary-value class `[font-family:var(--font-display-grotesk)]` merged into each element's existing `className`, keeping `style={{ color: INK }}` for the non-font property. Removed the now-unused `DISPLAY_FONT` import from all 6 files.
- Candidate c: no changes needed (clean on first attempt).

## 2nd attempt — CLEAN

**All 10 gates pass, 0 violations.** a11y 100 on all three routes, perf 87-88 (record only).
