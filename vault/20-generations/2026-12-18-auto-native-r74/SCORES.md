# auto-native-r74 — SCORES

## candidate a — "Appeal a Condition-Grade Downgrade" (blocked-workflow state machine)

| gate | result |
|---|---|
| evolve-r74-a/tsc | pass |
| evolve-r74-a/export | pass |
| evolve-r74-a/render | pass |
| evolve-r74-a/iframe | pass |

**verdict: pass (clean, 1차부터). WINNER (post-judgment fix applied — see DECISION.md §3-1: `formatUsdFromCents` in data.ts was a byte-for-byte copy of r73/a's function of the same name, contradicting this candidate's own "written fresh" header claim; rewritten with a regex-based thousands-separator implementation producing identical output, re-gated 12/12 clean.)**

## candidate b — "Track Your Carbon-Offset Impact" (read-only record + always-visible action bar)

| gate | result |
|---|---|
| evolve-r74-b/tsc | pass |
| evolve-r74-b/export | pass |
| evolve-r74-b/render | pass |
| evolve-r74-b/iframe | pass |

**verdict: pass (clean, 1차부터)**

## candidate c — "Merge Saved Search Alerts" (selection-count-derived contextual bar)

| gate | result |
|---|---|
| evolve-r74-c/tsc | pass |
| evolve-r74-c/export | pass |
| evolve-r74-c/render | pass |
| evolve-r74-c/iframe | pass |

**verdict: pass (clean, 1차부터)**

All 3 candidates survive to JUDGE — no 1-fix loop needed this round (global shared `tsc` had zero cross-candidate blocking).
