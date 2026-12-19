# SCORES — auto-dash-r69

Frozen source hash (post-1-fix, pre-judge): `b2dbdc828f1e25129a6b8b0f987e59897d1efa17`
(computed via `cat app/src/app/dash-evolve/r69/*/*.tsx app/src/app/dash-evolve/r69/*/*.ts | shasum`)

## Candidate a — "Patchbay" (reassign-queue item #27, Relay form)

Pre-fix gate run (`node scripts/gate.mjs --target web --routes /dash-evolve/r69/a`): **FAIL**
- static: FAIL (1) — `img-needs-alt` false positive: `ui.tsx:129` comment literally contained the
  substring `<img>` as prose ("no <img>, no stock photography"). The static checker's source-level
  img/alt scanner (`dash-static-check.mjs` §2) strips **block** comments (`/* */`, `{/* */}`) before
  scanning for `<img`/`<Image` tags, but does not strip `//` line comments, so the literal text inside
  the line comment was parsed as a real unclosed-attribute `<img>` tag. **Not a real defect** — flagged
  in DECISION.md "정제 조치" / new delta candidate for the knowledge-refinement gate.
- lint: FAIL (0 error, 1 warning) — unused `FOCUS_RING` import in `WorkflowTable.tsx`.
- sweep: FAIL (4) — `table-overflow` at 1536px (by 10, div#0 + table#1) and 1664px (by 1, div#0 + table#1).
  Root cause (Playwright-measured): the "Last run" column's `whitespace-nowrap` cell text
  ("3h 14m ago") and the "Success" header's uppercase+icon label both needed slightly more width than
  their `table-fixed`+`colgroup%` allocation afforded at this specific card width (the 2xl:col-span-4
  grid column lands in a locally-tight zone at 1536/1664 that isn't tight at 1680/1920). The "Workflow"
  and "Status" columns had zero width slack already, so percentages could not be rebalanced without
  creating a new overflow — the actual fix was to shorten the cell content (drop redundant " ago"
  suffix from `formatRelativeMinutes`, shorten "Success" header label to "Rate") rather than resize
  columns or widen the table (widening would reintroduce a desktop horizontal scrollbar, which this
  catalog bans).
- a11y 100, perf 91, weights 3 (render-measured), focus 0 missing, console 0 defects.

1-fix applied: (1) reworded the `ui.tsx:129` comment to avoid the literal `<img>` substring;
(2) removed the unused `FOCUS_RING` import in `WorkflowTable.tsx`; (3) shortened
`formatRelativeMinutes` output (dropped " ago") and renamed the Success-rate sort header to "Rate".

Re-gate (`...routes /dash-evolve/r69/a`): **PASS** — all 10 gates pass, 0 violations. a11y 100, perf 87.

## Candidate b — "Shelfpoint" (master-detail, dark/rose/mono)

Pre-fix gate run: **FAIL**
- lint: FAIL (1 error, 1 warning) — `react-hooks/set-state-in-effect` in `CommandPalette.tsx:22`
  (`setActiveIndex(0)` inside a `useEffect([query])`); unused `onPin` prop in `SkuDetail.tsx:75`
  (`SkuDetailFilled` destructured it but never called it).
- static 0, sweep 0, a11y 100, perf 89, weights 3, focus 0, console 0.

1-fix applied: per the catalog's known "1-fix for `set-state-in-effect` can trip a second rule"
pattern (`auto-dash-r56` delta), avoided the ref/tick workaround and instead removed the effect
entirely — moved the `setActiveIndex(0)` reset into the search input's own `onChange` handler
(`handleQueryChange`), since the reset target state (`activeIndex`) has no other writer that could
race it. Removed the now-unused `onPin` prop from `SkuDetailFilled`'s signature and its call site.

Re-gate: **PASS** — all 10 gates pass, 0 violations. a11y 100, perf 92.

## Candidate c — "Tideline" (calendar/board-centric, light/emerald/grotesk)

Pre-fix gate run: **FAIL**
- lint: FAIL (1 error, 0 warnings) — `react-hooks/set-state-in-effect` in `PinPanel.tsx:116`
  (`setDetailTab("overview")` inside a `useEffect([item.id])`).
- static 0, sweep 0, a11y 100, perf 94, weights 3, focus 0, console 0.

1-fix applied: per the same `auto-dash-r56` lineage, used the "mount/unmount for fresh initial state"
pattern instead of a ref workaround — added `key={item.id}` to the `<ItemDetail>` call site (no key
was previously set despite the component already being keyed conceptually to the pinned item), which
remounts `ItemDetail` with a fresh `detailTab` state on every pin change, making the reset-on-prop-change
effect unnecessary. Removed the effect and the now-unused `useEffect` import.

Re-gate: **PASS** — all 10 gates pass, 0 violations. a11y 100, perf 94.

## Final gate table (all post-fix, frozen hash `9b8b79e...` superseded by post-fix hash — see DECISION.md for the judged hash)

| Candidate | route | types | static | lint | weights | sweep | focus | console | a11y | perf |
|---|---|---|---|---|---|---|---|---|---|---|
| a (Patchbay) | ✅ | ✅ | ✅ | ✅ | ✅ 3 | ✅ | ✅ | ✅ | 100 | 87 |
| b (Shelfpoint) | ✅ | ✅ | ✅ | ✅ | ✅ 3 | ✅ | ✅ | ✅ | 100 | 92 |
| c (Tideline) | ✅ | ✅ | ✅ | ✅ | ✅ 3 | ✅ | ✅ | ✅ | 100 | 94 |

All three candidates survive to judging (§4).
