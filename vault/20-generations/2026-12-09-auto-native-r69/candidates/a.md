# Native candidate A — Direct Deposit Setup

**Screen**: `DirectDepositSetupScreen` — seller onboarding step for enabling automatic payouts, at `native/src/evolve/r69/a/DirectDepositSetupScreen.tsx` (+ `data.ts`).

A scrollable form collects four fields in a fixed order — bank (an inline expandable list of 8 deterministic bank options, not a modal), a 9-digit routing number, a 4–17 digit account number, and the account holder's name — each with its own light inline hint that turns into a specific error line only after the field has been blurred once. Below the scroll, a fixed-position bottom band (Form 1, blocked-workflow) recomputes its message from scratch on every render by checking the four validity booleans in field order and surfacing the first one that fails, as a full sentence ("Add a 9-digit routing number to continue.", etc.); tapping the band while blocked scrolls to that field's recorded layout offset and either focuses its `TextInput` or expands the bank picker. Once all four fields pass, the same band switches to an accent-colored "Save payout details" submit action with no subtext. On tap, the handler snapshots the selected bank's label and the account number's last four digits into local state *before* flipping `submitted`, then locks every input (`editable={false}` / disabled picker) so the frozen confirmation line ("Direct deposit enabled for ••••1234") can never drift even though the (now-inert) field values are still sitting in state. The band's outer `View` carries a single `accessibilityLiveRegion="polite"` that is mounted once for the whole component lifetime — only its inner `Text` content swaps across blocked/ready/done, so there is never a second live region mounted alongside it.

## 브리프에 없던 것

1. 라우팅 번호 형식 — 무엇을 정해야 했나: 라우팅 번호의 길이/문자 제약이 브리프에 없었음. 무엇을 정했나: 정확히 9자리 숫자(`/^\d{9}$/`)로 고정, 비숫자 입력은 즉시 제거(`digitsOnly`). 왜: 미국 ABA 라우팅 넘버 관례를 따르는 것이 "9-digit routing number" 같은 구체적 밴드 문구를 쓸 수 있게 해 가장 테스트 가능한 기준이 됨.

2. 계좌번호 자리수 범위 — 무엇을 정해야 했나: 계좌번호 최소/최대 길이가 브리프에 없었음. 무엇을 정했나: 4~17자리 숫자(`/^\d{4,17}$/`), `maxLength={17}`로 강제. 왜: 실제 은행 계좌번호가 기관별로 폭넓게 다르므로(일부는 4자리대 소액계좌, 대부분 17자리 이하) 과도하게 좁히지 않으면서도 빈 값·한두 자리 오타는 걸러내는 현실적 하한선을 둠.

3. 계좌명의 밴드 우선순위 — 무엇을 정해야 했나: 여러 필드가 동시에 비어 있을 때 밴드가 어떤 필드를 먼저 지목할지 순서가 브리프에 없었음. 무엇을 정했나: 화면에 나열된 순서(은행 → 라우팅 → 계좌번호 → 예금주명)와 동일하게 상단부터 하나씩 검사해 첫 실패 필드를 지목. 왜: 사용자가 위에서 아래로 입력을 진행하는 자연스러운 흐름과 밴드가 가리키는 필드가 항상 일치해야, 밴드를 누를 때의 "다음 미완성 지점으로 이동"이 직관적으로 느껴짐.
