# Candidate a — BulkListingImportScreen

One-line concept: a seller-side spreadsheet import wizard (file summary → column mapping → per-row validation with one-tap default fixes → gated submit → confirmation), built as the state-machine bottom band form.

## Dedup check

Grepped `native/src/` (production screen folders and `native/src/evolve/`) for `import|csv|bulk|spreadsheet|IntakeBatch|DraftListing` (case-insensitive). Confirmed the brief's named neighbors and read each:

- `native/src/evolve/r55/c/IntakeBatchesScreen.tsx` — warehouse physical barcode-scan intake pipeline (received → inspected → graded → listed → paid). No column mapping, no spreadsheet/file concept at all; it's a batch-of-physical-items status tracker, not a data-import tool.
- `native/src/evolve/r29/b/DraftListingsScreen.tsx` — a multi-select list of listings a seller already started creating one at a time in the app, with a selection-count contextual bar to publish/discard. No file, no columns, no per-field validation against a parsed source — it's a holding-pen list, not an import pipeline.
- `native/src/evolve/r46/c/BulkRelistScreen.tsx`, `native/src/evolve/r48/c/BulkPriceDropScreen.tsx`, `native/src/evolve/r59/a/BulkDiscountCampaignScreen.tsx` — all three are bulk *edits* of already-published live listings (selection + shared slider/stepper + apply), not creation of new listings from an external source.

None of these touch column-to-field mapping, a parsed-row error/fix cycle, or a blocked→ready→submitted gate tied to file-import correctness. This screen's domain (CSV-style bulk creation with column mapping and per-row fixable validation) is not covered elsewhere in the archive. Differentiators versus the state-machine band form used by the closest *mechanism* neighbor, `evolve/r78/a/TakedownFeeWaiverRequestScreen.tsx`: different schema entirely (columns/rows/mapping vocabulary vs. case/reason/evidence vocabulary), different fix mechanic (tap-to-apply-fallback-value per field issue vs. filling in a text/reason form), and originally-named style keys (`statusBand`/`primaryActionButton` vs. that screen's `band`/`bandText`/`submitButton`).

## Brief gaps

1. ① Exact column headers/row count/content for the "parsed file." ② Five generic headers ("Col A"–"Col E") and six rows, two clean / two with a missing-or-invalid price / two with an unrecognized condition value. ③ Generic "Col N" headers are the realistic case for a spreadsheet-import tool before the seller tells it what each column means (that's the whole reason a mapping step exists); six rows is enough to show 2-clean/4-flagged variety without the row list needing independent scrolling (kept it `.map()`-able per the GENERATION.md §1 short-fixed-list exception).

2. ① Which required fields get auto-detected mapping vs. start unmapped. ② Title/Price/Condition default to Col A/B/C (inferred from sample content: currency-shaped value, known condition phrase); Category starts unmapped. ③ The two generic headers (Col D/E) give a content-sniffing parser nothing to infer "category" from with confidence, so leaving exactly one field for the seller to resolve gives the mapping step real work to do without being tedious, and creates the first "blocked" reason distinct from the row-error reason.

3. ① What "a specific error" and its deterministic fix value should be. ② Missing/zero price → fallback is a per-category default price (e.g. $35.00 for Outerwear); unrecognized condition string ("Mint"/"Rough") → fallback is a closest-match catalog value ("Like New"/"Used - Fair", generic default "Used - Good" for anything else). ③ Ties the fallback value to data already on the row (its mapped category) rather than one flat constant everywhere, so the "Apply fix" button's label is a concrete, specific number/word per row rather than a vague "use default."

4. ① Whether mapping chips should allow "unmap" for the always-required fields (title/price/condition). ② No — those three cycle only through the five real columns (never back to "not mapped"); only Category's cycle includes a "not mapped" state. ③ Prevents a seller from accidentally voiding a hard-required field via repeated taps while still allowing the one genuinely-unmapped field to be reset if they want to recheck their choice.

5. ① What the band does once submitted (brief only requires a terminal confirmation). ② Added a "Start another import" button that resets mapping/overrides/submitted state back to the initial parsed file. ③ Avoids a dead-end screen state with no further action, consistent with other terminal-confirmation bands in the archive (e.g. r59/a's "Done" reset), without adding any new interactive surface beyond the band itself.
