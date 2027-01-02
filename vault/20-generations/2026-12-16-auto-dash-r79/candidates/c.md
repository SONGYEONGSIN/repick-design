# Candidate c — Crewdeck

Crewdeck is a field-service dispatch console (technicians, jobs, day schedule, dispatch board) — calendar/board-centric: a technician-column time grid is the dominant surface by default, with a one-click segmented switch to a status-kanban dispatch board, distinct from the flagged sidebar+topbar→stat-band→split-pane→table shell.

## Brief gaps

**① How to represent the dispatch board's two "macro-bucket" options (calendar vs. kanban) without picking just one**
① What I had to decide: the brief allows either "a large calendar/day-schedule **or** kanban-style dispatch board," so I had to decide whether to build one or both.
② What I decided: both, as two views behind a real segmented toggle (`ScheduleBoard.tsx`) — a technician-column time grid (`ScheduleGrid.tsx`) as the default, and a 5-column status kanban (`DispatchBoard.tsx`) as the alternate. This also gave me a free, domain-authentic instance of interaction ③ (period/view toggle).
③ Why: a real ServiceTitan/Jobber-tier dispatch console always ships a dispatcher's time-grid as the primary tool (it's how a dispatcher actually sees who's free when), with a kanban-by-status view as the common secondary lens — building only one would have undersold the domain, and the brief's own example for interaction ③ explicitly names "calendar↔board view switch" as a first-class option.

**② Exact technician/job roster size and schedule density**
① What I had to decide: the brief gives no job count, technician count, or utilization targets.
② What I decided: 6 technicians (2 each for HVAC/Plumbing/Electrical), 18 jobs today (15 assigned + 3 unassigned), utilization 25–48% per technician (deliberately not near-saturated, so there's visible slack explaining why 3 jobs are still unassigned).
③ Why: arbitrary but constrained — every technician's jobs were hand-checked for zero time overlap within their shift (7:00–17:00), every derived count/total in the header and tables is folded from the single `JOBS` array (never hand-typed), and utilization was kept under 50% specifically so the "3 unassigned, needs dispatching" narrative in the header is internally consistent with the schedule rather than contradicting it.

**③ Breakpoint for the schedule grid's seven columns (unassigned + 6 technicians) before it reflows to the agenda list**
① What I had to decide: the brief says the board must reflow at 390px but doesn't say at what width the full multi-column grid is allowed to appear.
② What I decided: `xl` (1280px) — below that, both the schedule grid and the jobs table fall back to a stacked card/agenda list (reusing the same `JobCard` component, never a second differently-shaped data source), not just at the 390px mobile check.
③ Why: I measured the actual available width after the sidebar (256px) and page/card padding at each candidate breakpoint and found the seven-column grid's minimum width (~790px) doesn't comfortably fit until ~1280px of viewport — reflowing any earlier would have reproduced the "horizontal scrollbar inside a card" failure the brief explicitly warns against; the catalog's own prior `ManifestTable` example used a `max-lg:min-w` pattern that forces exactly this kind of scroll below `lg`, which I deliberately avoided.

**④ What a technician's "hover inspector" actually shows, and which second widget besides the schedule grid also reacts to the same hover**
① What I had to decide: the brief specifies the *shape* of the sync mechanism (click pins a narrow card; hover drives an ephemeral inspector on a different widget) but not its content or scope.
② What I decided: hovering/focusing a technician row in the roster (1) pops a small live-snapshot card over that technician's column header in the schedule grid (utilization % and job count, cleared on mouseleave/blur), and (2) separately gives a lighter, non-persisting ring highlight to that technician's cards in the dispatch board — both read the same `hoveredTechId` but neither touches `pinnedJobId`, which only a click (schedule block, board card, or table row) ever sets.
③ Why: the brief's hierarchy explicitly rewards "multiple independently-scoped reactions on different widgets" over one shared id read identically everywhere; I added the board-card echo specifically so hovering a technician isn't a "dead" interaction when the dispatcher happens to be in board view instead of schedule view.

**⑤ Which of the required component types (dropdown/popover, sparkline) to actually use, given the domain has no obvious "zone" or "channel" filter**
① What I had to decide: the Component system section lists dropdown/popover and sparklines as part of the expected vocabulary, but nothing in a dispatch console obviously needs them the way a logistics board needs a "zone" filter.
② What I decided: a technician-filter `Dropdown` on the jobs table (filter rows to one technician or "Unassigned"), and a small always-labelled 7-day "completed jobs" `Sparkline` at the foot of the utilization card.
③ Why: both are realistic, non-decorative uses specific to this domain (a dispatcher filtering the job list by technician; a completed-jobs trend next to today's utilization) rather than token components added just to check a box — reference: the catalog's craft rule that any chart's key value must be always-visible text, which the sparkline's bold "16" completed-jobs count satisfies directly.

**⑥ Workspace-switcher content, since this isn't a multi-merchant/multi-account product**
① What I had to decide: the shell requires a workspace switcher, but a single-company dispatch console has no obvious analog to "merchant accounts."
② What I decided: three branch offices (Northside / Eastview / Lakefront), each with its own technician count.
③ Why: convention — field-service companies with multiple crews commonly operate per-branch or per-region, so a branch switcher is the most domain-plausible fit for the required workspace-switcher slot, kept intentionally lightweight (no cross-branch data wiring) since the brief doesn't ask the switcher to actually change page content.
