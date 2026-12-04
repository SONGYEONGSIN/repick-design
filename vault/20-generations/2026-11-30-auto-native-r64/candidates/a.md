# Candidate a — Account Deletion Request

A one-shot, irreversible buyer+seller account-closure flow: pick a leaving reason, read the itemized irreversible-consequence list (listings gone, buyer history erased, wallet balance forfeited if not withdrawn, reputation lost), explicitly check an acknowledgment box, then the confirming surface itself flips from a single "Request Account Deletion" button into a Cancel / Permanently-Delete row inside one `accessibilityLiveRegion="polite"` panel whose status sentence alone carries `accessibilityRole="alert"`.

## 브리프에 없던 것

1. ① 탈퇴 사유 목록의 구체적 항목과 개수를 정해야 했다. ② 5개: 미사용/개인정보 우려/불쾌한 경험/타 플랫폼 이동/기타. ③ 일반적인 계정 삭제 설문 관행(어느 서비스든 탈퇴 사유는 4~6개의 상호배타적 라디오 옵션으로 수렴한다)을 따른 임의 선택이며, 다른 화면의 문구를 베끼지 않고 새로 썼다.
2. ① "진행 가능 여부가 바뀌는 지점"이 정확히 어디인지 정해야 했다(라이브리전을 중복 배치하면 안 되므로). ② confirmPanel 뷰 하나에만 `accessibilityLiveRegion="polite"`를 달고, 그 안의 상태 문장(statusText) 하나에만 `accessibilityRole="alert"`를 달아 Request→Confirming→Submitted 세 상태 전환 모두를 이 한 문장이 흡수하게 했다. ③ 브리프의 "정확히 진행 가능성이 바뀌는 곳에만 적용, 같은 탭에 두 리전이 동시에 안내하면 안 된다"는 제약을 지키기 위한 임의적이지만 유일하게 안전한 설계 선택.
3. ① 지갑 잔액 관련 문구에 실제 숫자(통화 금액)를 넣을지 정해야 했다. ② 숫자를 전혀 넣지 않고 "먼저 인출해야 한다"는 규칙만 텍스트로 서술했다. ③ 브리프의 tabular-nums 관련 힌트가 "이 화면에는 통화 수치가 없다"고 명시했으므로, ₩ 렌더링 버그와 무관하게 숫자 자체를 배제하는 쪽을 택함 — 임의 선택이 아니라 브리프 힌트를 그대로 따른 결정.
4. ① 체크박스/라디오 마커를 커스텀 그릭으로 그릴지, 어떤 글리프를 쓸지 정해야 했다. ② 체크 표시는 유니코드 체크마크(✓) 한 글자, 라디오는 원형 View(테두리/채움)로 구현. ③ 이모지 금지 규칙을 지키면서도 "lucide-style vector icon placeholder as plain Views/Text glyphs" 허용 범위 안에서 가장 단순한 선택지로 임의 채택.
5. ① 삭제 버튼과 확인 버튼의 색을 accent(인디고)로 할지 danger(빨강)로 할지 정해야 했다. ② 두 버튼 모두 `tokens.color.danger`를 배경으로, 텍스트는 `tokens.color.onAccent`(흰색)를 사용. ③ 파괴적·비가역적 행동이므로 DNA의 "danger 토큰은 특정 경고 어포던스에 한정, 전체 캔버스는 근단일색조"라는 규칙에 따라 버튼 레벨에서만 danger를 쓰고 캔버스는 흰색 유지 — onInk 대신 onAccent를 쓴 것은 "색이 있는 액션 서피스 위의 글자"라는 의미에 onAccent 쪼이 더 가깝다고 본 임의 판단(두 토큰 모두 값은 #ffffff로 동일하여 접근성에는 차이 없음).
6. ① 제출 후(submitted) 상태에서 사유 선택/체크박스를 계속 보여줄지, 숨길지 정해야 했다. ② 계속 보이게 하되 `disabled`/`accessibilityState.disabled`로 잠가서 더 이상 상태를 바꿀 수 없게 함. ③ 다른 화면을 베끼지 않고, "비가역 행동 후에는 이미 제출한 선택의 기록을 지우지 않는다"는 일반적인 폼 UX 관행을 임의로 적용.
