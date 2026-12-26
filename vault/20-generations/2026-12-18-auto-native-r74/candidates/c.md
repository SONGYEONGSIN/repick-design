# r74/c — Merge Saved Search Alerts

**Concept (one line):** A buyer's fixed list of saved search alerts, where two genuinely
overlap ("Vintage leather jackets" under $200 and "Leather jackets, any brand" under $250,
sharing the "leather jacket" keyword with one price ceiling nested inside the other) — multi-select
rows via `FlatList` + a selectedCount-derived bottom contextual bar to merge 2+ of them into one.

**Representative heading text (for `validate.sh`):** `Merge Saved Search Alerts`

Files: `native/src/evolve/r74/c/MergeSavedSearchesScreen.tsx`, `native/src/evolve/r74/c/data.ts`.

## Archive grep performed

Ran `Grep` across `native/src/` (recursive, case-insensitive) for
`SavedSearch|saved.search|SearchAlert|PriceDropAlert|merge.*search|overlap`, plus a direct
grep of `native/screens.json` for the same terms (no matches there — these candidates aren't
registered yet, consistent with other in-flight `evolve/` rounds).

Hits in `native/src/`, and what I read to confirm differentiation:

- **`native/src/evolve/r25/c/SavedSearchManagerScreen.tsx`** (read in full). This is the prior
  "SavedSearchManagerScreen" the brief warned about. It's a *general* standing-search manager:
  select any number of rows, then Pause/Resume (enabled only when the selection's pause-state
  isn't mixed), Merge (enabled only when `selectedCount === 2` and the pair shares a category),
  or Delete (which hands off to a native-Alert-free confirm step inside the same dock, then a
  post-delete Undo row). Merge is one of four bulk actions bolted onto a dock whose main job is
  pause/delete bookkeeping — it is not a screen *about* merging. My screen has no pause, no
  delete, no undo row at all; its only action is merge, it allows merging any 2+ rows rather than
  capping at exactly 2 same-category items, and the bar's hint/readout text is computed from
  shared keywords + widest price ceiling rather than a category match. I deliberately avoided
  its style-key names (`dock`, `dockMode`, `SelectionDock`, `pendingUndo`, `RecoveryRow`,
  `mixedPauseState`, etc.) and its hint copy, per the GENERATION.md §3 code-surface-literalism
  note I found while reading the file (see below).
- **`native/src/evolve/r31/c/PriceDropAlertSettingsScreen.tsx`** (read in full) and
  **`native/src/evolve/r56/b/PriceDropAlertSettingsScreen.tsx`** (read in full) — both prior
  "PriceDropAlertSettingsScreen" rounds. Neither has a selection/multi-select interaction or a
  merge concept at all. `r31/c` is a per-item threshold form (percent/price stepper) with no
  bottom band whatsoever. `r56/b` has a bottom band, but it's dirty-vs-baseline (form-draft
  `draftMatchesBaseline`) driven, not selection-count driven — a different band form entirely,
  about saving edited settings, not about picking multiple rows to combine. Confirmed this
  screen shares no mechanism, domain, or code surface with either.
- **`native/src/evolve/r58/a/SearchPresetPriorityScreen.tsx`**, **`r52/a/FlashDropRaffleScreen.tsx`**,
  **`r41/c/data.ts`**, **`r28/b/data.ts`**, **`ActiveSessionsScreen.tsx`**,
  **`notifications/data.ts`**, **`meetup-time/MeetupSlotGridScreen.tsx`**, **`account/data.ts`**
  — these matched only on loose substrings (e.g. "search", "alert" inside unrelated option/copy
  text) and are unrelated domains; skimmed filenames/content enough to confirm no overlap with
  merge-of-saved-searches.
- Also noticed, while reading `r25/c`, its own header comment cites `GENERATION.md` §3's
  code-surface-literalism rule directly (line 38 of `GENERATION.md`): "형태를 맞게 골라도 코드
  표면까지 닮으면 진다" — choosing the right band *form* isn't enough if the code surface
  (style-key name sets, hint copy) literally matches a prior screen using the same form for a
  different domain. I used that as the explicit bar for naming my own style keys (`bar`,
  `barTopRow`, `barClear`, `barStatus`, `barOverlap`, `mergeButton`, `selectionStatusText`,
  `overlapReadout`, `confirmationText`, `suggestionBanner`/`suggestionPill`) — none reused from
  `r25/c`'s `dock*`/`pendingUndo`/`liveMessage` set, and the hint strings ("choose at least one
  more to merge", "ready to merge") are new wording, not lifted from any found screen.

No existing screen (registered or in `evolve/`) is specifically about *merging two or more
overlapping saved searches* with a selection bar whose presence/copy is literally a function of
`selectedCount` (0 absent / 1 = hint-only / 2+ = real action). Proceeded under the original name
`MergeSavedSearchesScreen.tsx` since no true duplicate exists.

## Brief gaps

Things the brief left to my judgment, and what I decided:

1. **Exact saved-search set (7 items) and which pair overlaps.** Decided: used the brief's own
   example pair verbatim as the two rows that overlap — "Vintage leather jackets" (`leather
   jacket`, `vintage` keywords, $200 ceiling) and "Leather jackets, any brand" (`leather jacket`,
   `any brand` keywords, $250 ceiling). Overlap is grounded two ways at once: a literally shared
   keyword token (`"leather jacket"` appears in both `keywords` arrays, checked by
   `sharedKeywordsAcross`) and a strictly nested price ceiling ($200 ⊂ $250). The other five rows
   (Nike sneakers, mid-century desk chairs, lightweight strollers, jazz vinyl, denim jackets size
   M) were picked to be clearly non-overlapping with each other and with the pair, so the
   suggestion banner's claim ("these two overlap") reads as true by contrast with the rest of the
   list, not just asserted.

2. **How "merge" actually computes a result when 2+ arbitrary rows are picked (not just the
   designated pair).** The brief only required the bar's presence/copy to be selectedCount-
   derived; it didn't specify what pressing Merge produces for an arbitrary (possibly
   non-overlapping) selection. Decided: `buildMergedAlert` takes the union of keywords, the widest
   (most inclusive) price ceiling, a shared condition label if all selected rows agree or "Any
   condition" otherwise, and a deterministic "estimated" match count (the max across the selected
   rows, labeled as a floor rather than an exact sum, to avoid implying double-counted precision
   from fixed dummy data). The bottom bar's overlap readout (`overlapReadout`) is computed live
   from whatever is actually selected — if the user selects two non-overlapping rows, it says so
   plainly ("No shared keyword across this set...") rather than pretending there's always a
   found overlap. This keeps the Merge action "real" at 2+ per the brief, without fabricating a
   false justification for arbitrary selections.

3. **hitSlop numbers.** Most interactive controls (`row`, `barClear`, `mergeButton`) were given
   `minHeight: 44` directly, so no `hitSlop` was needed — their visual box already meets 44pt and
   padding a short label out to a fixed height felt more honest than inflating the tap target
   around a visually tiny control. The one control intentionally kept visually small — the
   "Select both" pill in the suggestion banner (`paddingVertical: 4` around a ~16pt line → ~24pt
   visual height, width well over 44pt from its label) — got a computed `hitSlop`: `(44 - 24) / 2
   = 10` top/bottom, `0` left/right since width already clears 44. That arithmetic is in a code
   comment next to `SUGGESTION_PILL_HIT_SLOP` in the screen file.

4. **Where the post-merge confirmation lives.** The brief said a bottom "undo" overlay is
   mutually exclusive with the selection bar, and suggested a separate screen-level state (e.g. a
   confirmation banner) instead. Decided: a plain success-styled banner (`tokens.color.successBg`
   /`successBorder`/`success`) rendered inside the `FlatList`'s `ListHeaderComponent`, i.e. at the
   top of the screen, not the bottom — so it can never compete with or be confused with the
   bottom bar, and it's driven by its own `confirmationText` state, independent of
   `selectedCount`. Selecting anything new clears it.

5. **Row accessibility shape.** Followed the pattern already used by `r25/c` (and consistent with
   the brief's own nested-checkbox warning): the entire row is a single `Pressable` with
   `accessibilityRole="checkbox"` — there is no separate inner Pressable checkbox nested inside a
   non-interactive wrapper, so the "don't set `accessible={true}` on a row that contains its own
   nested selectable control" pitfall doesn't apply here (there's only one leaf control per row,
   not two).
