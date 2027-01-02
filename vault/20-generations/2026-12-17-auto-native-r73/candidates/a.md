# auto-native-r73 · candidate a — AuthenticityAppealScreen

## Concept

A single native screen for a seller whose item just failed repick's authenticity
check and who wants to contest that specific, already-decided rejection — not
an account suspension ("Suspended Seller Appeal," elsewhere in this catalog)
and not the authenticator's own triage tooling ("Authenticity Escalation
Case"). The core proof — the item being appealed and the exact reason it was
rejected — stays visible at every phase, in a card above the fold; only the
footer card and the bottom band change shape as the appeal moves through its
states. The default (unsubmitted) view lets the seller optionally check off
evidence (receipt, authenticity card/serial photos, a third-party report,
provenance history) and add a free-text note, then submit — nothing is
gated behind filling those in, since adding evidence should *strengthen* the
case the seller already has (the rejection card itself), not stand between
them and submitting. Once submitted, the evidence/note become a frozen,
read-only record, and a 3-step tracker (Appeal filed → Authenticator review →
Decision) shows progress. From under review, the seller can check for a
decision or withdraw the appeal outright (a destructive exit that ends the
process early without a ruling). The fixed dummy case resolves as
**overturned** — the listing is reinstated — though the component's types and
copy genuinely support the **upheld** branch too; only the one fixed outcome
is exercised by this deterministic build.

## Band mechanism

GENERATION.md §3 is explicit that a blocked workflow gets a state-machine
band, so that's what this screen uses throughout the active appeal:
`unsubmitted → submitted → under_review → resolved`, with a destructive
side-branch `under_review → confirming_withdraw → withdrawn`. Each primary
band button (a) states in one sentence why the listing is still off-market
and (b) advances to the next incomplete point when pressed — "Submit
Appeal," "View Review Status," and "Check for Decision" each do exactly
that. The withdraw path reuses the §3 destructive-confirmation *shape* (the
band itself flips in place into a Cancel/Withdraw Appeal two-button row,
no separate Alert) but with fresh control flow and copy for this domain —
withdrawing one's own appeal, not shipping to an unverified address or any
other sibling screen's destructive action. Once the appeal is resolved or
withdrawn, the band stops asking "why can't I proceed" and becomes a plain,
always-visible action bar per §3's read-only-record rule: "Acknowledge
Decision" (a real action — it sets `acknowledged` and the band then shows a
static confirmation line) or, after a withdrawal, "Submit a New Appeal" (a
real reset of the whole flow), rather than a dead button or no button at all.

Per the provisional delta on over-announcement: the band's persistent
explanatory sentence is plain text and re-renders freely (e.g. while the
seller toggles evidence chips or types a note). The transition announcement
is isolated in a `React.memo`'d `Announcer` that only re-renders — and so
only re-fires to assistive tech — when the announcement string itself
changes, i.e. only at a genuine phase transition, never from ordinary
evidence-list browsing or note editing in the same render pass.

## Check string

`Appeal Authenticity Decision`

(the screen's `<Text accessibilityRole="header">` heading; renders unconditionally in the default `unsubmitted` phase)

## 브리프에 없던 것

1. **무엇을 정해야 했나**: 브리프의 예시 상태기계(`submitted → under_review →
   upheld/overturned`)에는 없던 "appeal 철회" 분기를 추가할지.
   **무엇으로 정했나**: 추가함 — `under_review`에서 `confirming_withdraw`를 거쳐
   `withdrawn`으로 가는 파괴적 종료 경로를 별도로 둠.
   **왜**: §3이 말하는 "밴드 자신을 Cancel/Confirm 두 버튼 행으로 전환"하는
   파괴적 확인 패턴을 상태기계 밴드와 한 화면 안에서 함께 보여주는 것이 이
   도메인에서 자연스럽다고 판단함(일반적인 RN/UX 관행 — 사용자가 자신이 제출한
   요청을 취소할 수 있는 것은 흔한 패턴). 다른 화면의 상태 이름이나 카피를
   그대로 가져오지 않고 이 도메인에 맞는 이름("confirming_withdraw",
   "withdrawn")과 문장을 새로 지음.

2. **무엇을 정해야 했나**: 증거(evidence)나 메모 없이도 appeal 제출이 가능해야
   하는지, 아니면 최소 1개를 요구해야 하는지.
   **무엇으로 정했나**: 전혀 요구하지 않음 — "Submit Appeal" 버튼은 항상 활성.
   **왜**: provisional delta #3이 "상호작용은 핵심 증거를 강화해야지, 그 앞을
   막아서는 안 된다"고 명시함. 또한 현실적으로 모든 appeal에 서류 증거가
   있는 것은 아니며(예: "사진을 다시 봐 달라"는 주장만으로도 appeal이 성립),
   증거를 강제하면 이 원칙과 충돌한다고 봄.

3. **무엇을 정해야 했나**: 고정 더미 `RESOLUTION`을 upheld/overturned 중 어느
   쪽으로 할지 — 브리프는 "최소 3개 상태"만 요구하고 양쪽 분기를 모두 실제로
   타게 하라고는 요구하지 않음.
   **무엇으로 정했나**: `overturned`로 고정하되, 코드 자체는 두 outcome을
   모두 다루는 진짜 분기(`RESOLUTION.outcome`에 대한 타입과 렌더 분기, 그리고
   별도의 `UPHELD_REVIEWER_NOTE`)로 작성함.
   **왜**: 임의 선택(둘 다 그럴듯한 데모가 되지만, 재심에서 뒤집히는 결말이
   "판매자가 실제로 옳았을 수도 있다"는 이 도메인의 전제를 더 완전하게
   보여준다고 판단) — 다만 타입을 실제 유니온으로 유지해 다른 쪽 분기가 죽은
   코드로 남지 않게 함.

4. **무엇을 정해야 했나**: 철회 후 "새 appeal 제출 가능 여부"를 appeal 윈도우
   마감일과 오늘 날짜를 실제로 비교해서 계산할지.
   **무엇으로 정했나**: 계산하지 않고 `CAN_FILE_NEW_APPEAL = true`라는 고정
   불리언 상수로 둠(날짜 문자열 파싱/비교 로직을 작성하지 않음).
   **왜**: §5가 `Date.now()`/인자 없는 `new Date()`를 금지함. 더미 날짜
   *라벨 문자열*을 놓고 수동 파싱 비교 로직을 새로 짜는 것은 이 데모의
   목적에 비해 불필요하게 취약한 코드를 추가하는 것이라 판단해, "결정론적
   더미 값"이라는 규칙의 취지에 더 맞는 고정 불리언을 택함(자의적 선택).

5. **무엇을 정해야 했나**: appeal 대상 아이템의 구체적 종류와 가격대.
   **무엇으로 정했나**: $4,850 Chanel Classic Flap 핸드백, 거절 사유는
   "HARDWARE_STAMP_MISMATCH"(시리얼 스티커가 알려진 생산 범위와 불일치).
   **왜**: 리세일 마켓플레이스에서 authenticity 분쟁은 핸드백·시계·스니커즈
   같은 고가 럭셔리 품목에서 가장 흔하고, 4자리 가격은 §5가 요구하는
   손수 짠 자리수 그룹핑 헬퍼(`formatUsdFromCents`)가 실제로 할 일이 있게
   만들어줌(임의 선택 + 일반적 도메인 지식).

6. **무엇을 정해야 했나**: 거절을 내린 쪽을 화면에 어떻게 지칭할지(특정
   심사자 개인 이름을 줄지, 팀 단위로 익명화할지).
   **무엇으로 정했나**: "Repick Authentication Team"이라는 익명 팀 라벨로
   고정하고 개인 이름은 전혀 쓰지 않음.
   **왜**: §3의 "서비스급 절제" 원칙과, 특정 개인을 비난/지목하는 듯한 카피를
   만들지 않는 것이 안전하다는 일반적 판단(자의적 선택이지만 보수적인 쪽을
   택함).

7. **무엇을 정해야 했나**: 진행 상태를 보여주는 3단계 스테퍼(Appeal filed /
   Authenticator review / Decision)를 둘지 — 브리프는 밴드의 동작만 규정하고
   이런 시각적 진행 표시기를 요구하지 않음.
   **무엇으로 정했나**: 둠 — 항상 보이는 "핵심 증거"의 일부로 취급함(상태
   자체를 눈으로 볼 수 있게).
   **왜**: provisional delta #3의 "기본 상태에서 핵심 증거/액션이 항상
   보이게 하라"는 지시를 밴드의 설명 문장뿐 아니라 화면 전체의 디자인
   원칙으로 확장 적용함 — 여러 단계를 거치는 막힌 워크플로에서 진행 상태
   표시기는 모바일 앱 전반에서 흔한 관용구(일반적 RN/모바일 관행).
