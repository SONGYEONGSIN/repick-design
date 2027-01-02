# b — Seller Multi-Currency Pricing Preview

A seller-facing screen that converts one listing's real USD price into five buyer-facing currencies (EUR/GBP/CAD/JPY/KRW) at fixed preview rates, lets the seller override each currency's rounded display price via rounding presets or a custom amount, and shows a dirty-state Save/Discard band only once at least one currency's displayed price has diverged, uncommitted, from its saved baseline.

## 브리프에 없던 것

- ① 브리프는 "override"가 셀러의 실제 저장(committed) 상태와 어떤 관계인지 명시하지 않았다(모든 변경이 즉시 저장되는지, 세션 내 임시 상태인지). ② `pendingOverrides`(아직 저장 안 됨)와 `savedOverrides`(이미 저장된 override)를 별도 state로 분리하고, 화면이 열릴 때 JPY 하나는 이미 `savedOverrides`에 들어있는 상태로 시작하게 해서 "저장된 override"와 "대기 중(pending) override"가 같은 뱃지로 뭉개지지 않게 했다. ③ dirty-state band의 존재 이유 자체가 "아직 커밋되지 않은 변경"인데, 이미 커밋된 override까지 dirty로 잡으면 화면을 열자마자 band가 떠 있는 모순이 생기므로 두 계층 분리가 필수였다.
- ① 브리프는 "nicer number로 반올림"이 구체적으로 어떤 규칙인지 정하지 않았다. ② 통화마다 고정된 기본 반올림 step(JPY/KRW는 100/1,000 단위, EUR/GBP/CAD는 1단위)으로 `niceDefaultFor`를 계산하고, 그 외에 "참가격(charm pricing, …99 / …900)"과 두 단계의 대체 반올림 step을 프리셋 칩 3개로 제공했다. ③ 임의 결정 — 소매에서 흔한 끝자리-9 관행 하나와, 더 거칠게/더 세밀하게 반올림하는 두 선택지를 같이 주면 override가 "숫자 하나 타이핑"으로만 국한되지 않고 통화 변환 도메인다운 선택지처럼 보인다고 판단했다.
- ① 저장/취소 band가 "몇 개 바뀌었는지"를 등장·소멸·개수변화 각 시점에 어떻게 안내해야 하는지 브리프에 구체적 알고리즘이 없었다. ② `pendingCount`가 이전 값과 실제로 다를 때만 발화하는 단일 ref 비교 effect로 등장/개수변화 알림을 만들고, Save·Discard처럼 사용자가 직접 유발한 소멸은 해당 핸들러 안에서 ref를 먼저 0으로 맞춰 effect의 generic 메시지가 그 직접 메시지를 덮어쓰지 않게 했다. band가 완전히 사라진 뒤에도 방금 전 발화가 스크린리더에 다 전달될 시간을 주기 위해, 화면엔 보이지 않는 1×1·opacity 0 Text 하나를 같은 live region 안에 잠깐 남겼다가 지운다. ③ "화면에 live region을 두 개 두지 않는다"와 "사라지는 전환도 알려야 한다"가 서로 당기는 지점이어서, band를 완전히 unmount하는 대신 live region 컨테이너 자체는 항상 유지하고 그 안의 보이는/안 보이는 콘텐츠만 바꾸는 절충을 택했다.
