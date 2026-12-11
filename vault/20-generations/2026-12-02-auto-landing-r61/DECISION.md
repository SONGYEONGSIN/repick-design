# auto-landing-r61 — DECISION

## §0 — 편차 고지
없음. `Agent` 도구 가용 확인됨 — designer 3개·1-fix 중계 3개·judge 3개·post-judgment 중계 1개 전부
실 디스패치, `self_judged` 아님.
이 라운드는 이 스케줄 세션의 2번째(마지막) 라운드다. round-budget: `--explain "2"` → `1`(미채움
0종, 독립 재확인 — 라운드 1 `auto-dash-r71`과 동일 결과이지만 §0 재확인 규칙에 따라 다시 호출).
2026-12-02 UTC 수요일 → native 주기 불발동. 미채움 0종 → 무작위 추첨 → `landing`.

## §1 RETRIEVE 요약
- BRIEF: `design-principles.md` 전문 + `page-brief-core.md`·`page-brief-repo.md` 재확인.
- reassign-queue "대기 중": #28(target:dash)뿐, landing 항목 없음 — 3후보 전부 자유 탐색.
- DELTAS: 76건 open 중 최근(r44+) 17건을 designer 프롬프트에 지시로 직접 삽입 — hero-fold 계보
  (r44~r57 각 하위조항), 재현-일관성 독트린(r49), 토폴로지 서열(r56/r58).
- `/v0-v5` 기본형 + landing-evolve r56-r60 최근 5라운드 컨셉(candidates/*.md)을 읽어 중복 금지
  목록으로 구성.
- `catalog-variety.mjs` banList(최근 3건: dash-r71·native-r65·dash-r70) → `{theme:[],accent:[],
  face:["mono"]}` — **`--font-display-mono` 금지 축**, 3후보 전부 다른 face 배정(grotesk/wide/
  Pretendard-only)으로 회피.

## §2 GENERATE
3개 독립 `general-purpose` Agent 병렬 디스패치(블라인드). 배정:
- **a — "Protect Bundle"**(3-토글 비단조 번들 할인 + 영수증·막대 이중표현, light/emerald/grotesk)
- **b — "Verification Ratchet"**(연속 스크럽 + high-water-mark 래칫 누적상태, dark/indigo/wide)
- **c — 페르소나 리프레임 토글**(이진 입력, 전파폭 축, light/amber/Pretendard-only)

## §3 HARD GATE
상세: [[SCORES]]. 1차 3후보 전원 실패(a: lint1+focus1 / b: lint1+focus3 / c: lint1+a11y96).
**1-fix 전원 해소, 재게이트 전원 10/10 클린** — r71(1개 생존)과 달리 이번은 3파전.

## §4 JUDGE — 3렌즈 블라인드 패널 (3개 독립 신규 `general-purpose` 디스패치, 상호 비공유)
- **렌즈1(브리프/DNA 준수)**: **c 1위 · a 2위 · b 3위.** 결정 축은 hero-fold 뱃지 완전성의 모바일
  390px 실측 — a·b 둘 다 두 번째 상품카드 또는 verified/discount 뱃지가 390px 폴드 밖으로 밀림
  (b가 더 심각: 카드 1개만 겨우 도달), c만 두 카드 전부 4뱃지 완전 노출. 나머지 DNA 축(영문전용·
  웨이트3종·accent 계층·인과일관성)은 3후보 대등.
- **렌즈2(상용 완성도)**: **b 1위 · a 2위 · c 3위.** b는 데이터 정합(68%/3-of-6이 디바이스·
  Value Split·클로징 CTA 3곳에서 완전 일치) + 에디토리얼 밀도(고스트 넘버·Fig 캡션)로 최상위.
  c는 뱃지 라벨에 `truncate`를 걸었는데 그 안에 긴 검색어+가격범위 문자열을 그대로 넣어 1440·
  390 양쪽에서 할인율 숫자 자체가 잘림 — "장식이 아니라 템플릿에 박아넣은 것처럼 보임"으로 최하위.
- **렌즈3(구조 차별성)**: **b 1위 · a 2위 · c 3위.** b는 연속 입력 + high-water-mark 분리 상태
  (뒤로 스크럽해도 획득 뱃지·점수 불변)로 진짜 누적/경로의존 토폴로지. a의 3-토글 비단조 조합
  입력 자체는 **r58의 이미 검증된 토폴로지 재현**으로 판정(단, 영수증+막대 이중표현 출력은 그
  토폴로지와 별개로 신규 가치 인정 — 부분 신규). c의 이진 페르소나 토글은 입력 자체는 최저
  토폴로지(2상태, 메모리없음)이고, 전파폭 축의 신규성 주장도 **r57이 이미 쓴 "페르소나" 분할축**과
  겹쳐 신선도가 깎임 — 렌즈3 3위.

**집계**: 1위 표 **b 2(렌즈2·렌즈3) vs c 1(렌즈1)** — 정상 2:1 다수결(완전동률 아님, tie-break
불요). 이 카탈로그의 기존 다수결(완성도+구조차별성 다수가 브리프 단일위반보다 우선되는 경우는
처음이 아니다 — 단, 렌즈1이 찾은 위반은 "취향"이 아니라 하드하게 특정 가능한 규칙 위반이라
아래 §3-1로 별도 처리한다.

## §3-1 판정 후 수정 (조건부 허용)
렌즈1이 구체적으로 특정한 위반 — b의 `DeviceScrub`가 390px에서 너무 높아 두 번째 상품카드와
verified·discount 뱃지가 폴드 밖으로 밀림 — 은 "형태 판정"이 아니라 이미 기계로 재현 가능한
hero-fold 완성도 규칙 위반이다. **승자(b)에게 모바일 전용 높이 축소만** 지시(스테이지 pill을
아이콘 전용으로, eyebrow/캡션을 `sr-only`로, 간격 축소 — 래칫 로직·기본값·데스크톱 렌더링·접근성
이름(모든 `sr-only` 라벨 보존)은 전혀 변경 금지). 재게이트 10/10 클린 확인, `b-390.png` 재캡처로
두 카드 전부 4뱃지 노출 시각 확인. **순위는 재계산하지 않음** — b는 이미 2:1로 승자였고, 이 수정은
그 승리를 무효화하지도 다른 후보를 승격시키지도 않는다.

## §5 LEARN
delta 1건 적재: "히어로 디바이스 자신의 콘텐츠 밀도(이미지/SVG 종횡비와 무관하게, 쌓인 서브-행·
라벨·뱃지의 개수)만으로도 모바일 390px 폴드에서 증명 카드를 밀어낼 수 있다" — r60의 "디바이스
자체 비주얼(이미지/SVG 종횡비)이 예산을 먹는다" delta를 **종횡비 축에서 콘텐츠-밀도 축으로
확장**(중복 아님, 명시적으로 보완 관계로 연결).

렌즈3이 지적한 두 건의 토폴로지 재현(a≈r58 비단조 3-토글, c≈r57 페르소나 분할축)은 설계규칙이
아니라 이번 라운드의 중복판정 기록이라 delta로 적재하지 않고 여기 서술만 남긴다 — 다음 라운드
배정 시 "3-토글 비단조 조합"과 "페르소나 분할축"을 당분간 회피 목록에 추가로 고려할 가치가 있다.

## §6 지식 정제 게이트
- 신규 delta는 r60 delta와 명시적 보완 관계(충돌 없음) — 별도 L1 유지, 병합하지 않음.
- 재현 주장 없음(1회차) — L2 승격 보류.
- 충돌쌍·메타기준 정당화불가 없음 — `questions-queue.md` 신규 등재 없음.

## §7 기록
- `auto-ledger.jsonl` append: target=landing, round=auto-landing-r61, winner=b, no_winner=false,
  variety={theme:'dark'(검증된 실측값 — `catalog-variety.mjs`의 `themeOf()`가 `theme.ts`의
  리터럴 hex `#0B0B0F`를 못 읽어 "unknown" 반환, Q82와 동일 기존 한계 — 리터럴 hex 직접 확인),
  accent:'indigo', face:'wide'}.
- `vault/index.md` "세대 기록"에 `[[20-generations/2026-12-02-auto-landing-r61/DECISION|
  auto-landing-r61]]` 등재.
- `reassign-queue.md` 변경 없음(이번 라운드 landing 항목 없었음, 탈락자도 없음 — 3후보 전원
  재게이트 클린 생존).
- 정본(`design-principles.md`·`page-brief-core.md`·`page-brief-repo.md`)·`/dash` 갤러리·
  `/v1~v5` 무변경.
- `landing-deltas-provisional.jsonl` append-only(1건). `main` 커밋 없음 — `evolve/dash`만.
- **이 스케줄 세션의 요청된 2라운드가 모두 완료됐다** (라운드1: `auto-dash-r71` winner=c,
  라운드2: `auto-landing-r61` winner=b) — 순차 실행, 라운드2는 라운드1이 append한 delta·
  reassign-queue 상태를 읽은 채로 시작했다(§0 재확인 포함).
