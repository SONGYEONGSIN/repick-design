# Candidate b — Mark a Listing as Sold Outside repick

## Concept

`MarkSoldElsewhereScreen` lets a seller close out one active listing that sold through a channel
outside repick — in person, another marketplace, a friend — without waiting for an in-platform
sale to complete. The listing's summary (title, condition, price) and the exact consequences of
closing it out this way (how many pending offers will be cancelled, how many watchers will be told
it's no longer available) are both visible with zero taps, above a one-tap optional "how did it
sell" note and a single primary action. Pressing that action doesn't fire immediately — it can't be
undone from this screen, so it turns into an explicit Cancel/Confirm step before anything happens,
and a plain archived-status card afterward.

## Band / confirmation mechanism

Chosen: **destructive confirmation, in place of the primary button itself** — exactly the
GENERATION.md §3 pattern for an irrecoverable action: "파괴적 행동 확인은 밴드 자신을
Cancel/Confirm 두 버튼 행으로 전환(별도 Alert 금지), 확인 문구를 같은 라이브 리전이 낭독."

Reasoning:

- This is explicitly destructive and irrecoverable *from this screen*: marking a listing sold
  elsewhere archives it and cancels any pending repick offers and watcher interest on it. Unlike
  the Away-Mode-style toggle this round's earlier (withdrawn) draft explored, there's no "flip it
  back" undo path sitting right next to the control — so a lightweight toast-only confirmation
  would understate the stakes, and a bare disabled-until-something button would leave the seller
  guessing why (explicitly penalized by GENERATION.md §3).
- It is also not a multi-step blocked workflow (nothing is "incomplete" that needs walking
  through), so a state-machine band doesn't fit either — there's exactly one decision point.
- Resolution: tapping the primary "Mark as sold outside repick" button doesn't act immediately. It
  swaps that same bottom region into a Cancel/Confirm row, and the live region's one `alert` line
  states the listing name, the pending-offer count, the watcher count, and "This can't be undone
  here" in the same sentence it announces — satisfying "확인 문구를 같은 라이브 리전이 낭독"
  without a native `Alert.alert()`.
- After Confirm, the card area switches to a terminal "Archived — sold outside repick" state (a
  read-only record of what just happened, not an active control), and the live region announces
  the outcome sentence once. This is the screen's second and last genuine transition; nothing else
  on the page re-triggers an `alert`.
- The optional "How did it sell?" reason chips never gate the primary action — they default to a
  preselected value ("In person") so the button is never in a mystery-disabled state, and
  selecting a different chip is a plain preference update, not a transition, so it never touches
  the live region. This keeps the core proof (listing, impact numbers, primary action) reachable
  with zero taps and makes the one interaction that exists (choosing a reason) optional texture
  rather than a gate in front of the action, per this round's provisional delta on not delaying the
  core action behind extra taps.
- Scope: single-item only, not a multi-select list of candidate listings. In the real app this
  screen is reached from a specific listing's own detail page, so there is exactly one target
  listing — the brief's phrasing ("Mark **a listing**") matches a focused single-target screen, and
  adding a bulk multi-select picker on top would be unrequested scope creep this round didn't ask
  for.

## Render-check string

`"Mark Sold Elsewhere"` (20 chars) — the screen's `<Text accessibilityRole="header">` text and the
exported `SCREEN_TITLE` constant in `data.ts`.

## 브리프에 없던 것

1. **무엇을 결정해야 했나:** 화면이 리스팅 하나만 다루는지, 여러 개 중 고르는 목록형인지.
   **무엇을 결정했나:** 단일 리스팅 전용 화면으로 결정(목록 선택 UI 없음).
   **왜:** 브리프 문구가 "a listing"(단수)이고, 실제 앱에서는 리스팅 상세 화면에서 진입하는
   동작이라고 보는 게 자연스럽다 — 코디네이터가 "decide yourself"라고 명시했으므로 임의 선택이되,
   브리프의 단수 표현을 따른 근거 있는 선택.

2. **무엇을 결정해야 했나:** "어떻게 판매됐는지" 이유/채널 필드를 둘지, 두면 필수인지 선택인지.
   **무엇을 결정했나:** 둔다 — 단, 항상 선택 완료 상태(기본값 "In person")로 시작하는 선택적
   칩 그룹으로, 주 액션을 절대 막지 않는다.
   **왜:** 코디네이터가 명시적으로 "이유/채널 필드가 있는지"를 결정 사항으로 짚었다. 필수로
   만들면 "비활성 버튼을 두고 사용자가 이유를 찾게 하는 밴드"(GENERATION.md §3에서 감점 대상)가
   될 위험이 있어, 항상-선택된-기본값 방식으로 그 리스크를 원천 차단했다.

3. **무엇을 결정해야 했나:** 확인 전/후로 영향받는 두 숫자(대기 중 오퍼 수, 워처 수)를 몇으로
   둘지, 그리고 확정 후 화면이 어떤 모습이어야 하는지(사라지는지, 터미널 상태 카드로 남는지).
   **무엇을 결정했나:** 2개 오퍼 / 7명 워처로 고정. 확정 후에는 리스팅 카드 아래 영역이 터미널
   "Archived — sold outside repick" 기록 카드로 바뀌고, 주 액션 버튼과 이유 선택 UI는 사라진다.
   **왜:** 완료된 결과를 보여주는 read-only 기록이 되는 게 GENERATION.md §3의 "이미 끝난 결과를
   보여주는 화면" 원칙과 맞다고 판단(일반적인 모바일 앱 관례 — 완료된 파괴적 액션 뒤에 같은 버튼을
   다시 누를 수 있게 남겨두지 않는다).

4. **무엇을 결정해야 했나:** 가격을 어떤 형식으로 보여줄지(통화 포맷팅 헬퍼).
   **무엇을 결정했나:** `.toLocaleString("en-US")` 대신 직접 짠 `formatUsdFromCents` 헬퍼로
   달러·콤마·센트를 수동 조립.
   **왜:** GENERATION.md §5가 명시적으로 요구한 사항(Hermes Intl 이식성 문제) — 임의 선택이
   아니라 브리프 직접 반영.

5. **무엇을 결정해야 했나:** 기존에 이미 정본에 들어간 `evolve/r39/b/VacationModeScreen`(처음
   받은 "Away Mode" 과제가 중복 판정된 원인)과 코드 표면이 겹치지 않게 하는 구체적 방법.
   **무엇을 결정했나:** 스타일 키 이름(`confirmRow`, `impactCard`, `archivedCard` 등)과 문구를
   이 도메인 전용으로 새로 지었고, 애초에 메커니즘 자체가 다르다(저쪽은 dirty-form
   Save/Discard, 이쪽은 되돌릴 수 없는 단일 액션의 Cancel/Confirm).
   **왜:** GENERATION.md §3 마지막 문단("형태를 맞게 골라도 코드 표면까지 닮으면 진다")을 이번
   라운드에서 두 번째로 신경 쓴 지점 — 코디네이터의 재할당 메시지가 지적한 실패를 반복하지 않기
   위함.
