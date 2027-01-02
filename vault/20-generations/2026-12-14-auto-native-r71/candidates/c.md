# c — One band, one sentence, two accounts

A seller who re-registered under a new email is shown the older account(s)
still tied to their verified identity, and picks one to fold into the
account they're using now. The screen is deliberately small: a current-account
card for orientation, a short FlatList of the other linked accounts with
their listing/review/balance counts, and a single bottom band that carries
the entire destructive-confirmation conversation instead of a popup.

## Band form

Yes — destructive-confirmation form, no native `Alert`. The band is mounted
from first render and never unmounts; only the sentence and buttons inside it
change across three states: (1) idle — "Pick an account above to merge it
into this one," tapping a row is the only live action; (2) confirming — once
a row is picked, the band turns to the danger palette and shows "Merge
[email] into your current account? ... it will close permanently," with
Cancel / Confirm merge as two 44pt buttons; (3) done — after Confirm, the
band freezes into a success-toned "Merged. [email] is now permanently
closed. N listings, N reviews and KRW balance moved into this account,"
built from a receipt snapshotted at confirm time, not recomputed from the
selection (which is cleared immediately after). The merged row then grays
out and becomes non-pressable in the list, with an accessibilityLabel that
says it's already merged so screen reader users don't lose that state either.

## 브리프에 없던 것

① Whether multiple duplicate accounts can be merged one after another in the
same session, or only one merge total per visit.
② Allowed sequential merges: picking a second, still-open account re-enters
the confirming state even after a prior merge is frozen in the band, and each
confirm overwrites the receipt with the new merge's snapshot.
③ The brief's FlatList instruction implies more than one candidate account is
plausible (duplicate-account discovery often surfaces more than one old
account), and locking only the merged row — not the whole list — keeps the
others genuinely selectable, matching the "lock/gray that row" instruction
literally rather than disabling the whole screen.

① What text exactly sits inside the live region, since the brief gives
example copy ("Merge into this account?") but not final wording for this
domain.
② Wrote one dynamic sentence per state, all inside the single
`accessibilityLiveRegion="polite"` View, each carrying
`accessibilityRole="alert"` so only that line is what's announced on change.
③ Keeps "exactly one live region, exactly one alert-role sentence" literal
and avoids duplicating the destructive copy in a second, non-live Text node.

① How to represent the balance amount without the ₩ glyph next to
tabular-nums text, since no existing helper was given.
② Added `formatWon()` in data.ts, formatting as `"KRW 45,000"` with a
hand-rolled digit-grouping function instead of `toLocaleString`.
③ Matches the brief's explicit instruction to avoid `₩` near tabular-nums,
and avoids relying on `Intl`/locale behavior that can vary across RN JS
engines, keeping the value deterministic.
