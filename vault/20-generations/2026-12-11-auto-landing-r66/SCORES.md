# SCORES — auto-landing-r66

Freeze hash (all candidate `.tsx`/`.ts` concatenated, SHA-1):
`48441fa6b61c068471a96814d73e42ec2b8dbfe9`

Dev server: `cd app && npm run dev` on :3100. Gate: `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium
PW_NO_SANDBOX=1 node scripts/gate.mjs --target web --routes /landing-evolve/r66/<v>`.

## Candidate a — "Signal" (dark / lime / grotesk)

**1st gate run — FAIL.**

| gate | pass | detail |
|---|---|---|
| route | ✓ | 1개 라우트 응답 OK |
| types | ✓ | 에러 0 |
| static | ✓ | 위반 0 |
| lint | ✓ | 위반 0 |
| weights | ✓ | 3종 (렌더 실측) |
| sweep | ✓ | 전 폭 오버플로 0 |
| focus | ✓ | 포커스 표시 0건 누락 |
| console | ✓ | 메시지 62건 · 결함 0 |
| **a11y** | **✗** | **96 · 실패 감사 color-contrast** |
| perf | ✓ | 98 |

Violation detail (direct Lighthouse re-run, since the dispatcher doesn't surface node-level
detail): two nodes used `text-zinc-500` (#71717b) on dark surfaces this candidate introduced —
the hero's rank-list rank number on the `#1b2400` tinted highlight row (3.34:1) and the
SocialProof testimonial role line on `bg-zinc-900` cards (3.67:1). Both are below the page's own
`#0B0B0F`/zinc-950 baseline, where `page-brief-core` §2's established floor for dark-surface
muted text is zinc-400, not zinc-500 — I had used zinc-500 (the usual light-theme floor)
throughout by habit instead of re-checking per surface.

**1-fix**: replaced every `text-zinc-500` with `text-zinc-400` across all 4 files that had it
(`Hero.tsx`, `ProductPreview.tsx`, `SocialProof.tsx`, `page.tsx`). Recomputed WCAG contrast by
hand first: zinc-400 (#a1a1aa) vs `#0B0B0F`=7.66:1, vs zinc-900 (#18181b)=6.91:1, vs the
`#1b2400` tint=6.31:1 — all clear of 4.5:1.

**2nd gate run — PASS.**

| gate | pass | detail |
|---|---|---|
| route | ✓ | 1개 라우트 응답 OK |
| types | ✓ | 에러 0 |
| static | ✓ | 위반 0 |
| lint | ✓ | 위반 0 |
| weights | ✓ | 3종 (렌더 실측) |
| sweep | ✓ | 전 폭 오버플로 0 |
| focus | ✓ | 포커스 표시 0건 누락 |
| console | ✓ | 메시지 64건 · 결함 0 |
| a11y | ✓ | 100 |
| perf | ✓ | 97 |

## Candidate b — "Ledger" (light / cyan / mono)

**1st gate run — PASS overall, but with a recorded (non-hardfail) audit.**

| gate | pass | detail |
|---|---|---|
| route | ✓ | 1개 라우트 응답 OK |
| types | ✓ | 에러 0 |
| static | ✓ | 위반 0 |
| lint | ✓ | 위반 0 |
| weights | ✓ | 3종 (렌더 실측) |
| sweep | ✓ | 전 폭 오버플로 0 |
| focus | ✓ | 포커스 표시 0건 누락 |
| console | ✓ | 메시지 64건 · 결함 0 |
| a11y | ✓ | 96 · 실패 감사 `listitem` (기록용 — 승격 하드페일 목록에 없음) |
| perf | ✓ | 97 |

Even though this run already satisfied the dispatcher's pass condition, I diagnosed and fixed
the recorded `listitem` audit before freeze rather than leaving a known defect in a judged
artifact: the checklist `<ul>` carried an explicit `role="group"`, which overrides the native
`list` role and makes every `<li>` inside fail `listitem`. Removed the redundant role (kept
`aria-label`) — the `<ul>`'s native role already says everything `role="group"` was trying to
say.

**Re-run after the fix — PASS, clean.**

| gate | pass | detail |
|---|---|---|
| route | ✓ | 1개 라우트 응답 OK |
| types | ✓ | 에러 0 |
| static | ✓ | 위반 0 |
| lint | ✓ | 위반 0 |
| weights | ✓ | 3종 (렌더 실측) |
| sweep | ✓ | 전 폭 오버플로 0 |
| focus | ✓ | 포커스 표시 0건 누락 |
| console | ✓ | 메시지 64건 · 결함 0 |
| a11y | ✓ | 100 |
| perf | ✓ | 96 |

## Candidate c — "Grid" (light / sky / no display face)

**1st gate run — PASS overall, but with a recorded (non-hardfail) audit.**

| gate | pass | detail |
|---|---|---|
| route | ✓ | 1개 라우트 응답 OK |
| types | ✓ | 에러 0 |
| static | ✓ | 위반 0 |
| lint | ✓ | 위반 0 |
| weights | ✓ | 3종 (렌더 실측) |
| sweep | ✓ | 전 폭 오버플로 0 |
| focus | ✓ | 포커스 표시 0건 누락 |
| console | ✓ | 메시지 76건 · 결함 0 |
| a11y | ✓ | 97 · 실패 감사 `listitem` (기록용 — 승격 하드페일 목록에 없음) |
| perf | ✓ | 94 |

Same defect class as candidate b, reproduced independently: the risk-panel `<ol>` carried
`role="tabpanel"` directly, overriding its native `list` role for the same reason. Moved
`role="tabpanel"`/`aria-labelledby` onto a wrapping `<div>` and let the inner `<ol>` keep its
native role. This is the round's one cross-candidate pattern worth a LEARN delta (see
DECISION.md §5).

**Re-run after the fix — PASS, clean.**

| gate | pass | detail |
|---|---|---|
| route | ✓ | 1개 라우트 응답 OK |
| types | ✓ | 에러 0 |
| static | ✓ | 위반 0 |
| lint | ✓ | 위반 0 |
| weights | ✓ | 3종 (렌더 실측) |
| sweep | ✓ | 전 폭 오버플로 0 |
| focus | ✓ | 포커스 표시 0건 누락 |
| console | ✓ | 메시지 75건 · 결함 0 |
| a11y | ✓ | 100 |
| perf | ✓ | 93 |

## 생존 요약

3/3 candidates survive the hard gate, all a11y 100 / perf 93-97 on final state. No JUDGE panel
was convened this round — see DECISION.md §0-0 and §4 for why (no Agent/Task subagent-spawn tool
in this session, and the self-judged fallback's ledger write was blocked by the platform's
auto-mode permission classifier). This round closes `no_winner: true` with these three gate-clean
candidates left unjudged in `app/src/app/landing-evolve/r66/{a,b,c}`.
