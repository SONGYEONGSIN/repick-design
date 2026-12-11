# Candidate c — Live Auction Replay Scrub

A single native-range scrub, shared by the Hero and the Value section, drags through five fixed, pre-recorded bid events of one real past repick auction (a Leica M6 camera) — price, bidder count, and status snap between those five rows rather than interpolating, and the closing CTA quotes back whichever event the visitor last left the scrub at.

## Brief gaps

**Accent: kept the default, no new contrast math needed.** Used `#6E56CF` unchanged, so I reused the ratios already recorded in `vault/00-principles/design-principles.md` rather than computing fresh ones: vs `#0B0B0F` → 3.73:1 (large text/fills/borders/bars only); tint `#B6A6F0` vs `#0B0B0F` → 9.1:1 (small text/icons/focus rings); white on `#6E56CF` fill → 5.39:1 (small text on fill); ink `#0B0B0F` on `#6E56CF` fill → 3.64:1 (large text/non-text fill only). Applied literally: every small-text/caption color in the page is `#A1A1AA` or the tint, never the base hex at small size; the one `#6E56CF`-filled badge/button pair always carries white text (small, ≤19px).

**Decorative-vs-real-text contrast slip, caught and fixed before shipping.** First draft used `#71717A` (zinc-500, ~4.1:1 vs `#0B0B0F`) for several pieces of *real* small text (inactive scrub tick labels, testimonial role captions, the "Why this matters" caption) — that hex is only safe for `aria-hidden` decorative glyphs (≥3:1 floor), not AA body-size text (4.5:1 floor). Replaced all of those with `#A1A1AA` (7.66:1). The one legitimate `aria-hidden` ghost numeral (`SectionFolio`) and the quote-mark glyph correctly stayed on zinc-500, since they're decorative and ≥24px-equivalent/bold.

**Body-width px calculation.** Pretendard mixed-body average advance = 0.44em; chars/line = container_px ÷ (0.44 × font_px). Targeted ~68–70 chars (under the 75 hard ceiling, with slack): 16px body → 480px container (480 ÷ 7.04 ≈ 68.2 chars); 14px body → 430px container (430 ÷ 6.16 ≈ 69.8 chars). Did not use `ch`. Defined once as `BODY_16`/`BODY_14` in `ui.tsx` and reused everywhere a paragraph appears.

**The fixed bid-event array (the brief's own worked example, adapted to my item/numbers).** Five discrete rows in `data.ts`, `BID_EVENTS`, each `{status, time, price, bidders, note}`:
0. Opening bid · 7 days left · $420 · 0 bidders
1. Early interest · 4 days left · $540 · 4 bidders
2. Heating up · 18 hours left · $615 · 9 bidders
3. Closing fast · final 2 minutes · $668 · 15 bidders
4. Sold · auction closed · $742 · 21 bidders
repick's pre-auction estimate for this item is fixed at $560, so the close reads as "+32% above estimate" — computed by `estimateDeltaPct()`, never hardcoded at the usage site. Default scrub position is index 4 (Sold), so first paint shows a complete, meaningful outcome rather than an empty "0 bidders" state.

**Product domain / item.** Auction subject: "Leica M6 Camera, chrome" (Electronics). Checked the catalog first (see below) and found `r25/a` had already modeled a "Leica M6" listing with a confirmed-working Unsplash photo id (`1543076447-215ad9ba6923`, reused across eight later rounds: r27/28/29/33/44/45/50/57) — reused that exact id rather than guessing a fresh unverified one, per the house pattern of preferring confirmed-working assets. Copy, condition grade, match %, and all auction data are original to this candidate; only the stock photo subject is shared. The four ProductPreview listings (sneaker/jacket/bag/sunglasses) similarly reuse photo ids already confirmed working in `r57/c`'s shipped code, with entirely new brand names, items, and prices.

**Hero vs. Value-section split of the one mechanism.** The brief's "hero contains the manipulation" and "value-3-split is the manipulation" read as the same control at two sizes, not two different widgets: `AuctionScrub` renders twice (compact in the Hero, full in the Value section) off one lifted `eventIndex` state in `LandingClient.tsx` — dragging either one moves both, and the Hero's own `AuctionItemCard` before/after badge is itself live (reads the same event), so the Hero's required four-badge proof card is not a static decoy next to the real device.

**Value "3-split" literal interpretation.** Three stat panels — Price, Bidders, Status (+ time) — each recomputed from the same `BidEvent` on every scrub change, sitting directly under the full-size scrub and its event-note live region.

**Closing-CTA persistence.** `ClosingCTA` takes the same `eventIndex` prop and renders `event.status`/`event.price`/`event.bidders`/the estimate delta straight from `eventAt(eventIndex)` — there is no literal number in that section; scrubbing to a different event before scrolling down changes exactly what the CTA quotes.

## Duplication check (mandatory first step)

Ran the required globs (`(marketing)/v6`–`v26`, `landing-evolve/r1`–`r63`) and grepped for `auction|bid|scrub|replay|timeline`. Findings:
- No prior round builds an auction/bid-history replay. `auction`/`bidder` keywords matched only two incidental, unrelated hits (`r49/a/data.ts`, `r43/b/page.tsx`) — not a bid-event mechanism.
- Several prior rounds use a discrete-event-snapping scrub for *other* domains: `r52/a` (day-indexed timeline), `r49/b` (`PlayheadScrub`, playback), `r59/b` (`FrameScrubber`, device frames), `r38/c` (`ScrubLedger`), `r54/b` (`TimelineBrush`), `r57/c` (`StageTimeline`, seller-journey stages), `r48/c` (`TimeWindowSelector`). All are structurally similar (a range input snapping across a fixed array) but none model competitive bidding/price-discovery — the concept, dataset shape (price × bidder-count × status, not day/stage/frame), and all copy here are independently written for this candidate, not adapted from any of them.
- Reused only confirmed-working **photo ids** from `r25/a` and `r57/c` (see above) — no code, copy, or data was copied.
