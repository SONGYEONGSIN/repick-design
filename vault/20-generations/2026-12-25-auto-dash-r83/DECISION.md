# auto-dash-r83 — DECISION

## §0 라운드 수 확정 — 스크립트 산출, N=1

호출 시 N=2가 요청됐으나(스케줄된 작업 프롬프트), `node scripts/round-budget.mjs 2` 는 **1** 을 반환했다:

```
$ node scripts/round-budget.mjs --explain 2
1	미채움 0종 — N≥2 의 근거(커버리지)가 없다
```

`app/src/lib/works.ts` 의 `PAGE_TYPES` 18종 전부가 카탈로그에 등재돼 있어 미채움 큐가 0종이다 — §0-0-1 규정대로 **이번 실행은 1라운드만 돈다.** (오늘은 2026-12-25 금요일이라 native 주기 분기도 해당 없음 — `getUTCDay()===1` 아님, 그리고 N=1이라 애초에 그 분기 자체가 적용되지 않는다.)

타깃 선택 스크립트(§0 미충족 타입 우선 → 없으면 dash/landing/native 균등 난수)는 **dash** 를 반환했다.

## §0-0 서브에이전트 가용성 확인

`Agent` 도구 사용 가능 확인됨 — 3개 designer·3개 judge 전부 블라인드·독립 서브에이전트로 생성/판정했다. `self_judged` 플래그 불요.

## 재배정 큐 소비

§1 RETRIEVE에서 `reassign-queue.md` "대기 중" #33(`auto-dash-r82/a` "Routehive" — target-size 하드페일로 2026-12-24 등재)을 확인, 후보 `a`에 그 형태+사유를 그대로 배정했다(아래 §재배정 결과).

## 생성 (3후보, 블라인드 병렬)

- **a** — "Routehive"(재배정): last-mile 배송 dispatch 콘솔, 생성형 hex-grid 서비스구역 지도 + fleet rail + 차량 인스펙터, light/indigo/grotesk.
- **b** — "Slipway"(자유 탐색): 인프라 변경관리 콘솔, 6-레인 칸반(Proposed→Peer Review→Scheduled→Applying→Verified+Reverted), dark/rose/wide.
- **c** — "Quantile"(자유 탐색): ML 피처 드리프트 모니터링 콘솔, 박스플롯 그리드(마스터-디테일 아님 — 그리드 자체가 지배 표면), dark/cyan/mono.

다양성 금지축(`catalog-variety.mjs` 최근 3라운드 승자 기준): 테마 `light` 밴 (r81·r82 승자 2연속 light) → b·c를 dark로 배정, a는 재배정 예외로 원 배정(light) 유지. 액센트·활자 밴 없음(임계 미달).

## §3 하드게이트 — 1-fix 루프 (오케스트레이터가 직접 진단·수정)

### a — 1차 FAIL → 2차 PASS
- `lint`: `data.ts:137` `TERRITORY_OF_VEHICLE` 미사용 변수 — 제거.
- `a11y` 97, `target-size`: 재배정의 "원인 특정" 자체가 또 틀렸다. designer는 유클리드 거리(center-to-center) 30유닛을 분리 기준으로 썼으나, axe `target-size`가 보는 것은 **축별(AABB) 겹침**이다 — 24×24 두 박스는 유클리드 거리 31.5px여도 dx·dy가 둘 다 24px 미만이면 겹친다(dx=23.2, dy=21.4 실측). Playwright로 390/412/1280px 실제 `getBoundingClientRect()`를 직접 측정해 확정(Lighthouse의 "mobile" 프리셋이 390이 아니라 **412px**라는 점도 함께 확인 — [[curation-criteria]] Q12의 실측 전통과 동일 계보). `MARKER_MIN_SEPARATION`을 30→44 유닛(45도 최악각에서도 각 축 24px+ 확보하도록 `24/scale*√2` 역산)으로 수정 → 재측정 전 쌍 축별 겹침 0 확인 → 재게이트 전 항목 통과.

### b — 1차 PASS (1-fix 불요)

### c — 1차 FAIL → 2차 PASS
- `lint`: `DetailPanel.tsx:15` 미사용 import `FOCUS_RING` — 제거.
- `a11y` 100, `label-content-name-mismatch`: 계정메뉴 버튼의 가시 텍스트 "PR"이 `aria-label="Account menu for Priya Raghunathan"`의 리터럴 부분문자열이 아님 → `"PR, account menu for Priya Raghunathan"`으로 교체. 동일 패턴의 다른 버튼(Unpin 등)은 사전 점검해 이상 없음 확인.

3후보 전원 생존. 상세 표는 `SCORES.md`.

## §4 JUDGE 패널 (3렌즈 블라인드 병렬, 후보당 3프레임: 1440·1920(or 1440-s70)·390)

### 렌즈1 (브리프/프로파일 준수) — **1위 b**
b(선택 파급 분리 최고 수준, 완전한 인터랙션 집합) > c(파급 분리는 좋으나 hover가 상시텍스트와 다소 중복) > a(`selectedVehicleId`를 MapCanvas·FleetRail·DetailPanel 3곳에 동일 prop명·순서로 그대로 threading — 브리프가 명시 금지한 안티패턴 그 자체).

### 렌즈2 (상용 SaaS 완성도) — **1위 c**
c(모든 박스플롯 카드가 Q1/median/Q3를 상시 텍스트로, hover는 부가적) > b(카드 밀도는 최고이나 Change-log 테이블 ID가 "CH-4…"로 잘림 + 사이드바가 2항목뿐으로 휑함) > a(지도 중심부 라벨 밀집 — 히트박스 비겹침은 보장했지만 라벨 자체는 겹쳐 보임).

### 렌즈3 (아키타입/구조 차별성) — **1위 c**
**중대 발견 — 전체 카탈로그 교차검증에서 a·b 둘 다 구조적 근접중복을 확인:**
- **a** ↔ `auto-dash-r33/b` "Routeline"(2026-10-01): hex-grid 지도 + rail + 디테일 패널, 선택 동기화 3-페인 구성이 사실상 동형(도메인도 둘 다 배송/물류). `r83/a` 메타데이터·`MapCanvas/FleetRail/DetailPanel` 구성이 `r33/b`의 `region-map/region-rail/detail-panel`과 파일 단위로 거울상.
- **b** ↔ `auto-dash-r54/b` "Gantry"(2026-11-01): N단계 칸반 파이프라인 + 리스크 배지 + move-to-stage 메뉴 + 파이프라인 속도 스트립 + 커맨드 팔레트 구성이 동형(도메인은 ML 배포승인 vs 인프라 변경관리로 다름). 단, b는 `r33/b`에는 없던 환경필터(보드+스탯+로그 3곳 동시 구동)·ephemeral 레인 툴팁·sortable change-log를 추가하고, 실제로 지시받은 대로 선택 파급을 분리(원시 id만 Board/raw, 해석된 객체는 DetailPanel에만)해 `a`보다 확실히 더 분화했다.
- c는 카탈로그 전체 검색(기존 박스플롯 작품 `r31/a`·`r44/c`·`r57/a` 포함)에서 근접중복 없음 — 박스플롯을 "그리드 자체가 지배 표면"으로 쓴 조합은 신규.
1위 c > 2위 b(중복 확인되나 b가 지시받은 차별화를 실제로 이행) > 3위 a(중복 + 안티패턴 선택파급까지 중첩).

### 집계 — **2:1 다수결로 c("Quantile") 승리** (렌즈2·렌즈3 vs 렌즈1). 완전 동률 아님 — tie-break 불요. 억지 승자 아님(전 렌즈 유효, c는 2개 렌즈에서 1위).

### 판정 후 수정 (§3-1) — 불요
c는 하드게이트 1-fix 이후 재판정 대상 산출물과 동일 상태로 판정받았다. 규칙 위반 해소 외 취향성 수정은 하지 않았다.

## 구조적 중복 발견에 대한 처리

렌즈3이 찾은 두 중복은 **이번 라운드의 오케스트레이터가 designer에게 전달한 "중복 금지" 목록의 구조적 허점**을 드러낸다 — 그 목록은 **최근 8라운드(r75~r82)** 의 매크로버킷만 모은 것이었고, `r33`(10월)·`r54`(11월)처럼 더 오래된 라운드의 아키타입은 들어있지 않았다. 브랜드명 중복은 전체 카탈로그를 grep해 잡도록 지시했지만, **매크로-골격 중복**은 "최근 N라운드" 창으로만 회피 목록을 만들어 그 창 밖의 아키타입과 부딪힐 수 있다는 뜻이다. 이는 이번 판정에 큰 손상을 주지 않았다(두 렌즈가 그 결함을 보고도 b·a를 완전히 탈락시키지 않고 다수결 안에서 순위만 낮췄다 — "게이트 탈락은 형태 판정이 아니다"류의 처리와 유사하게, 중복은 렌즈3 점수를 깎되 억지 무효화하지 않았다) — 다만 다음 라운드를 위해 `questions-queue.md`에 신규 질문으로 적재한다(아래).

a는 재배정 사유(target-size)를 완전히 해소했고 그 사실 자체는 유효하지만, 이번에 드러난 중복 발견은 **그 형태를 세 번째로 재배정할 근거를 약화**시킨다 — 세 번째 재배정을 고려한다면 이번엔 `r33/b`와의 중복도 함께 해소해야 한다.

## §5 LEARN — delta 1건 적재

승자 c와 2위 b가 **독립적으로 같은 선택-파급 분리 아키텍처**에 수렴했다(원시 id만 하이라이트용 형제에, 해석된 전체 객체는 단 하나의 디테일 패널에만, 테이블/로그는 완전 비연동) — r17-r25 계보의 세 번째 독립 확인이자 가장 구체적인 "어떻게"를 제공한다. 아래 §7에서 jsonl에 append.

## §6 질문 강제 생성

**신규 질문 (Q90, 가칭)**: 중복-금지 회피 목록을 "최근 N라운드"로 제한해 구성하면, 그보다 오래된 라운드의 매크로-골격과 부딪힐 수 있다 — 이번 라운드 a(`r33/b`와 10주 전 간격)·b(`r54/b`와 8주 전 간격) 둘 다 실증 사례. 임시 가설: 매크로-골격 회피 목록은 "최근 N" 이 아니라 **전체 카탈로그에서 파생한 아키타입 분류 목록**(레이아웃 골격 × 지배 시각화 타입의 조합표)을 유지하며 매 라운드 갱신해야 하는가, 아니면 brand-name처럼 grep 가능한 키워드 세트를 늘리는 것으로 충분한가? `questions-queue.md`에 등재.

## §7 기록

- ledger append: target dash, round auto-dash-r83, winner c, no_winner false, judges {lens1:b, lens2:c, lens3:c}, variety {theme:dark, accent:cyan, face:mono}.
- index.md 갱신.
- 정본(`dash-brief-v3.md`·`design-principles.md`·`page-brief-core.md` 등) 무변경. `/dash` 갤러리·`/v1~v5` 무변경.
- reassign-queue.md: #33 아카이브로 이동(사유 완전 해소 + 판정 경쟁 패배 + 신규 중복 발견 — 세 번째 재배정은 향후 판단에 맡김).
