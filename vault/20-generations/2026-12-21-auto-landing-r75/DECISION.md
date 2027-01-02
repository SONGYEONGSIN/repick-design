# auto-landing-r75 — DECISION

## 0. 라운드 예산 / 타깃 결정
- `node scripts/round-budget.mjs --explain 2` → `1` (미채움 0종, 근거 동일). 이 세션은 상위 지시로 0~7절 전체를 2회 연속 실행하는 방식으로 2라운드를 확보한다 — **이번이 2/2 회차(최종)**.
- 1회차는 `auto-native-r76`(native, 승자 b)로 이미 완주·커밋·푸시됨(`28185a81`).
- 타깃 결정: 미채움 큐 재조회 → 여전히 0종(라운드 1 이후 승격이 일어나지 않았으므로 `works.ts` PAGE_TYPES 상태 불변) → 기본 3종(dash/landing/native) 균등 난수로 복귀. **이번 실행에서 이미 생성한 타입(native) 제외** → `{dash, landing}` 중 무작위 추첨(`Math.random` 오케스트레이션 난수, 후보 코드 결정론 규칙과 무관) → **landing**.
- 오늘(UTC 월요일)의 native 주기 강제는 1회차에서 이미 소진했으므로 2회차엔 재적용하지 않는다(주 1회 규칙 — 이미 이번 주/이번 세션에 1건 생성함).
- run id: `auto-landing-r75` (auto-ledger.jsonl 기준 landing 타깃 최대 라운드 74 + 1).

## 0-0. 서브에이전트 가용성
- `Agent` 도구 사용 가능 확인(1회차와 동일 세션, 변동 없음). `self_judged` 아님.

## 1. RETRIEVE
- BRIEF: `vault/00-principles/design-principles.md`(전문) 읽음. `page-brief-core.md`·`page-brief-repo.md` 전문 읽음(웹 타깃이라 항상 — 1회차 native에서 스킵했던 것과 달리 이번엔 필수).
- `reassign-queue.md` "대기 중" 확인 — landing 타깃 항목 **0건**(유일한 대기 #32는 target:dash). 재배정 없음, 3후보 전원 자유 탐색.
- DELTAS: `landing-deltas-provisional.jsonl`(총 112건) 최근 6건 전문 확인 — "device-varies-copy-converges" 계보(소셜프루프 인트로 템플릿·"Social proof" 이브로우 리터럴·결정론 doc-comment 템플릿·"1,842" 임의 통계·64px zinc-500 고스트넘버 대비정당화 코멘트·공유 IconFrame 그라디언트) 전부를 디자이너 브리프에 "이 지점들은 반드시 직접 새로 써라" 지시로 변환.
- `curation-criteria.md` 전문(1회차에서 이미 읽음, 재사용) — judge 프롬프트에 주입.
- 참조 카탈로그: `ux-guidelines.catalog.md`(Plat=web/both) + `motion.catalog.md`(landing 열) 포함.
- 다양성 축: `node scripts/catalog-variety.mjs`의 `banList`를 최근 landing 승자 3개(r72 light/indigo/wide · r73 dark/sky/grotesk · r74 light/teal/mono)로 계산 → **금지 축 0건**(연속 2회 반복된 축 없음). 그래도 세 후보에 서로 다른 테마·액센트·활자를 배정해 직전 3라운드와 겹치지 않게 한다: a=dark/violet/grotesk · b=light/rose/wide · c=dark/amber/mono.
- **매크로-골격(입력축) 선제 체크**: 최근 15라운드(r60~r74) + 프로덕션 `/v6~/v26` 전수 조회 — 연속 슬라이더/다이얼/스크럽, 이산 단일선택, 가변·고정 다중토글, 드래그 재정렬, 드래그비교/리빌(특히 "True Frame"이 r70/a·r71/a **2회** 중복 사용됨), 스와이프덱, 순차 위저드, 자유텍스트 검색, 연속 2D 플롯까지 입력축이 포화됨을 확인. 이번 라운드 3후보는 **아직 안 쓰인 입력 모달리티**(업로드/드롭존, 지도 리전 클릭, 캘린더 날짜선택)로 배정해 축 자체를 회피.
- 중복 금지 목록: 프로덕션 `/v6~/v26`(21건) + 최근 15라운드 평가후보(45건) 제목·한줄설명을 디자이너 브리프에 포함(원문 미개방 지시 포함).
- auto-ledger 최근 5개 landing entry 확인(r70~r74, winner b/b/b/c/a).

## 2. GENERATE
designer 3개 병렬(general-purpose Agent-tool 서브에이전트) 완료 확인 — 세 보고 전부 요구 산출물(경로·accent 대비 계산·인터랙션 4+·종결 CTA 상태생존·§6 6개 수렴함정 회피 확인·no-build 확인·candidates/*.md 작성 확인) 전부 포함.
- **a** — "Proof Sheet" (`app/src/app/landing-evolve/r75/a/`), dark/violet(`#8B5CF6`)/grotesk. 드롭존/업로드 모사 디바이스 — 5개 고정 샘플 사진 중 선택 시 등급·항목별 공제·최종 페이아웃이 그 사진 고유값으로 재계산, 종결 CTA가 동일 `payout()` 호출 재사용. **네트워크 주의**: `images.unsplash.com` 호스트가 이 환경 agent-proxy 정책상 차단되어 있어 — 게이트 단계에서 실제 로드 여부 확인 필요(아키텍처상 aspect-ratio+배경색 예약은 되어 있어 로드 실패해도 레이아웃 붕괴는 없을 것으로 설계됨).
- **b** — "Regional" (`app/src/app/landing-evolve/r75/b/`), light/rose(`#BE123C`)/wide. 지도형 디바이스 — 7개 고정 리전 헥사곤(`role=radiogroup`+roving tabindex)을 클릭하면 리전별 평균가·판매소요일·수요지수가 재계산, 테이블 대체뷰도 같은 상태 공유, 종결 CTA가 선택 리전 숫자 재인용.
- **c** — "Dockline" (`app/src/app/landing-evolve/r75/c/`), dark/amber(`#F59E0B`)/mono. 캘린더형 디바이스 — 30일 고정 윈도우에서 날짜 클릭 시 잔여슬롯·수요티어·가격이 재계산, 마감일 클릭 시 가장 가까운 여유일 자동하이라이트, 종결 CTA가 선택 날짜의 가격/잔여 재인용. 기존 "30-Day Price Heatmap"(토글 기반 과거이력 조회)과 메커니즘·목적 모두 명시적으로 차별화 확인(디자이너 자체 보고).
- 다양성 배정 확인: 세 후보 전원 서로 다른 테마·액센트·활자 사용(1회차 RETRIEVE에서 배정한 그대로), 직전 3라운드(r72/r73/r74) 조합과도 겹치지 않음.
- 세 보고 전원 "빌드/린트/타입체크/게이트 명령 미실행" 확인. §6 6개 수렴함정(소셜프루프 인트로 템플릿·"Social proof" 리터럴·결정론 doc-comment 템플릿·"1,842" 임의통계·64px 고스트넘버·공유 아이콘타일 그라디언트) 세 후보 전원 회피 확인(각자 구체적 대안 보고).
- **상태 동결 해시**(게이트 직전): `find app/src/app/landing-evolve/r75 -type f \( -name "*.tsx" -o -name "*.ts" \) | sort | xargs cat | shasum` = `a03738c3aa8864cbd4133f7925d4258309e36ea4`.

## 3. HARD GATE
- dev 서버: 3100 미응답 확인 후 이 라운드가 `cd app && npm run dev` 백그라운드 기동(라운드 종료 시 정지 예정).
- `node scripts/gate.mjs --target web --routes /landing-evolve/r75/a` → **클린 1차 통과**(route/types/static/lint/weights 3종/sweep/focus/console/a11y 96(listitem, 승격목록 밖·기록전용)/perf 99). violations 0.
- `node scripts/gate.mjs --target web --routes /landing-evolve/r75/b` → **클린 1차 통과**(weights 4종·기록전용, 나머지 전부 클린, a11y 100/perf 96). violations 0.
- `node scripts/gate.mjs --target web --routes /landing-evolve/r75/c` → 1차 `lint` 실패 1건(`react-hooks/set-state-in-effect`, `reveal.tsx:29`의 `useMounted`가 effect 안에서 동기 `setState`). **1-fix**: 오케스트레이터가 이 레포의 기존 확립 패턴(`landing-evolve/r34/a/useMounted.ts`의 `useSyncExternalStore` 기반 구현)을 그대로 적용해 `useState`+`useEffect` 조합을 `useSyncExternalStore(subscribe, ()=>true, ()=>false)`로 교체(로직·값 변경 없음, 패턴 치환만). 재게이트 → **10/10 클린**, a11y 100/perf 93.
- 스크린샷: `vault/20-generations/2026-12-21-auto-landing-r75/shots/`에 후보당 4폭(1280/1440/1920/390)×4스크롤(0/35/70/100%) = 48프레임 캡처, **blank 0건**(스크립트 자체 판정).
- **환경 주의 — `images.unsplash.com` 차단**: 이 세션의 agent-proxy 네트워크 정책이 해당 호스트를 막고 있어(과거 `auto-landing-r74` ledger에 이미 기록된 동일 제약), 후보 a(히어로+썸네일 5장)와 후보 c(제품 프리뷰 3장)의 실제 unsplash 사진이 깨진 이미지 아이콘+alt텍스트로 렌더됐다(오케스트레이터가 스크린샷으로 직접 확인). **코드 결함이 아니라 샌드박스 네트워크 한계** — `next/image`+고정 URL+alt+aspect-ratio 예약 자체는 올바르게 구현돼 있고(레이아웃 붕괴 없음, alt텍스트가 컨테이너 밖으로 번지지 않음, 두 경우 모두 확인), 실제 배포 환경에서는 정상 렌더될 것으로 판단. judge 브리프에 이 사실을 명시해 **a·c의 이미지 미표시를 결함으로 채점하지 말 것**을 지시했다.
  - **정정(judge 렌즈2가 직접 발견)**: 오케스트레이터는 1차 스크린샷 확인에서 후보 b가 "실사진 대신 플랫 플레이스홀더"를 썼다고 (judge 브리프에까지) 잘못 적었다 — 렌즈2가 `b/data.ts:79-114`·`product-preview.tsx:22-27`을 직접 읽어 **b도 a·c와 동일하게 실제 고정 unsplash URL을 쓴다**는 것을 확인·정정했다. 다만 b의 깨진 이미지 폴백은 a·c와 달리 깨진이미지 아이콘·alt텍스트가 전혀 안 보이는 완전 빈 박스로 렌더되는 차이가 있다(렌즈2 발견, 렌즈1도 동일 관측 — 샌드박스 아티팩트인지 실제 견고성 격차인지는 결론 못 냄, 양쪽 모두 미확정으로 기록). **오케스트레이터의 1차 관측이 틀렸고 judge가 소스로 반증한 사례** — curation-criteria의 "'없다'는 관측을 가장 먼저 의심한다" 규율이 이번엔 오케스트레이터 쪽에서 작동했다.

## 4. JUDGE 패널
3개 독립 블라인드 general-purpose Agent-tool 서브에이전트, 각자 전체 소스 + 4프레임(1440 scroll-0·s35·s100, 390 scroll-0) 읽음, candidates/*.md·SCORES/DECISION 비공개, 서로의 산출물 비공개.

- **렌즈1(브리프/DNA 준수)**: 1위 **a** · 2위 b · 3위 c. **결정적 체크**(design-principles.md §Landing구조1 — "제품+증명은 히어로 컴포넌트 자기 안에" L2 조항, r9→r16 확정)를 **a만 통과**했다 — a의 히어로 디바이스 자체가 등급/공제/페이아웃을 보여주는 개별 매물 티어다운이라 자동으로 충족. b·c는 **둘 다 같은 실패**: 히어로가 집계 통계/스케줄링 증명만 보여주고, 실제 등급·매치·인증·할인이 있는 리치 매물 카드는 히어로 바깥 별도 섹션(스크롤 후)에 있다. a의 a11y 96(`listitem`)은 `hero.tsx:164`의 `<ul role="group">`(암묵적 list role 덮어쓰기)로 원인 특정, 승격목록 밖이라 기록만.
- **렌즈2(상용 완성도)**: 1위 **c** · 2위 a · 3위 b. c가 종결 CTA 상태생존을 가장 엄격하게 구현(히어로·종결이 **같은 JS 변수**를 재사용, 파생이 아니라 리터럴 동일값이라 drift 구조적으로 불가능) + 산술 전수 손검증 + 실제 예약확인 플로우(5번째 인터랙션). b에서 **실제 렌더링 버그** 발견 — `hero.tsx:36` 서브헤드가 모든 폭에서 "resaledoesn't"로 공백 없이 붙어 렌더(소스는 공백 정상, `od -c`로 바이트 확인 — JSX 공백 축약 아티팩트로 추정). 또한 1차 관측 정정(위 참조).
- **렌즈3(차별성)**: 1위 **c** · 2위 a · 3위 b. c의 메커니즘·목적을 기존 "30-Day Price Heatmap"(토글 기반 과거이력)과 직접 소스 대조로 차별성 확정(날짜클릭 구동 미래예약 vs 토글 구동 과거조회, 실제 요일정렬 캘린더 vs 장식용 달력모양). a의 드롭존은 코드상 진짜이나 **터치 폴백 부재**(HTML5 draggable은 터치에서 미작동, DnD 라이브러리 미사용 확인) — 모바일에서 이미 포화된 "이산 단일선택 클릭" 축으로 조용히 회귀. b의 "지도"는 자체 코드 코멘트가 인정하듯 "헥사곤은 장식일 뿐"인 `role=radiogroup`/`radio` 구현 — 카탈로그에 이미 과포화된 축(동일 패턴을 `r66/c`에서 직접 확인)의 스킨 교체, 게다가 동일 상태를 구동하는 완전 중복 테이블 셀렉터까지 있어 "지도"가 단일 셀렉트 리스트의 프레젠테이션 중 하나에 불과함을 자인.
- **집계**: 1위표 c=2(렌즈2·3) · a=1(렌즈1) · b=0. 완전동률 아님, 2:1 다수결 — **c 승자** ("Dockline"). b는 전 렌즈 최하위(3-0).

## 3-1. 판정 후 수정 — 적용하지 않음 (사유 명시)
렌즈1이 승자 c에 대해 **실재하는, 명명된 정본 규칙 위반**(design-principles.md L2 "히어로 컴포넌트 안 증명" 조항)을 지적했다 — 이는 완성도 판단이 아니라 §3-1이 다루는 종류의 "규칙 위반"에 해당할 자격이 있다. 그럼에도 **수정하지 않는다**, 다음 근거로:
1. **승자 고유 결함이 아니다** — 비승자 b도 정확히 같은 위반을 공유한다(렌즈1이 동일 사유로 지적). 승자만 수정하면 "같은 결함을 가진 두 후보 중 하나만 사후 저작으로 고치는" 불공정이 된다.
2. **수정 범위가 §3-1의 "좁은 허용"을 넘는다** — 이 위반을 해소하려면 이미 완성된 제품 프리뷰 섹션의 리치 매물 카드(등급·매치·인증·할인)를 히어로 마크업 안으로 실제로 옮기거나 새로 복제해야 하고, 이는 히어로의 시각 구조 자체를 바꾼다. `auto-dash-r18`(전량 한글 카피 승격보류 — "카피 전량 번역은 §3-1 허용 범위 밖") 선례와 같은 종류의 배제 사유다: 순위를 바꿀 만한 재저작이라 "규칙 위반 해소"가 아니라 "재판정 사유"다.
3. **다수결 자체가 이 축을 가중하지 않기로 이미 결정했다** — 렌즈2·3은 애초에 이 규칙을 자신의 렌즈 범위 밖으로 두고 각자 기준으로 c를 1위에 뒀다(완성도·차별성). 2:1 다수결은 이 사실을 알고도 c를 택한 것이 아니라, 애초에 그 축을 보지 않는 두 렌즈가 독립적으로 c를 선호한 것 — 렌즈1 혼자 이 축으로 반대했고, Q32 판정("2-1이 정상 결과다")과 일치한다.
- **일반화 가치**: 이 위반은 b·c 양쪽에서 독립 재현됐고(§5 LEARN 참조), **이번 라운드 브리프가 이 규칙을 직접·명시적으로 재서술했음에도** 재현됐다 — 다음 라운드 이후 이 규칙이 또 위반되면 단순 관찰이 아니라 "명시 재서술도 못 막는 패턴"으로 격상해야 한다.

## 5. LEARN — 격리 적재
1건 append (`vault/00-principles/landing-deltas-provisional.jsonl`):
- **신규 L1** (`round: auto-landing-r75`, `variant: b,c`) — design-principles.md의 L2 확정 규칙("증명은 히어로 컴포넌트 안에")이 **이번 라운드 브리프의 직접·명시적 재서술에도 불구하고** 3명 중 2명(b·c)에서 재현됐다. 기존 "device-varies-copy-converges" 계보(카피/장식 수렴)와는 다른 결함 종류(구조적 누락)이나, "브리프에 금지/요구를 명시해도 재현을 신뢰성 있게 막지 못한다"는 r72/c L2 판정과 같은 상위 교훈의 새 사례. 다음 라운드 브리프는 이 요구를 디바이스 유형별로 더 구체화할 것(예: "히어로 자체가 매물 단위가 아닌 디바이스라면, 실제 등급/매치/인증 필드를 가진 대표 매물 카드 최소 1개를 히어로 마크업 안에 명시적으로 렌더하라").

## 6. 지식 정제 게이트
- 충돌 쌍: 없음.
- 질문 큐 신규 등재: 불필요 — 메타기준 모순 없음, 기존 L2 조항·기존 r72/c 판정과 정합적으로 연결됨.
- `reassign-queue.md`: landing 항목 변경 없음(0건 유지) — 이번 라운드 게이트-기계적 탈락 0건(b·a·c 전부 판정 경쟁에서만 갈렸다, c는 1-fix 후 클린 통과).

## 7. 기록 + 커밋
- `auto-ledger.jsonl` append 예정(target:landing, round:auto-landing-r75, winner:c, variety:{theme:dark,accent:amber,face:mono}).
- `vault/index.md` "세대 기록" 등재 예정.
- 정본·갤러리·`/v1~v5` 전부 무변경 확인 예정(`git diff origin/evolve/dash`).
- 이번 세션 2라운드 요청 **전부 완료**(1/2: `auto-native-r76` 승자 b · 2/2: `auto-landing-r75` 승자 c). 이 라운드가 세션을 띄운 dev 서버(3100)를 종료한다(이 세션의 마지막 라운드).
