# auto-native-r68 / candidate c — Archived Listing Performance Digest

Concept: a seller's read-only post-mortem report for one already-ended listing — lifetime views/saves/offers, an offer-amount distribution, and the final sale price plotted against repick's estimated fair-price range — surfaced through stat tiles and the shared chart primitives, with a persistent bottom action bar ("Share Report") instead of a blocked-workflow state machine, since nothing on the screen is pending.

## Brief gaps

1. **Which concrete listing/outcome to depict.** The brief said "sold or expired/delisted" without picking one. Decided: sold, and sold *above* the fair-range estimate, so the screen could exercise `tokens.color.success` the way GENERATION.md's token comments name it ("sold above estimate") rather than leaving that token unused.

2. **How to render "final price vs. fair-price range" when neither chart primitive fits.** `BarBreakdown`/`LineChart`/`Sparkline` are bar/line charts, not range comparators. Decided to build one small bespoke range-track view (two bounds + a marker, percentages computed from fixed numbers) rather than force the comparison into a bar chart — it's a layout, not a reimplementation of either chart's rendering logic.

3. **Real content for the one action-bar button.** The brief named "Export Report"/"Share Report" as examples. Decided on "Share Report" flipping a local `shareState` to `"shared"`, with the live-region sentence stating only that local fact ("marked as shared for this listing") — per GENERATION.md §4's explicit warning against claiming a clipboard/file/network effect the handler doesn't perform.

4. **Container for the headline stats.** No layout was specified beyond "stat-tile/chart-centric." Decided on a 2×2 grid (two rows of two `figureCard`s: views, saves, offers, final price) rather than a single row of four, for comfortable width on a phone-size screen — an arbitrary but common stat-grid choice, distinct from `r62/c`'s 3-up row and `r24/b`'s 2-up row.

5. **Duplication check found two near-duplicates in mechanism + rough domain**: `native/src/evolve/r62/c` (Seller Monthly Performance Digest — an aggregate month-over-month digest with a top-listings `FlatList`) and `native/src/evolve/r24/b` (Seller Sales Analytics — an aggregate period-selector dashboard). Both use the same persistent-action-bar *form* this brief calls for. Picked the distinct angle the brief itself flagged: a single ended listing's own lifetime history, no period selector, no cross-listing leaderboard — and wrote independent style-key names, copy and data shape rather than reusing either one's code surface.
