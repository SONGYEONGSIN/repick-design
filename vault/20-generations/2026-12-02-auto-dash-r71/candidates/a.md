# Candidate a — Tern

Tern is a trust & safety operations console for a payments platform: a light, teal-accented, feed-centric dashboard built around a real-time escalation feed (chargebacks, fraud signals, KYC re-verifications, account holds and support escalations), flanked by a left queue-summary/filter rail (period toggle, SLA breach rate, team-capacity load with an over-100% reframing treatment, a category breakdown that doubles as a filter, and an "unassigned, needs an owner" list) and a right case-detail panel (risk score, SLA countdown, assignment control, status actions, a sortable table of the customer's other cases, and a derived activity timeline) — every summary number on the page (active count, unassigned count, breach rate, capacity load, nav badges) is computed live from one shared case array so a status change made in the right panel is reflected everywhere instantly and nothing can disagree with its own drill-down.

## 브리프에 없던 것

1. **What**: The exact SLA response window per severity tier.
   **Decided**: critical = 4h, high = 12h, medium = 24h, low = 72h.
   **Why**: Arbitrary but internally consistent — chosen so the seeded dataset produces a dramatic, demonstrable ~73% breach rate and lets the "escalating color tier" and capacity-overflow requirements actually have something real to show, rather than picking numbers that happened to stay comfortably under every threshold.

2. **What**: The team's staffed active-caseload target (denominator for "team capacity").
   **Decided**: 12 (read as "3 analysts × 4 concurrent cases is at-capacity").
   **Why**: Arbitrary, chosen specifically so the seeded active caseload (15) lands at exactly 125% — a clean, legible number to exercise the brief's "don't just clamp the bar at 100%, add a reframing label or color tier" requirement with a real, non-contrived value.

3. **What**: What counts as "active" vs. "resolved" for SLA/capacity math.
   **Decided**: open, in_review and escalated are active; resolved and snoozed are not (snoozed cases don't accrue SLA breach pressure).
   **Why**: Convention from real support/trust-and-safety queues (a snoozed ticket is explicitly paused, not overdue).

4. **What**: The product's domain and exact escalation categories.
   **Decided**: chargeback, KYC review, account hold, fraud signal, support escalation — invented freely per the brief's own suggestion list.
   **Why**: Gives the feed a believable mix of monetary and non-monetary cases and a natural reason for a risk score, an SLA, and a customer identity on every row.

5. **What**: Default sort/filter state on load.
   **Decided**: Feed defaults to "Most recent" sort, no severity/category filter; left-rail period defaults to "7d".
   **Why**: Arbitrary but matches the "feed" metaphor (newest first) and shows the fullest, most informative default view rather than an empty-looking 24h window.

6. **What**: What "new escalation" creation needs as a minimum viable record.
   **Decided**: customer name, category, severity, short title, and an optional details field (defaults to a stand-in sentence if left blank); risk score is auto-assigned from a severity baseline (critical 85 / high 65 / medium 40 / low 15) since no model score exists yet for a manually logged case.
   **Why**: Kept the create form short enough to be a real, usable 30-second action rather than a long intake form, while still producing a fully-typed CaseItem with no missing fields that would break downstream aggregates.

7. **What**: How the account-menu "Sign out" and sidebar-nav stub sections (Analytics, Playbooks, Settings, Profile) should behave, since there's only one real view in this preview.
   **Decided**: Each opens a real, visibly-different state (a labeled "coming soon" panel, or a full-screen "Signed out" stand-in) with a working "Back" action, per the brief's explicit instruction for exactly this situation.
   **Why**: Directly specified by the brief ("even if it's just a visible state change / stub panel with back — never a plain `<div>` with no handler at all").

8. **What**: Presence status and "compact density" — two small real toggles the brief didn't ask for but the shell's bottom-of-sidebar user row and account-menu implied were expected to do *something* real.
   **Decided**: Presence (Available/Away/Do not disturb) changes a colored dot rendered on the sidebar user avatar; compact density tightens feed-row padding.
   **Why**: Gives two more genuinely-wired, low-risk interactive surfaces beyond the required four, using state that's cheap to keep consistent (no aggregate math depends on them).

9. **What**: Exact teal shade(s) for the accent, verified against the brief's surface-conditional contrast floors.
   **Decided**: `teal-700` for all accent text/buttons/focus rings on white or near-white surfaces (passes AA for normal text); `teal-600` reserved for large/icon-scale or background-tinted uses (badge dots, bars, large numerals) where the stricter small-text floor doesn't apply; `teal-50`/`teal-100` for tinted backgrounds paired with `teal-700`/`teal-800` text.
   **Why**: `teal-600` alone measures under 4.5:1 on white for normal-size text, so it's demoted to decorative/large-scale use only, per the brief's own stated floors.

10. **What**: Avatar imagery source.
    **Decided**: deterministic seeded `picsum.photos/seed/<fixed-seed>/...` URLs per analyst/customer (not uploaded assets), via `next/image` with `unoptimized` to avoid any build-time network dependency on the optimizer.
    **Why**: `picsum.photos` was already whitelisted in `next.config.ts`'s `remotePatterns`; seeded paths are stable across server and client renders, avoiding any hydration mismatch risk.

## Files
- `app/src/app/dash-evolve/r71/a/page.tsx` — server entry
- `app/src/app/dash-evolve/r71/a/dashboard.tsx` — client orchestrator, single source of truth for live case state
- `app/src/app/dash-evolve/r71/a/data.ts` — types, seed data (20 cases), SLA/capacity constants
- `app/src/app/dash-evolve/r71/a/selectors.ts` — all derived aggregates (counts, breach rate, capacity load, daily volume)
- `app/src/app/dash-evolve/r71/a/format.ts` — deterministic date/currency/percent formatting (UTC-explicit)
- `app/src/app/dash-evolve/r71/a/ui.tsx` — Card, badges, avatar, segmented control, capacity bar, sort icon
- `app/src/app/dash-evolve/r71/a/sidebar.tsx` — desktop + mobile-drawer nav (shared content component)
- `app/src/app/dash-evolve/r71/a/topbar.tsx` — search trigger, primary action, notifications, account menu
- `app/src/app/dash-evolve/r71/a/command-palette.tsx` — ⌘K palette
- `app/src/app/dash-evolve/r71/a/feed.tsx` — center escalation feed
- `app/src/app/dash-evolve/r71/a/left-rail.tsx` — queue summary / filters rail
- `app/src/app/dash-evolve/r71/a/right-panel.tsx` — case detail / context panel
- `app/src/app/dash-evolve/r71/a/new-escalation-panel.tsx` — create-case slide-over
- `app/src/app/dash-evolve/r71/a/stub-panel.tsx` — shared "coming soon" state
- `app/src/app/dash-evolve/r71/a/types.ts` — shared `Density` type
