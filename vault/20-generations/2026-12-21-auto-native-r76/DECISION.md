# auto-native-r76 — DECISION

## 0. 라운드 예산 / 타깃 결정
- `node scripts/round-budget.mjs 2` → `1` (미채움 0종 — N≥2 근거인 커버리지가 없음). 이번 세션은 상위 지시로 0~7절 전체를 **2회 연속 실행**(각 실행은 독립적으로 round-budget을 다시 평가)하는 방식으로 2라운드를 확보한다. 이번이 그 1회차.
- 오늘(2026-12-21)은 UTC 월요일(`getUTCDay()===1`)이고 이번 세션이 N≥2(연속 2회) 실행이므로, SKILL §0 "native 주기(주 1회 고정)" 규칙에 따라 **1회차 타깃을 `native`로 고정**한다. 미채움 큐 조회는 건너뛴다(어차피 0종).
- run id: `auto-native-r76` (auto-ledger.jsonl 기준 native 타깃 최대 라운드 75 + 1).

## 0-0. 서브에이전트 가용성
- `Agent` 도구 실제 사용 가능 확인 완료(일반 `general-purpose` 서브에이전트 스폰 가능 — 이 컨테이너엔 전용 `designer`/`comparator` 에이전트 타입이 등록돼 있지 않음, 선례와 동일). `self_judged` 아님.

## 환경 부트스트랩
- 루트 `npm install`, `app/ npm install` 완료. `native/ npm install`도 수행(503 패키지) — 이전 라운드(r74·r75) 노트가 지적한 "스케줄 프롬프트의 부트스트랩 목록에 native/가 빠져 있다"는 환경 간극을 이번엔 선제 반영해 글로벌 tsc 10,022건 선행 실패를 피했다.
- Playwright: 컨테이너에 사전설치된 Chromium으로 `chromium.launch()`가 옵션 없이 즉시 동작 확인(`launched ok`). 환경 시스템 지시에 따라 `npx playwright install`은 실행하지 않음(다른 버전을 설치하면 사전설치 바이너리를 못 찾게 된다는 환경 경고) — 목적(스크린샷용 동작하는 Chromium)은 이미 충족됨.

## 1. RETRIEVE
- BRIEF: `native/GENERATION.md`(전문) + `native/src/tokens.ts`(전문) 읽음. `native/AGENTS.md`(Expo v57 — versioned docs 확인 지시) 읽음, designer 프롬프트에 전달.
- `page-brief-core.md`는 **읽었으나 native 라운드에는 적용하지 않는다** — 코어 §1의 기계검증 규칙(tsc/lint/next-image/focus-visible 등)은 전부 Next.js 웹 디스패처(`gate.mjs --target web`) 전용이고, native는 자체 4게이트(tsc/export/render/iframe, `native/GENERATION.md` §7)를 쓴다. 과거 native 라운드(r61~r75) 전부가 이 구분을 따랐고 DECISION에 page-brief-core를 인용한 사례가 없다 — 이번에도 동일하게 적용 제외.
- `page-brief-repo.md`는 **native 타깃이라 §1 RETRIEVE 규칙상 읽기 대상이 아님**(웹 타깃일 때만 항상) — 단 카피 언어 영문전용 규칙은 `native/GENERATION.md` §3이 자체적으로 이미 담고 있어 공백이 없다.
- `reassign-queue.md` "대기 중" 확인 — native 타깃 항목 **0건**(유일한 대기 항목 #32는 target:dash). 이번 라운드 재배정 없음, 3후보 전원 자유 탐색.
- DELTAS: `native-deltas-provisional.jsonl` 전체(103건) 중 최근 10건을 디자이너 브리프에 지시문으로 변환해 전달 — accentBg 플러드 금지(r75)·코드표면 수렴(r73·r74)·alert 과다/과소 발화(r70·r72)·accessibilityHint 거짓약속(r69)·hitSlop 44pt 미달(r70)·통화 포맷 Intl 대신 수기 자리콤마(r71).
- `curation-criteria.md` 전문 읽음 — judge 프롬프트·정제 게이트에 주입 예정(디자이너에게는 전달하지 않음, 스킬 원칙상 judge/정제 전용).
- 참조 카탈로그: `ux-guidelines.catalog.md`의 Native/Mobile 섹션 + Plat=both 공통 행을 디자이너 브리프에 포함.
- 다양성 축(`catalog-variety.mjs`)은 **native에 적용 대상 아님** — 스크립트는 `app/src/lib/works.ts` 웹 카탈로그(65 works, dash/landing)만 스캔하고, native DNA(`tokens.ts`)는 테마/액센트/활자가 라운드와 무관하게 순백 라이트+단일 인디고 액센트로 고정돼 있어 애초에 선택 축이 없다. 과거 native ledger entry(r61~r75)도 전부 이 전제로 동작했다(r72 "No variety field — native target has no theme/accent/face axis", r73·r75는 토큰 고정값을 그대로 기록).
- auto-ledger.jsonl 최근 5개 native entry 확인(r71~r75) — r71(b 승)·r72(a 승)·r73(c 승)·r74(a 승)·r75(a 승). 중복 금지 목록은 `native/screens.json`의 check 문자열 전체(178건) + watchlist/match 등 기존 베이스 화면.
- 중복 회피 사전검증: 이번 라운드 3개 도메인(세금 원천징수 제출, 실패한 정산 이체 복구, 구매 올림기부 가입)에 대해 키워드 grep(`withhold`/`w-9`, `surcharge`/`carrier dispute`, `round-up`/`roundup`) 수행 — 우연한 단어 일치만 있었고(withhold: 동사 "withholds" 일반 사용 / surcharge: r33/c의 정적 요금표 라인아이템, 디스퓨트 플로우 아님) 실질 도메인·메커니즘 중복 없음 확인.

## 2. GENERATE
- designer 3개 병렬(general-purpose Agent-tool 서브에이전트, 이 컨테이너엔 전용 designer 타입 미등록 — 선례와 동일) 완료 확인 — 세 보고 전부 §7 요구 산출물(정확한 컴포넌트명·파일경로·check 문자열·밴드형태 근거·no-touch 확인·candidates/*.md 작성 확인) 전부 포함, "완료처럼 보이는 부분 산출" 아님을 직접 확인.
  - **a** — `SellerTaxWithholdingCertificationScreen` (`native/src/evolve/r76/a/SellerTaxWithholdingCertificationScreen.tsx`), check: "Submit Seller Tax Withholding Information". 밴드형태: 막힌 워크플로 상태기계(미완료 필드로 점프 → 제출 액션 → pending 중엔 비가압 정보 View → verified 시 밴드 제거).
  - **b** — `RecoverPayoutTransferScreen` (`native/src/evolve/r76/b/RecoverPayoutTransferScreen.tsx`), check: "Recover payout transfer". 밴드형태: 막힌 워크플로 상태기계(재시도/백업설정 → 해결 시 밴드 제거).
  - **c** — `PurchaseRoundUpForCharityScreen` (`native/src/evolve/r76/c/PurchaseRoundUpForCharityScreen.tsx`), check: "Purchase Round-Up for Charity". 밴드형태: **없음**(의도된 선택 — 밴드가 일할 막힌 지점 자체가 없음, enrollment 토글이 곧 유일한 제어이고 history는 순수 읽기전용).
  - 세 보고 전원 "빌드/타입체크/게이트/서빙 명령 미실행, screens.ts·screens.json 미접촉" 확인. export 이름을 실제 파일에서 grep으로 재확인(보고된 이름과 일치).
- 다양성 축(매크로버킷·테마·액센트·활자): native는 해당 없음(위 RETRIEVE 참조).
- designer 완료 확인 후 오케스트레이터가 직접 `native/src/screens.ts`·`native/screens.json`에 3후보 등재(`evolve-r76-a/b/c`) — designer는 공유 파일 미접촉 확인됨.
- **상태 동결 해시**(게이트 직전): `cat native/src/evolve/r76/*/*.tsx native/src/evolve/r76/*/*.ts | shasum` = `2e817eb5a5f28978a521f3660ad4e1241b8b6377`.

## 3. HARD GATE
- `node scripts/gate.mjs --target native --screens evolve-r76-a evolve-r76-b evolve-r76-c` → **12/12 clean, 1차 통과, violations 0건, 1-fix 불요**(tsc/export/render/iframe 전 후보 pass). `native/node_modules`를 이번 세션이 선제 설치해 r74·r75의 "TS17004 10,022건 전역실패" 재발 없음.
- agent-proxy가 `cdp.expo.dev:443`에 대한 9개 연결 거부를 보고했으나(이 환경의 네트워크 정책상 차단) 이는 Expo CLI의 원격 텔레메트리/크래시리포팅 호출이고 게이트 자체(로컬 tsc/export/serve/iframe)와 무관 — 12/12 통과가 이를 증명한다. 벤치/판정에 영향 없음.
- 스크린샷: `vault/20-generations/2026-12-21-auto-native-r76/shots/`에 후보당 390·768px 2프레임(기본/미조작 상태) 캡처 — 6프레임 전부 오케스트레이터가 직접 Read로 시각 확인, blank 0건, DNA(순백+단일 인디고 액센트) 일관 확인.

## 4. JUDGE 패널
3개 독립 블라인드 general-purpose Agent-tool 서브에이전트(전용 comparator 타입 미등록, 선례와 동일), 각자 6개 소스 파일 전문 + 6프레임 전부 읽음, candidates/*.md·SCORES/DECISION 비공개, 서로의 산출물 비공개.

- **렌즈1(DNA/규칙준수)**: 1위 **b** · 2위 c · 3위 a. a에서 실제 위반 1건 적발 — 인증서명 체크박스가 양방향 토글인데 `accessibilityHint`가 "서명됨" 방향만 고정 서술(`a/...tsx:432`), 해제 방향에선 거짓 약속. b·c는 토큰·결정론·밴드독트린·a11y 전 항목 클린.
- **렌즈2(모바일 완성도)**: 1위 **c** · 2위 b · 3위 a. c는 손계산 전수 검증(라운드업 산술·누적합계 전부 정확) + 마운트시 무음(announcement 빈 문자열 시작) 클린. b는 상태기계는 가장 완비됐으나 기본 상태 두 프레임 모두에서 큰 빈 공간(구조적 완성도 결함, 규칙위반 아님). a는 `jumpToField`의 `onLayout` y값이 **직계 부모 기준**이라 스크롤 컨테이너 전체 기준 오프셋을 못 담아, 폼 위에 콘텐츠가 있는 상태(작은 화면·반려 상태 카드 삽입 시)에서 목표 지점을 미달 — 자신의 `accessibilityHint`("다음 미완료 필드로 스크롤")가 지키지 못하는 약속이 됨(코드 추적으로만 발견, 기본 프레임에선 안 보임).
- **렌즈3(차별성)**: 1위 **b** · 2위 c · 3위 a. 세 도메인 전부 카탈로그 전수 대조(기존 178종 타이틀 + 전체 `native/src/evolve/` 트리 grep)로 도메인 수준 중복 없음 확인. a는 `HIGHLIGHT_DURATION_MS=1600` 상수값 + clear-ref→set→timeout-clear 제어흐름이 `r34/a`·`r45/b`와 **정확히 일치**(a의 자체 비교대상 목록에도 없던 화면들 — comparator를 읽어서 생긴 수렴이 아닌, 더 놀라운 독립수렴 사례). b·c는 구체적 수렴 없음(범용 관용구 수준 겹침만).
- **집계**: 1위표 b=2(렌즈1·3) · c=1(렌즈2) · a=0. 완전동률·3파전 아님 — **b 2:1 다수결 승자**(no tie-break 불요). a는 3렌즈 전원 최하위(3-0, 단 1위 만장일치는 아님).
- 판정 전문: 위 요약 = `vault/20-generations/2026-12-21-auto-native-r76/DECISION.md` 본 절. 원문은 세 서브에이전트의 SubagentHandback 보고(이 세션 대화 로그에 보존).

## 3-1. 판정 후 수정 — 해당 없음
승자 b에 대해 어떤 렌즈도 정본/하드게이트 규칙 위반을 지적하지 않았다. 렌즈2의 "빈 공간" 지적은 완성도 판단이지 GENERATION.md가 열거한 규칙 위반이 아니다 — 선례(r71·r72 ledger 노트: 승자에 대한 judge-lens 발견은 기록만 하고 3-1 수정 대상 아님, 3-1은 규칙위반 해소 전용) 그대로 적용해 **수정하지 않고 기록만 한다**. a·c의 발견은 비승자 소속이고 게이트는 전원 클린 통과했으므로 재배정 큐 대상도 아니다(게이트-기계적 탈락이 아니라 judge 다수결 경쟁 패배).

## 5. LEARN — 격리 적재
2건 append (`vault/00-principles/native-deltas-provisional.jsonl`):
1. **신규 L1** — RN `onLayout`의 `y`는 직계 부모 기준이지 스크롤 컨테이너 기준이 아니다. 자식 `onLayout`으로 모은 오프셋을 그대로 `scrollTo`에 쓰면, 그 자식의 부모 위에 추가 콘텐츠(헤딩·상태배너·삽입 카드)가 있는 모든 경우 목표를 미달한다 — a의 `jumpToField`가 실측 사례, 이전 기록 없음(신규).
2. **L2 승격** (`supersedes: auto-native-r74/a,b`) — 코드표면 수렴 계보 3라운드째 재현(r73→r74→r76). r76 사례는 **comparator를 읽어서 생긴 수렴이 아닌** 더 날카로운 변종(a는 r34/a·r45/b를 비교대상으로 인지한 적조차 없음) — 2라운드 재현 임계를 넉넉히 충족해 L2로 승격.

## 6. 지식 정제 게이트
- 충돌 쌍: 없음(이번 라운드 신규·승격 delta 2건 상호 비충돌, 기존 delta와도 비충돌).
- 질문 큐 신규 등재: 불필요 — 두 delta 모두 meta-기준(재현임계·근거)을 충족해 바로 적재, 미해결 긴장 없음.
- `reassign-queue.md`: native 항목 변경 없음(0건 유지) — 이번 라운드 게이트-기계적 탈락 0건.

## 7. 기록 + 커밋
- `auto-ledger.jsonl` append 완료(target:native, round:auto-native-r76, winner:b, variety:{theme:light,accent:indigo,face:none} — native 토큰 고정값, 오케스트레이션 선택 아님, r73·r75 선례와 동일 근거).
- `vault/index.md` "세대 기록" 섹션에 본 run 등재 예정(다음 커밋에 포함).
- 정본(`dash-brief-v3.md`·`design-principles.md`·`page-brief-core.md`·`page-brief-repo.md`·전 `brief-*.md`·`native/GENERATION.md`·`native/src/tokens.ts`)과 `/dash` 갤러리·`/v1~v5` 전부 무변경(`git diff origin/evolve/dash` 확인 예정).
- 이번 세션 2라운드 요청 중 **1/2 라운드 완료**. 2라운드째는 이 delta·no-winner 여부를 읽은 상태로, 이번 실행에서 이미 생성한 `native`를 제외한 큐(미채움 0종이므로 dash/landing 균등 난수)로 진행한다.


