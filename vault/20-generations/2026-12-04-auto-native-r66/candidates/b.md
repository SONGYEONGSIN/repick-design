# Candidate b — Report a Suspicious Message

One-line concept: a chat-reached screen that quotes the flagged message read-only, forces a single mutually-exclusive reason pick before the submit band unblocks (gate recomputed live every render, never cached), and freezes the chosen reason/note into a separate terminal snapshot on submit so the reason picker and note field hard-disable into a "Reported" state.

## 브리프에 없던 것

1. Exact reason list wording
   - Decided: "Asking to pay outside the app", "Suspicious link", "Impersonating repick or support staff", "Other" — each with a one-line helper sentence under the label.
   - Why: brief gave example phrasing loosely; added a short helper line per option (not just color) so the distinction between options is legible from text alone, and "Other" needed a plain catch-all helper.

2. Whether the free-text note has a character limit
   - Decided: yes, 300 characters, enforced via TextInput `maxLength` plus a live `n/300` counter.
   - Why: an unbounded free-text field reads as unfinished/unsafe for a moderation-queue input; 300 is enough for a detail note without inviting an essay, and showing the counter avoids any color-only "running out of room" signal.

3. Exact copy on the terminal "Reported" state
   - Decided: band headline "Reported" with a leading check glyph, body "Thanks — this message has been sent to the repick trust & safety team for review.", plus a frozen chip below reading "Reported for: <reason label>".
   - Why: names a concrete destination (trust & safety team) so it reads as a real submission outcome rather than a generic "done", and the chip restates the frozen reason in text so the terminal state doesn't rely on the disabled/greyed styling alone to communicate what happened.

4. What the quoted message's fixed content/sender should be
   - Decided: a short fixed buyer-to-seller message from a fixed sender "yoonjupreloved" asking to pay $85 directly to a bank account instead of in-app, with a fixed timestamp string ("Dec 2, 4:47 PM") rather than a computed date.
   - Why: needed concrete, deterministic dummy data (no Date.now()/new Date()) that unambiguously reads as the "off-platform payment" scam pattern named in the brief, so the screen's primary example reason option is visibly grounded in the quoted content.

5. Whether the reason rows need FlatList
   - Decided: plain `View` of `Pressable` rows, no FlatList import.
   - Why: brief explicitly allowed this for a small fixed ~4-item list; importing an unused FlatList would also be dead code.

6. Where the single live region sits and what triggers it
   - Decided: one `View` with `accessibilityLiveRegion="polite"` wrapping the whole bottom band, with the dynamic headline Text carrying `accessibilityRole="alert"`; its content swaps across blocked / ready / reported, never duplicated elsewhere.
   - Why: the brief required exactly one live region shared across the "now you can submit" and "reported" transitions; putting it on the band container (not a separate alert-only node) keeps it to one region while still re-announcing on every state change since the band's visible text is what actually changes.
