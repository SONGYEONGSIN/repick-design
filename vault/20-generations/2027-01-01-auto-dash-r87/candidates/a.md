# Candidate a — "Keyline" (master-detail — seller-verification review queue)

Keyline is repick's internal trust & safety console for reviewing new-seller verification applications (identity, banking and catalog-sample checks) before a seller may list on repick. The left rail is a scannable, searchable/filterable list of 12 applications with status and risk-tier signals; selecting a row swaps the full detail — checklist, flags, decision actions, audit log — into the right-hand panel entirely client-side (`page.tsx` holds `selectedId`, threaded only into `DetailPanel`). Two widgets are deliberately decoupled from that selection: the KPI strip (`computeKpis`) and the `RiskDistributionChart` are pure rollups over the whole `applications` array with no `selectedId` prop at all, so browsing the rail never moves them — only an explicit Approve/Reject/Request-info action (a real data mutation) can; the chart additionally owns its own fully independent `view`/`hoveredKey` local state (tier vs. stage toggle, hover/focus tooltip with a dashed crosshair) that the rail's selection never touches either.

## Things not specified in the brief

① Which accent hue to use, and exact shades. ② Chose **violet** (Tailwind `violet-600` `#7c3aed` for interactive/accent use, `violet-700` `#6d28d9` for dark-on-light text, `violet-50`/`violet-200` for tint badges), reserved for interactive elements, active nav, the focus ring, and the "critical" tier accent — following the same one-accent + zinc-neutral system already validated in this catalog (r86's indigo), to satisfy "saturation restrained, no color-only signaling." ③ Violet was explicitly called out as under-represented versus this catalog's recent orange/teal/rose/cyan/sky run. Contrast math (WCAG relative-luminance formula, both directions of the required pair):
- **Accent-on-background**: `violet-600` (#7c3aed) text on `white` (#ffffff) → relative luminances 0.1343 and 1.0 → contrast = (1.0+0.05)/(0.1343+0.05) = **5.70:1** (passes AA 4.5:1 for body text).
- **On-accent-text**: white text on `violet-600` fill (e.g. primary buttons, "flagged" badge) → same pair inverted = **5.70:1** (passes AA 4.5:1, well above the 3:1 floor for large/UI text).
- Secondary pair sanity-checked: `violet-700` (#6d28d9) text on `violet-50` (#f5f3ff) tint badges (approved badge) → luminances 0.0978 and 0.9074 → contrast = **6.48:1** (passes).
- `zinc-500` (#71717a) on white, used for every caption/secondary-label in the page → luminance 0.1672 → contrast = **4.83:1** (passes AA even at body size — this is why `zinc-400`, which only gives ~2.56:1, was avoided for any text; one `StepRow` "Pending" state was caught using `zinc-400` during self-review and bumped to `zinc-500`).

④ Domain and specific product: invented "Keyline," a seller-verification queue, distinct from this catalog's prior comp-pricing desk (r86/a), vendor-contract console (r84/c) and escalation-ticket inbox (r85/c). ⑤ Chose a bar chart ("Queue composition," risk-tier/stage distribution) as the one dominant visualization, explicitly one of the brief's own suggested examples for this domain. ⑥ Decided Approve/Reject/Request-info should be real, wired actions that mutate the shared `applications` array (via a pure `applyDecision` reducer) rather than cosmetic buttons, since non-functional-looking controls read as fake interactivity; decision time for a resolving action is derived deterministically from the application's own oldest log entry (`Math.max` over existing `hoursAgo` values), never from `Date.now()`.

## Focus-ring audit

Single shared constant `FOCUS_RING` in `components/ui.tsx`: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600`. Imported and applied (never a bare `ring-*`/`ring-offset-*`, never preceded by `outline-none`) on every interactive element across every file:
- `ui.tsx`: `SegmentedControl` option buttons.
- `Sidebar.tsx`: workspace-switcher button, every nav `<a>`, mobile-drawer close button.
- `Topbar.tsx`: mobile-nav trigger, ⌘K search button, "New application" trigger + its popover's text/number inputs, `<select>`, Cancel/Submit buttons, notification bell button + each notification row button, account-menu button + sign-out button.
- `CommandPalette.tsx`: search input, close button, every command result button.
- `ApplicationRail.tsx`: search input, every application row button (via `SegmentedControl` for the status filter).
- `RiskDistributionChart.tsx`: every bar button (via `SegmentedControl` for the view toggle).
- `AuditLogTable.tsx`: the "When" column sort-toggle button (via `SegmentedControl` for the type filter).
- `DetailPanel.tsx`: Approve / Request info / Reject buttons.
- `page.tsx`: the `h1` (focus target for programmatic focus) and the mobile Queue/Detail tab buttons.

Confirmed via grep across the whole `r87/a` folder: zero occurrences of `outline-none`, zero bare `ring-\d`/`ring-offset` utilities anywhere — only prose comments mention the banned patterns as rationale for why `FOCUS_RING` exists.

Non-default-state self-audit (not covered by the gate's default render): the "New application" popover, the notifications/account dropdowns, the command palette, the mobile nav drawer, the rail's active status filter, and the chart's "by stage" view were all manually walked through — every focusable element inside each of those states still carries `FOCUS_RING` (they're the same shared buttons/inputs, not alternate unstyled markup), and none of them introduce a new element lacking it.
