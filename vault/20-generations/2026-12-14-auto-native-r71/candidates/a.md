# a — Make a Payment Plan

A buyer checking out on an eligible, higher-priced item (a vintage leather armchair at KRW 1,248,000) can split the cost into 3, 6, or 12 monthly installments instead of paying in full. The screen is a single scrollable list — an item summary, a set of selectable plan cards each showing the exact per-installment amount and any plan fee up front, and a terms section with a short summary plus an inline-expandable full agreement — capped by a bottom band that is the only way to move forward. The band doubles as the screen's whole progress narrator: it names the one thing still blocking confirmation in plain language, and tapping it jumps straight to that unmet step (scrolling to the plan cards, or down to the terms) rather than leaving the buyer to guess what to fix.

## Band form

Blocked-workflow state machine (GENERATION.md §3, first form). This domain has exactly two independent prerequisites with no natural order a buyer must follow (they might open the terms first, or pick a plan first) and no multi-step wizard feel — it's one short checkout sub-screen, not a flow with pages. A single persistent band that explains "why not yet" and jumps to the fix fits better than a stepper or a tray: it keeps the whole decision (plan + fee + terms) visible on one screen while still making the system's state legible and recoverable at a glance.

## 브리프에 없던 것

① How to show the "next step" without a timer or animation library.
② Used plain state (`attentionStep`) that's set on band-tap and cleared the moment the relevant input is satisfied (plan picked / box checked) — a highlighted border, no `setTimeout`.
③ Arbitrary, chosen to avoid introducing timers/cleanup logic into a small state machine and to keep everything keyed off real user actions, matching the "state updates not fake no-ops" instruction.

① Whether the plan fee should be randomly-styled "promotional" data or something that reads as real underwriting.
② Fixed basis-point fees (0 / 150 / 300 bps of item price) computed via `computePlanBreakdown`, with the last installment absorbing the rounding remainder.
③ Convention from BNPL-style products (fee scales with term length; remainder goes to the final payment, not the first) — arbitrary numbers but a realistic shape.

① Whether "view full plan agreement" should be a dead link/no-op or real behavior.
② Made it a real inline expand/collapse of a longer terms string already in `data.ts`, rather than a no-op PDF link.
③ The brief explicitly flags no-op accessibility hints as risky ("never promise what the handler doesn't do") — building real toggle behavior sidesteps that risk entirely instead of having to word a no-op hint carefully.

① Where the single live region should live, given the screen has multiple dynamic sections (plan selection, terms, band).
② Put `accessibilityLiveRegion="polite"` only on the bottom band's Pressable, permanently from first render, and let only its inner alert `<Text>` content change across states.
③ Matches the brief's explicit requirement ("exactly ONE live region on the whole screen... fixed on it permanently") and keeps the band as the single source of truth for "what should I do next," so there's only one place a screen reader needs to listen.
