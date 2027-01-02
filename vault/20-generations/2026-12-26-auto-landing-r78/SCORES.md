# auto-landing-r78 — SCORES

Frozen-state SHA-1 (pre-judge, post-generate, all 3 candidates, 1st gate attempt — no fixes needed): `940662d249a67c12c411fca67245c4a053f726af`

| candidate | brand | route types | static | lint | weights | sweep | focus | console | a11y | perf | pass |
|---|---|---|---|---|---|---|---|---|---|---|---|
| a | Fernway | OK/0 | 0 | 0 | 3종 | 0 | 0건 누락 | 26건/0결함 | 100 | 91 | ✅ |
| b | The Trail | OK/0 | 0 | 0 | 3종 | 0 | 0건 누락 | 13건/0결함 | 100 | 80 | ✅ |
| c | Meshgrade | OK/0 | 0 | 0 | 3종 | 0 | 0건 누락 | 26건/0결함 | 100 | 87 | ✅ |

All 3 candidates passed `node scripts/gate.mjs --target web --routes /landing-evolve/r78/<v>` clean on the **first attempt** — no 1-fix loop invoked, no `blockedBy`, no `self_judged`. All 3 survive to the judge panel.

Assignment context: theme=light forced for all 3 (catalog-variety banList: last-2 landing winners both dark → dark banned). face=mono banned (2-in-window) → a assigned none (free choice, used none), b assigned none, c assigned grotesk (mandatory-if-used). Accents assigned for diversity: a=violet, b=teal/emerald, c=amber/orange. reassign-queue: 0 landing items pending, all 3 free exploration. No reassignment this round.
