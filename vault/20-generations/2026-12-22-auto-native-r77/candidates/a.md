# a — Request Early Escrow Release

A single-sale screen where a seller can ask for their escrowed payout to be released before the standard hold period's automatic release time, showing the sale context, the held amount, a deterministic live countdown to auto-release, and a destructive-confirm-in-place "Request Early Release" action.

## 브리프에 없던 것

- ① 브리프는 조기 해제를 요청하는 것 자체가 셀러에게 어떤 득실을 주는지(완전히 공짜인지, 뭔가 대가가 있는지) 명시하지 않았다. ② 조기 해제 시 1.5%의 expedite fee가 escrow 잔액에서 차감되도록 했고(`EXPEDITE_FEE_RATE`), 확인 문구와 완료 문구 모두에 순수령액(net amount)을 명시했다. ③ 실제 마켓플레이스 에스크로/조기 정산 서비스들(예: 인보이스 팩토링, 조기 정산 수수료)에서 흔한 관행을 참고한 임의 결정 — "왜 기본값이 자동 해제인가"에 대한 설득력 있는 이유가 필요했고, 대가 없는 조기 해제는 액션 자체의 의미를 약화시킨다고 판단했다.
- ① 조기 해제를 "요청"한 뒤 화면이 어떤 상태로 끝나야 하는지(바로 완료 처리? 계속 대기?) 브리프에 없었다. ② Confirm 이후 band를 세 번째 터미널 상태("requested")로 전환시켜, 고정된 요청 ID(`EARLY_RELEASE_REQUEST_ID`)와 "영업시간 4시간 내 검토 완료" 안내를 보여주되 자동 해제 카운트다운은 계속 보이도록 했다(검토가 늦어지면 자동 해제가 그대로 안전망 역할). ③ GENERATION.md §3의 "destructive-confirm-in-place" 패턴을 withdraw류 2단계(confirm→done)가 아니라 3단계(idle→confirming→requested)로 확장한 임의 설계 — 실제 조기 해제 승인은 즉시 처리되지 않는 리뷰 프로세스라는 도메인 특성을 반영.
- ① 카운트다운의 시각적 포맷(초 단위까지 보여줄지, 일 단위를 어떻게 표기할지)이 브리프에 없었다. ② "1d 06:42:18"처럼 하루 이상 남았을 때만 접두사로 날짜를 붙이고, 그 외엔 "HH:MM:SS"만 보여주는 `formatReleaseCountdown` 헬퍼를 새로 작성했다(기존 LiveAuctionScreen의 `formatCountdown`/`pad2`와는 이름·분기 로직이 다름). ③ 임의 결정 — 에스크로 보류 기간은 경매 종료 카운트다운보다 길게(72시간 보류 중 일부 경과) 설정했으므로 "일" 단위가 실제로 등장할 수 있는 포맷이 자연스럽다고 판단했다.
