# b — Early Access Program opt-in

A single reviewable screen that lets a seller weigh what an experimental feature (an AI-assisted listing-description generator) does against its stated risks, then commit to one direct action — join or leave — with no intermediate steps. The "what's included" list is rendered as a real `FlatList` (not a map of a couple of rows dressed up), and the risk disclosure sits in a warning-toned card using only existing tokens. Pressing the primary button flips the screen in place between an "not enrolled" and "you're enrolled" state; there is no separate confirmation step, dialog, or band — the button itself is the commitment.

## Band form

Bandless, deliberately. Nothing on this screen blocks the seller from doing anything else in the app, and there's no multi-step sequence to progress through — just read, then take one reversible action (enroll, or later leave) on a normal in-flow primary button under the risk copy. A persistent bottom band would imply a workflow gate that doesn't exist here, so per GENERATION.md §3 this screen intentionally has no band at all.

## 브리프에 없던 것

① Whether the enroll/leave action needed a confirmation step (dialog or second screen) before taking effect.
② Decided it should apply immediately on press, with no confirmation step.
③ The brief calls this a "single direct action" screen and explicitly says the action is "reversible" (leaving undoes it) — a confirmation step would turn one direct action into the multi-step flow the brief says this domain doesn't have.

① What exact enrolled-state copy and layout to show once joined (replace the whole screen vs. show inline status).
② Kept the same screen and list visible, and added an inline status block above the button that swaps its headline and adds a detail line.
③ The brief says the transition is "shown in-place, not via a separate confirmation band" — inline status swap is the most literal reading of "in-place."

① Whether the "sellers currently enrolled" stat should be a live-sounding counter or a plain fixed figure.
② Made it an explicit fixed snapshot (1,204) with `tabular-nums`, sourced from a constant in data.ts, and avoided implying it updates live.
③ GENERATION.md §1/§5 require determinism (no Math.random/Date.now) and the curation note about numeric-stat rendering; treating it as a static snapshot keeps both honest.

① How to lay out the three risk bullets so they read as a disclosure rather than ordinary body copy.
② Put them in a bordered card using `tokens.color.warning` / `warningBg` / `warningBorder`, under a small uppercase "Before you join" label, directly above the action button.
③ The brief explicitly names `tokens.color.warning`/`warningBg`/`warningBorder` as "a good fit for the risk/warning copy," so this is the token system's own suggested pairing rather than an invented pattern.
