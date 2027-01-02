# Candidate b — "Ledger"

One-line concept: a five-item checkbox checklist ("Photo match" through "Return window", each
with a fixed point value summing to 100) drives a live receipt total — the "required bar" — and
every jacket's pass/fail badge recomputes against that bar; unticking a check lowers the bar and
lets more listings clear it.

Macro skeleton: hero-as-verification-receipt (discrete multi-toggle input → itemized-total
output + pass/fail gating badges), light theme, cyan accent, `--font-display-mono`.

## 브리프에 없던 것

1. **무엇을 정해야 했나**: "통과(pass)"를 어떻게 정의할지 — 체크리스트 토글이 "요구하는 항목"이고
   각 재킷은 자신만의 고정된 "완료한 항목" 집합을 갖는데, 둘을 어떻게 비교해 하나의 숫자로 합칠지
   브리프에 없다.
   **무엇으로 정했나**: `coverageWeight = Σ(요구항목 ∩ 완료항목의 weight)`, `coveragePercent =
   coverageWeight / requiredTotal × 100`, `passes = coveragePercent === 100`(요구하는 모든 항목을
   그 리스팅이 전부 완료했을 때만 통과). 기본값(5항목 전부 요구, bar=100)에서 5개 중 1개만 통과,
   authenticity(30점)를 해제하면(bar=70) 2개가 통과 — 두 경우 모두 직접 계산해 확인했다.
   **왜 그렇게 정했나**: "전부 만족"이 "receipt"라는 은유와 가장 맞고, 부분 커버리지만으로 통과시키면
   "바를 낮췄는데도 아무것도 안 바뀐다"는 체감이 생길 위험이 있어 배제했다.

2. **무엇을 정해야 했나**: 체크리스트 `<ul>`에 `role="group"`을 얹을지 — 입력 그룹임을 의미상
   명시하려 했으나, 코어·레포 브리프 어디에도 "네이티브 리스트에 role 을 얹지 마라"는 문장이 없다.
   **무엇으로 정했나**: `role="group"`을 제거하고 `aria-label`만 남겼다(네이티브 `<ul>`의 암묵적
   `list` role 보존).
   **왜 그렇게 정했나**: Lighthouse 1차 실측에서 `role="group"`이 `<ul>`의 암묵 role 을 덮어써
   그 안의 `<li>` 5개가 `listitem` 감사([[page-brief-core]] §1의 "그 밖의 실패 감사" — 기록
   전용이라 하드페일은 아니었다)에서 전부 실패했다. 역할을 지우니 0건으로 해소됐다 — 네이티브
   구조가 이미 올바른 role을 제공하면 거기에 명시적 role을 겹쳐 쓰지 않는 편이 안전하다는 것을
   이번 라운드에서 직접 확인했다.

3. **무엇을 정해야 했나**: "요구하는 항목이 0개"일 때(모든 체크를 해제) coveragePercent를 어떻게
   정의할지 — 0으로 나누기 위험이 있다.
   **무엇으로 정했나**: `requiredTotal <= 0`이면 모든 리스팅을 100%(통과)로 처리한다.
   **왜 그렇게 정했나**: "아무것도 요구하지 않으면 누구나 그 바를 만족한다"가 논리적으로 자연스럽고,
   NaN이나 음수 같은 비정상 상태를 만들지 않는다.
