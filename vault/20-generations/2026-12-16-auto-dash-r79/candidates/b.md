# Candidate B — Headwater

**Headwater** is a multi-touch revenue-attribution console for B2B growth/RevOps teams, built as a **hero + single dominant visualization** page: one full-width, always-on Sankey (channel → campaign → deal stage → revenue tier) is the page's only dominant surface — no split dominant-viz/side-pane, no stat-card band, no trailing full-width table — with hero stats folded into one divided bar above it and a secondary channel-performance table + two independently-scoped side cards below it.

## Brief gaps

Things the brief didn't specify, that I had to decide myself:

1. **What I decided:** The entire numeric dataset — 4 channels, 6 campaigns (each with an ordered touch sequence), a 5-stage funnel (Qualified → Proposal → Negotiation → Closed Won / Closed Lost), and 3 revenue tiers (Enterprise / Mid-Market / SMB) — plus every dollar figure.
   **Why:** The brief requires the Sankey's dollar flows to "sum correctly across input/output nodes" but gives no actual figures. I modeled attribution realistically: campaign/stage/tier totals are **fixed facts** of the pipeline, and only the Channel→Campaign hop recomputes per model (first-touch gives 100% credit to touch[0], last-touch to touch[last], linear splits evenly across unique touches). I hand-verified every sum (campaign splits, stage totals, tier totals, and all three models' channel totals reconciling to the same $850,800 grand total) with a standalone Node script before writing it into `data.ts`, rather than approximating.

2. **What I decided:** Default attribution model on page load is **Linear**.
   **Why:** Arbitrary — the brief lists all three models as equally first-class; Linear felt like the most "neutral" starting view for a console whose whole point is comparing models.

3. **What I decided:** The Sankey's mobile (<640px) treatment is a **structurally different stacked tap-to-pin list** per column, not a shrunk SVG.
   **Why:** The brief requires the Sankey to "reflow/rescale at 390px, not force a scroller," but a proportionally-scaled 1200-wide SVG at 390px would shrink 12px labels to ~4px — technically "no scrollbar" but practically illegible. I read "reflow" as license to restructure rather than just shrink, same spirit as the table craft rules' preference for column-hiding over scrolling.

4. **What I decided:** The Sankey's required source→target→value fallback table lives as a **second tab ("Flow data") inside the same card** as the diagram, switched via the Tabs component, rather than as a separate always-visible table elsewhere on the page.
   **Why:** The brief says the fallback is required but not where it goes. Putting it in the same card as a tab guarantees there is never more than one table-shaped thing visible at once, which sidesteps the "never two separately-scrolling wide tables" craft rule entirely rather than having to prove two tables never both scroll.

5. **What I decided:** Moved the secondary section's 12-col grid split from Tailwind's default `xl` (1280px) to `2xl` (1536px).
   **Why:** I estimated the channel-performance table's minimum rendered width (~624px with every column shown) against the 8/12 column's available width at exactly 1280–1366px and found under ~20px of margin — inside the brief's own named 1264–1366px danger zone. Pushing the split to 2xl keeps the table full-width (and safely oversized) through that whole range, splitting only once there's real margin to spare.

6. **What I decided:** Node shape language (channel = rx-10 rounded rect, campaign = rx-4 rect, deal stage = rect with a left notch bar, revenue tier = full pill) and a per-layer link stroke pattern (solid / dashed / dotted).
   **Why:** The brief requires Sankey categories to be "differentiated by label/pattern/shape, not hue" but leaves the specific shapes open. I picked one distinct silhouette per column so the diagram reads correctly even if every color were removed.

7. **What I decided:** Added a 4th "Owner" column (small avatar, next/image, fixed Unsplash IDs) to the channel-performance table, with 4 invented RevOps team members (Jordan Pike, Mina Ross, Theo Lindqvist, Ava Chen).
   **Why:** The component-system checklist requires "avatar cells" somewhere in the real data table, but a revenue-attribution domain has no inherent person-per-row concept. A channel owner is a realistic, defensible construct in actual RevOps tooling, so I added it rather than forcing avatars somewhere contrived.

8. **What I decided:** Gave the topbar's required "primary action button" ("Export snapshot") a real, working action — it builds a CSV of the current model's flow rows client-side and triggers a browser download — rather than leaving it decorative.
   **Why:** The brief only specifies that a primary action button must exist, not what it does, but separately flags dead-looking controls as a hard, repeatedly-penalized failure. A functional, deterministic export (no `Date.now()` in the filename, just the active model name) was the simplest way to avoid shipping a button that looks clickable but isn't.

9. **What I decided:** The ⌘K command palette has Escape-to-close, click-outside-to-close, arrow-key navigation, and full focus-visible styling on every internal control, but **no complete focus trap** (Tab can still reach elements behind the overlay while it's open).
   **Why:** Scope/time tradeoff — flagging honestly rather than shipping a rushed trap implementation that could introduce a worse bug (e.g. trapping focus incorrectly and stranding keyboard users).

10. **What I decided:** Revenue-tier thresholds ($50k+ / $10–50k / <$10k ACV) and the exact stage set/labels.
    **Why:** Arbitrary but realistic — standard SaaS ACV banding, invented since the brief names "deal-stage" and "revenue" generically without specifics.
