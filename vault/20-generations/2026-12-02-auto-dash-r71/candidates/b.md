# Candidate b — Pathlight

Pathlight is a product-led-growth funnel analytics tool, and this page is its own "Overview"
dashboard: a dark, amber-accented hero-plus-dominant-chart shell showing the signup→verify→
onboard→activate→paid funnel for a fictional SaaS workspace (Northwind Labs). A headline hero card
(overall signup→paid conversion rate with a trend badge, plus four inline stats and a 4/8/12-week
period toggle) sits above a 12-col grid that pairs a large five-stage conversion funnel (every
stage's count and drop-off rendered as permanent text, CSS clip-path tapering bars computed from
data) with a smaller persistent channel-breakdown panel, and a sortable/filterable weekly-cohort
table underneath. All numbers trace back to one literal 12-week cohort array in `data.ts`: stage
totals are `reduce`d from it, channel splits use a largest-remainder apportionment so they always
foot exactly to the funnel's own stage count, and the table's "below target" filter and the
topbar's notification-badge count share one predicate function, so no two displayed numbers can
disagree with each other.

## 브리프에 없던 것

1. **What**: which specific PLG funnel stages and how many of them.
   **Decided**: five stages — Signed up → Verified email → Completed onboarding → Activated →
   Upgraded to paid.
   **Why**: brief gave this as one example among several valid domains ("signup→activation→paid
   funnel... pick your own domain"); five stages is enough to show meaningful drop-off at each hop
   without crowding the permanent-text requirement on mobile.

2. **What**: the exact cohort data (12 weeks of counts) and how realistic conversion ratios should
   look.
   **Decided**: hand-authored literal integers per week, monotonically non-increasing across each
   row, with signup→paid conversion settling around 7.7–9.3%.
   **Why**: no dataset was supplied; chose ratios in the range commonly cited for B2B SaaS
   self-serve signup→paid conversion (single-digit to low-teens percent) for plausibility, and
   picked round-ish numbers I could hand-verify were monotonic and summable.

3. **What**: how to guarantee the funnel's numbers and the table's drill-down never disagree (an
   explicitly flagged past failure mode).
   **Decided**: both read from the same `WEEK_COHORTS` array; the funnel's totals are `aggregate()`
   (a `reduce`) over the exact weeks shown in the table, and the breakdown panel's channel split
   uses a largest-remainder apportionment function that is mathematically guaranteed to sum to
   whatever stage total it's given.
   **Why**: brief named this exact defect class as a prior decisive loss; apportionment by
   largest-remainder (a standard seat-apportionment algorithm) was the cleanest way to make
   "subtotals sum to the total" true by construction rather than by careful rounding.

4. **What**: the acquisition-channel mix used to split any funnel stage into sources.
   **Decided**: five channels (Organic search 34%, Product referrals 24%, Paid acquisition 19%,
   Content & SEO 15%, Partner integrations 8%) as one fixed weight table reused for every stage/
   period.
   **Why**: brief's interaction menu suggested a "hover/focus → additive detail" axis on funnel
   stages; needed *some* dimension to break a stage down by, and a channel mix is a standard PLG
   analytics cut. Weights are arbitrary but sum to exactly 100 by construction.

5. **What**: the selection fan-out split into two independently-scoped persistent selections, per
   brief's explicit top-tier guidance.
   **Decided**: (a) clicking a funnel stage sets a persistent `focusedStage` that updates only the
   channel-breakdown panel; (b) clicking (or using the dedicated pin button on) a cohort-table row
   sets a persistent `pinnedWeek` scoped only to a comparison strip inside the table widget itself.
   Table row hover is a third, fully separate, non-persistent `hoveredWeek` used only for an inline
   "avg days to paid" caption.
   **Why**: brief explicitly ranked this combination (two independently-scoped persistent
   selections in two different widgets) as outranking "one selection + one hover," and ranked that
   above a single `selectedId` threaded everywhere.

6. **What**: the "below target" conversion threshold used by both the table's filter and the
   topbar's notification badge count.
   **Decided**: 8.0% signup→paid conversion, shared via one `TARGET_CONVERSION_PCT` constant and
   one `isBelowTarget()` predicate in `data.ts`.
   **Why**: arbitrary but chosen so it meaningfully splits the 12 literal weeks (4 of 12 fall below
   it), making the filter and the notification count non-trivial; centralizing it in one predicate
   was a direct application of the "no two displayed numbers may disagree" rule to a filter/count
   pair the brief didn't explicitly discuss but which carried the same risk.

7. **What**: what the non-"Overview" sidebar nav items (Funnels, Cohorts, Audiences, Settings)
   should actually show, since only one funnel/dashboard view was in scope.
   **Decided**: each renders a small stub panel naming what would live there plus a working "Back
   to overview" button, rather than a second fully-built view.
   **Why**: brief explicitly required every nav item to have a real, visible-change handler (and
   cited this exact defect — dead nav items — as a repeated past loss), but only specified one
   dominant-chart view as the deliverable; a labeled stub with a real back-handler satisfies the
   "never a dead `<div>`" rule without fabricating four speculative sub-products.

8. **What**: the fictional persona, workspace name and brand name.
   **Decided**: product "Pathlight"; workspace "Northwind Labs" / "Northwind Labs — EU"; user
   "Rhea Kapoor, Growth lead."
   **Why**: brief said to invent freely and never hardcode anything from real session/account
   context; picked names with no resemblance to any real company or person.

9. **What**: which Tailwind ring-offset color to pair with the shared amber focus ring in each
   context (card surfaces are `zinc-900`, chrome is `zinc-950`).
   **Decided**: two tokens, `FOCUS_RING` (`ring-offset-zinc-950`) for topbar/sidebar chrome and
   `FOCUS_RING_CARD` (`ring-offset-zinc-900`) for anything sitting inside a card, dropdown panel or
   dialog box, applied by checking what surface immediately surrounds each focusable element.
   **Why**: brief flagged `ring-2`/`ring-offset-*` rendering invisible without an explicit ring
   color as a known Tailwind v4 trap; splitting the offset token in two was the straightforward fix
   once two distinct surface colors exist on one dark-themed page.
