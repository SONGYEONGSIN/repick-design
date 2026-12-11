# r70/c — Listing Bundle Offer

**Output**: `native/src/evolve/r70/c/ListingBundleOfferScreen.tsx` (+ `data.ts`)
**Export**: `ListingBundleOfferScreen` (named export; also re-exported as `default`)
**Check string (gate render-check / registry heading)**: `Build a Bundle Offer`

## Concept

A seller selects 2+ of their own active listings out of a `FlatList` to fold
into a single discounted bundle listing. Each row is one `Pressable` whose
`accessibilityLabel` states the item, its price and its selection state
("selected" / "not selected" / "locked into a confirmed bundle offer") — no
wrapper-plus-nested-checkbox split, so nothing collapses under
`accessible={true}`.

Band form: selection-count-derived contextual tray (native/GENERATION.md
§3's third band form), deliberately stricter than a plain `selectedCount >
0` gate — a single item isn't a bundle, so the tray's call-to-action content
only renders once `selectedIds.size >= MIN_ITEMS_FOR_BUNDLE` (2). The tray
*container* itself is permanently mounted from first render with
`accessibilityLiveRegion="polite"` fixed on it for the screen's entire
lifetime; only its visual chrome (`dealTray` → `dealTrayOpen`) and the font
size of the one `<Text accessibilityRole="alert">` inside it
(`tallyTextCollapsed` zeroes it out, rather than unmounting the live-region
view) change across 0 / 1 / 2+ selected. There is exactly one live region on
the screen, and it is never conditionally mounted — only ever recolored/
resized.

Running totals: `quoteBundle()` in `data.ts` is a pure function of the
selected listings — combined price is the literal sum of selected prices,
the discount tier is a fixed 3-step schedule keyed by count (2→10%,
3→15%, 4+→20%), and the bundle price is that combined price times
`(1 - tier%)`, rounded down to the nearest ₩100. No `Math.random` /
`Date.now()` / bare `new Date()` anywhere.

Terminal action: "Confirm Bundle Offer" only exists once the tray is open.
Pressing it snapshots the selected listings' names and the live quote into
`confirmedBundle` *once*, locks those rows (`lockedIds`) so they stop
accepting taps, and the announced sentence switches to reading that frozen
snapshot rather than continuing to re-derive from a selection the seller
could still be changing. "Start New Bundle" clears both `confirmedBundle`
and `selectedIds` to begin again. No `accessibilityHint` promises anything
that doesn't happen — the confirm button has no hint at all (its label +
state already say what will happen), and no placeholder control exists that
could over-promise.

## Collision check

Grepped the full `native/src/` archive (not just r60–r69) for every
distinctive identifier before finishing. Found and resolved one real
collision: `native/src/evolve/r37/c/BundleDealBuilderScreen.tsx` is an
earlier attempt at this exact assigned screen concept, sharing the file/
export name `BundleDealBuilderScreen`, the heading "Bundle Deal Builder",
`MIN_BUNDLE_SIZE`, `handleCreateBundle`, the "Create Bundle" button text,
and the type name `BundleQuote`. Renamed my file, export, heading, button
copy, constant, handler and type to the `ListingBundleOffer*` /
`MIN_ITEMS_FOR_BUNDLE` / `handleConfirmBundleOffer` / "Confirm Bundle
Offer" / `BundleOfferQuote` naming used above, and re-ran the grep clean
afterward. The underlying mechanics also differ substantively from r37/c
beyond naming: r37/c shows its bar from 1 selected (with a disabled-style
"select N more" prompt) and lets the seller start unlimited repeat "bundle
drafts" without ever locking the tiles; this candidate withholds the tray's
content entirely below 2 selected (per this round's stricter band-form
spec) and treats bundle creation as a single terminal, frozen action that
locks the rows it consumes. Layout also differs (single-column `FlatList`
rows here vs. r37/c's 2-column tile grid).

Checked `relist/BulkRelistScreen.tsx` and `listing/ListingCreateScreen.tsx`
directly — no shared style-key clusters, callback names, or copy beyond
generic single-word fragments (`checkbox`/`thumb`-style primitives) that
already recur across many unrelated screens in the catalog. Checked
`evolve/r68/b/ConsolidatedShipmentRequestScreen.tsx` (closest mechanism
analog — also a selection-derived bar over a buyer's own pending
purchases): reuses the same sanctioned band *form* and the always-mounted
live-region-container technique in spirit, but all style keys
(`dealTray`/`tallyText`/`createButton`/… vs. its
`contextualBar`/`announceText`/`primaryButton`/…), callback names, and copy
are independently named, and the collapse mechanism differs (I collapse the
inner `<Text>`'s font size; r68/b collapses the outer container's height).

## Brief gaps

- The brief doesn't specify what happens to a confirmed bundle afterward
  (e.g., whether it becomes a real new listing, enters a drafts queue, or
  is purely a client-side confirmation). I treated it as a pure
  client-side, in-session confirmation with a frozen summary — there is no
  drafts list, inventory screen, or persisted bundle record, since no
  catalog screen for "my bundles" exists to hand off to and the brief's
  scope is this one screen.
- No guidance on what happens if a seller wants to *remove* a single item
  from an already-confirmed bundle (partial edit) — out of scope here;
  "Start New Bundle" is an all-or-nothing reset, which seemed the safer
  reading of "terminal single-tap action" in the task's accessibility
  rules (§6) rather than inventing a secondary edit flow.
- Discount tier boundaries (2/3/4+ items → 10/15/20%) and the fixed catalog
  of 6 seller listings are my own deterministic choices, since the task
  only specified "a believable discount tier scheme" and "realistic item
  names/prices for a seller's closet" without fixing exact numbers.
