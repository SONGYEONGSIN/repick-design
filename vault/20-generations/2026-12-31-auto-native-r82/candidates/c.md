# Candidate c — Bulk Archive Listings

A seller-side housekeeping screen for repick listings that have gone stale for one of two distinct reasons the
brief names — unsold for a long time, or manually marked sold somewhere else — surfaced as a single scrollable
`FlatList` of listing rows (title, price, a small status badge pairing an icon glyph with text so the signal
never rides on color alone, and a plain-language status line like "Unsold for 212 days" or "Marked sold on
another app, 5 days ago"). Tapping a row toggles its own checkbox-shaped selection state; there is no separate
"select mode" to enter first. Archiving pulls the selected rows out of the active list immediately (no
confirmation step — see 브리프에 없던 것 below) and replaces the selection bar with a 6-second Undo window that
restores the exact batch if the seller changes their mind.

## Composition
- `SafeAreaView` (`screenSafe`) wraps the whole screen.
- One `FlatList` (`listFill`, with `style={{flex:1}}` set directly on the `FlatList`, not just on
  `contentContainerStyle`) carries the heading, subtitle, and explainer copy as its `ListHeaderComponent`, so
  there's exactly one scrollable surface and no nested-scroll risk. `ListEmptyComponent` covers the
  all-clear state once every stale listing has been archived.
- Each row (`listingCard`) is a single `Pressable` with `accessibilityRole="checkbox"` — the row's checkmark,
  thumbnail swatch, title, price, and status badge are all one unit of meaning ("this listing, selected or
  not"), so there's no separate nested actionable element inside the row that a wrapping `accessible={true}`
  could have swallowed; none is used anywhere in the file.
- A single persistent `actionDock` sits below the `FlatList` as an ordinary flex sibling (not
  `position: absolute`), so it never overlaps the last rows — it just claims its own space when open, which is
  the second of the two layout fixes `GENERATION.md` §7 calls out for this exact `FlatList`-above-bottom-bar
  trap.

## The selection-count-derived contextual bar
`actionDock` is mounted for the screen's entire lifetime with `accessibilityLiveRegion="polite"` fixed on its
container — it is never conditionally mounted or unmounted. Its visibility is computed as
`dockVisible = selectedCount > 0 || pendingUndo !== null`, where `selectedCount` is read straight off
`selectedIds.size` every render (a `Set`, not a counter that could drift). There is no independent "dock open"
boolean: at 0 selected and no pending undo the dock collapses to `height: 0`; the instant either condition
becomes true, `actionDockOpen` gives it real height. Inside, exactly one of three bodies renders: nothing (0
selected, no undo), the "N selected" readout with Archive/Clear buttons, or the "N archived" readout with
Undo/Dismiss buttons — never two at once, because both live inside the same container and `selectAt` (touching
any row's selection) unconditionally clears `pendingUndo` the moment a fresh selection starts. That's what makes
mutual exclusivity with the undo overlay structural rather than a convention to remember: the two states are
mutually exclusive by construction, not by a rule I have to keep honoring by hand.

## Accessibility / live-region placement
- `accessibilityLiveRegion="polite"` lives on exactly one element in the whole screen: the `actionDock`
  container. It is never toggled on/off and never duplicated.
- The one `<Text accessibilityRole="alert">` inside the dock (`dockStatusText`) is the only thing whose content
  changes to produce the announcement — "N listing(s) selected." as the count changes, or "N listing(s)
  archived." once an archive completes. When the dock has nothing to say, the Text node stays mounted with its
  font size/line height collapsed to 0 rather than being removed, so the live region's structure never changes
  shape across states.
- No wrapper `View`/`Pressable` anywhere carries `accessible={true}`; each row's checkbox state and content are
  reachable as one coherent unit precisely because the row is a single leaf-level `Pressable` with a full
  descriptive `accessibilityLabel`, not a composite with nested actionable children that would need splitting
  out.
- Every `accessibilityHint` describes only wired-up behavior (toggling selection, archiving, undoing,
  dismissing, clearing); no hint references anything unbuilt.
- All interactive targets are ≥44×44pt: row `Pressable`s are large by virtue of their padding, `Archive
  selected`/`Undo` buttons are `minHeight: 48` and `flex: 1`, and the small `✕` clear/dismiss buttons are fixed
  44×44.

## 브리프에 없던 것
- ① 브리프는 "archiving ≠ deleting"이라고만 했지, 아카이브 실행 전에 확인(confirm) 단계를 넣을지는 정하지 않았다. ② 사전 확인 모달/스왑 없이 즉시 실행하고, 그 대신 같은 `actionDock` 안에서 6초짜리 Undo 창을 띄우는 쪽으로 결정했다. ③ 아카이브는 레코드를 지우는 게 아니라 활성 매대에서만 빼는, 되돌릴 수 있는 가벼운 동작이라고 브리프 자체가 명시했으므로, 비파괴적 동작에 파괴적 동작급 확인 마찰을 얹는 것은 과하다고 판단했다 — Undo가 실질적으로 더 가벼우면서도 더 정직한 안전망이고, 동시에 브리프가 요구한 "선택 바 vs undo 오버레이 상호배타" 요구사항을 자연스럽게 같은 컨테이너 안에서 풀어낼 수 있었다.
- ① "오래 미판매"가 정확히 며칠부터인지 브리프는 숫자를 주지 않았다. ② `data.ts`에 `daysStale`를 61~312일 범위로 고정해 넣고, 화면 표시용으로만 90일을 "Long unsold"(경고 톤) vs "Unsold"(중립 톤) 배지를 가르는 내부 임계값으로 썼다 — 실제 아무 로직도 이 값에 의존하지 않는다. ③ 특정 숫자가 주어지지 않은 상태에서, 리세일 마켓플레이스 관행상 흔히 쓰이는 "약 3개월" 기준을 합리적 기본값으로 삼았고, 이를 게이팅이 아니라 순수 표시용 톤 구분으로만 한정해 임의의 숫자가 실제 동작에 영향을 주지 않도록 리스크를 낮췄다.
- ① 리스트가 길어질 수 있다는 브리프의 전제(수십 건+) 때문에 "전체 선택"이나 "기간별 필터" 같은 보조 기능을 넣을지 고민했다. ② 둘 다 넣지 않았고, 동작하지 않는 자리표시자조차 두지 않았다. ③ `GENERATION.md` §4의 "힌트가 없는 동작을 암시하지 말라"는 경고는 반대로 읽으면 애초에 화면 어디에도 그런 기능이 있다는 암시 자체를 주지 않는 쪽이 가장 안전하다는 뜻이라, 브리프가 약속하지 않은 기능의 흔적을 화면에 전혀 남기지 않는 쪽을 택했다.
- ① 아카이브된 항목을 실제로 리스트에서 제거할지, 아니면 흐리게 표시만 하고 남겨둘지는 브리프가 정하지 않았다. ② 선택된 항목을 배열에서 실제로 splice해 제거하고, Undo를 누르면 같은 배치를 그대로 앞쪽에 복원해 넣는 방식을 택했다. ③ 화면 설명 카피가 "archiving removes them from the active storefront"라고 명시하므로, 실제로 목록에서 사라지지 않으면 그 카피 자체가 거짓이 된다 — 그리고 Undo가 "되돌린다"고 말하려면 되돌릴 실제 변화가 있어야 하므로, 제거/복원을 실제 상태 변화로 구현하는 것이 유일하게 정직한 선택이었다.
