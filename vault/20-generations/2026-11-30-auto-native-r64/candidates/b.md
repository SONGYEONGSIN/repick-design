# Candidate B — Send Balance to a User

A plain, non-pinned validated form screen for sending part of the sender's in-app wallet balance peer-to-peer to another repick user, with live insufficient-balance validation shown inline next to the amount field and an in-place success transition instead of a modal or toast.

## 브리프에 없던 것

1. ① 보낼 금액의 상한/단위를 어떻게 둘지 결정해야 했다.
   ② 잔액(`CURRENT_BALANCE = 182500`, KRW)을 초과하면 즉시 전송 불가 처리하고, 그 외 하한은 "0보다 큰 금액"만 요구했다(최소 전송액 같은 별도 정책은 두지 않음).
   ③ 브리프가 "exceeds balance → disable + inline reason"만 명시했으므로, payout 등 기존 화면이 쓰는 별도의 최소 전송액 정책을 가져오지 않고 가장 단순한 규칙(>0 && <= balance)을 임의로 선택했다.

2. ① 수신자 목록의 데이터 모양(아바타 표현 방식 포함)을 정해야 했다.
   ② 이름 + `@handle` + 이니셜 한 글자 아바타(스와치 배경 1~3 순환)로 구성한 5명의 고정 연락처 목록을 만들었다.
   ③ 사진 업로드/실제 이미지 자산이 브리프에 없어, 기존 아카이브의 사진-그리드 계열 화면들이 쓰는 `swatch1/2/3` 중립 플레이스홀더 토큰 관례를 그대로 재사용해 아바타를 대신했다(토큰 주석에 명시된 "neutral avatar/photo placeholder" 용도와 일치).

3. ① 수신자 검색/선택 picker를 어떤 상호작용으로 구현할지 결정해야 했다.
   ② 검색창은 고정된 5명 배열을 로컬에서 이름/handle 문자열로 필터링하는 순수 로컬 필터로 구현했고, 네트워크 호출이나 디바운스 등 "live search"처럼 보이는 비동기 동작은 전혀 넣지 않았다.
   ③ 브리프가 "a short list of recent contacts — deterministic data, not live search"라고 명시했으므로, 검색 입력 자체는 허용하되 그 뒤에 비동기/지연 동작을 두지 않는 쪽으로 임의로 해석했다(일반적인 "클라이언트 사이드 필터는 live search가 아니다"라는 상식적 구분).

4. ① "Send" 버튼이 비활성 상태일 때의 시각적 표현(색/텍스트 색)을 정해야 했다.
   ② 배경은 `tokens.color.border`, 텍스트는 `tokens.color.faint`로 바꿔 명백히 눌리지 않는 상태로 보이게 했다.
   ③ 토큰 목록에 "disabled button" 전용 색이 없어, 근단색조 DNA 안에서 가장 중립적인 두 토큰(border/faint)을 조합해 임의로 정했다(accent를 흐리게 하는 대신 완전한 중립색으로 바꿔 accent=단일 강조색 규칙을 지켰다).

5. ① 전송 완료 후 폼 필드(수신자/금액/노트)를 그대로 둘지, 비우거나 잠글지 결정해야 했다.
   ② 입력값은 그대로 유지하고, Send 버튼이 있던 자리만 성공 상태 박스로 바뀌는 것으로 했다(필드 리셋이나 비활성화는 하지 않음).
   ③ 브리프가 "button area transitions in place to a confirmed success state"라고 버튼 영역만 지정했으므로, 그 외 필드 처리 방식은 명시가 없어 가장 적은 변경(필드는 그대로 두고 버튼 자리만 교체)을 임의로 선택했다.
