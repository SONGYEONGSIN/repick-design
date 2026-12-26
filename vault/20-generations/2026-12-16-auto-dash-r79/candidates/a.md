**Muster** — an on-call incident-response console (master-detail macro-bucket: a sortable/filterable incident list rail driving a wide tabbed detail pane, Linear/Superhuman-style), distinct from the flagged sidebar+topbar+stat-band+split+table shell by having no full-width KPI band and no trailing table — the only table lives inside one tab of the detail pane, and the dominant chart is scoped to that same pane, not a page-level split.

## Brief gaps

- **What**: Severity/status color taxonomy beyond the single amber accent.
  **Decided**: Severity uses rose (critical) / orange (major) / neutral zinc (minor); status uses rose (triggered) / zinc (acknowledged) / sky (investigating) / emerald (resolved) — each always paired with an icon + text label, never color alone.
  **Why**: The brief explicitly carves this out ("severity/status semantics are allowed to use their own established colors... as long as color is paired with text/icon"), and this is the standard PagerDuty/Opsgenie severity palette, so it reads as familiar rather than invented. None of these hues are reused for decorative/emphatic UI chrome, so the single-amber-accent rule for chrome still holds.

- **What**: What the left-sidebar workspace switcher ("Core Platform / Payments / Mobile") actually does.
  **Decided**: Selecting a workspace updates only its own displayed label/initial; it doesn't refetch or filter the incident list.
  **Why**: The brief requires the control to exist and respond, not that this page model multi-tenant data. I confirmed this matches an existing convention already in this repo's `/dash` catalog (glanced at one existing page only to confirm the pattern, per the brief's own allowance), so it isn't an invented one-off.

- **What**: The exact `max-w` value for the ultra-wide cap.
  **Decided**: `1800px`, derived from this shell's own numbers (1920 viewport − 256px sidebar − 64px horizontal page padding = 1576px actual content width at 1920, so the cap sits above that and only engages past ~2120px viewport).
  **Why**: The brief requires the cap be computed from the shell's real available width, not a round arbitrary number — shown here for traceability.

- **What**: Which incident is selected by default on load.
  **Decided**: `INC-241`, the single `Triggered` (not-yet-acknowledged) incident — the most urgent one in the seed data.
  **Why**: Arbitrary but mirrors real on-call tools, which default to showing whatever needs a response first.

- **What**: The three rendered font weights.
  **Decided**: 400 (normal, body/meta), 500 (medium, labels/nav/buttons), 600 (semibold, headings/emphasis/numbers). No 700 anywhere.
  **Why**: The brief mandates exactly three but doesn't name them; this is the conventional minimal spread for a dense product UI.

- **What**: How to avoid "dead" controls for pieces the brief names but doesn't specify behavior for (topbar CTA, bell, account menu, status actions).
  **Decided**: "Declare incident" opens a real mini-form (title/severity/service) in the command palette that prepends a genuinely new incident and selects it; notifications are clickable and jump to the referenced incident; account-menu items close the menu on click; the detail header's Acknowledge / Mark resolved / Reopen buttons actually mutate that incident's status.
  **Why**: The brief's "known convergence risks" section treats unwired-looking controls as a hard, round-deciding penalty, so every control that looks clickable needed a real, traceable effect.

- **What**: Specific Unsplash photo IDs for the small, deterministic avatar set.
  **Decided**: Four fixed, well-known portrait photo IDs (`1472099645785-5658abf4ff4e`, `1544005313-94ddf0286df2`, `1438761681033-6461ffad8d80`, `1500648767791-00dcc994a43e`), reused across the current user and the three named responders.
  **Why**: The brief requires fixed/deterministic real Unsplash IDs but names none for this domain; these are standard demo-safe portrait IDs, reused rather than multiplied to keep the "small quantity" bar.

- **What**: How to satisfy "no horizontal scrollbar inside a card" for the Linked-alerts table without hitting the documented `table-fixed` + percentage/padding pitfall.
  **Decided**: `table-fixed` with explicit **pixel** widths on the narrow columns (Owner/Fired/Status/Pin) and no width on the flexible Alert column, instead of percentage `<colgroup>` math; Owner hides below `xl`, Fired hides below `sm` (folded into the alert's subtitle text instead).
  **Why**: Sidesteps the specific padding-subtraction bug called out in the brief entirely, rather than trying to get that arithmetic right.
