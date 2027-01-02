# Candidate c — "Grid"

One-line concept: a four-category risk selector (tablist pattern, roving tabindex, arrow-key
navigation) drills into one inspection category at a time — the hero's panel and every bag
card's highlight border/full-report both read the same selected category, which defaults to
"Authenticity" (not an empty state).

Macro skeleton: hero-as-risk-drilldown (discrete single-select categorical input → text panel +
card-highlight output), light theme, sky accent, no display face (Pretendard only).

## 브리프에 없던 것

1. **무엇을 정해야 했나**: 디스플레이 활자를 지정할지 여부 — 이번 라운드 금지 축 체크에서 최근
   2라운드 승자(r65=wide, r64=none)를 피하라는 지침과, mono(카탈로그 최다 13건)를 피하라는 지침이
   동시에 걸려 **세 whitelist 모두 회피 대상**이 되는 상황이었다.
   **무엇으로 정했나**: 디스플레이 활자를 아예 지정하지 않음(Pretendard 단일, "0종").
   **왜 그렇게 정했나**: 활자 지정은 "이 라운드에서 쓸 수 있는 것"이지 "반드시 써야 하는 것"이
   아니라고 DNA가 명시한다 — 세 선택지가 모두 최근·최다 축과 겹칠 때는 지정 자체를 보류하는 것이
   회피 목록의 취지(과도 수렴 방지)에 더 맞는다고 판단했다. 카탈로그 소급에도 0종 작품이 23/41로
   다수라 이례적인 선택이 아니다.

2. **무엇을 정해야 했나**: "플래그 없음(Flagged)" 상태를 색으로 어떻게 표시할지 — 통상 웹 UI는
   경고를 amber/red 계열로 표시하지만, DNA는 "근접 무채색 + accent 극소량"을 요구하고 이미 sky를
   단일 accent로 썼다.
   **무엇으로 정했나**: "Clear"는 accent(sky-700 채움), "Flagged"는 중립 회색(zinc-200/zinc-700)
   + `AlertTriangle` 아이콘으로만 구분했다(색상 축 추가 없음).
   **왜 그렇게 정했나**: 1차 초안에서 amber-100/amber-800을 썼다가, 이것이 사실상 두 번째 accent
   계열을 만드는 것과 같아 "accent 극소량" 위반 소지가 있다고 판단해 즉시 중립색+아이콘 조합으로
   바꿨다 — "색만으로 의미 전달 금지"(색+아이콘 병행)는 이미 아이콘으로 만족하므로, 색 자체는
   무채색에 머물러도 규칙을 깨지 않는다.

3. **무엇을 정해야 했나**: 탭패널(`role="tabpanel"`)과 그 안의 순서 있는 목록(`<ol>`)을 같은
   엘리먼트에 둘지 분리할지 — 후보 b와 같은 함정(네이티브 리스트 role을 다른 role로 덮어쓰기)이
   여기서는 `<ol>` 자체에 `role="tabpanel"`을 얹는 형태로 재현됐다(1차 Lighthouse 실측: `listitem`
   감사 5건 실패, 하드페일 아닌 기록용 감사였지만 완성도상 방치하지 않았다).
   **무엇으로 정했나**: `role="tabpanel"`을 감싸는 `<div>`로 옮기고 그 안의 `<ol>`은 role 을 얹지
   않은 네이티브 상태로 되돌렸다.
   **왜 그렇게 정했나**: 후보 b에서 바로 전에 겪은 것과 **같은 결함 클래스**(네이티브 리스트
   role을 다른 ARIA role로 직접 덮어쓰면 listitem 이 깨진다)라는 것을 인지하고, 같은 처방(role을
   별도 래퍼로 분리)을 적용했다 — 이 인사이트는 이번 라운드 두 후보에서 독립적으로 재현된
   패턴이라 LEARN 단계의 delta 후보로 가치가 있다고 판단했다.
