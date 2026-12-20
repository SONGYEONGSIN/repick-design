# auto-native-r75 — DECISION

> **이 파일은 같은 round-id 슬롯의 이전 시도를 대체한다.** 이 스케줄 실행의 §0에서 fork 에이전트가 Agent 도구 호출이 정책상 금지되어 §0-0에서 정당하게 no-round로 중단했다(`cc99e57a`). 후보를 하나도 만들지 않았고 ledger/`vault/index.md`에 등재하지 않았다 — 올바른 처리였다. 이 라운드는 **톱레벨 세션**(실제 `Agent` 도구 스폰 권한 보유)이 직접 수행한, 같은 round-id(`auto-native-r75`)의 **실제 수행**이다(round 1=`auto-landing-r74`, winner a, 이미 커밋·푸시 `df29e4e2`).

## 0. 라운드 예산 및 타깃

- `node scripts/round-budget.mjs --explain 2` → `1`(미채움 0종). 이 스케줄 실행(2라운드 요청)은 §0~§7을 독립적으로 두 번 순차 수행하는 기존 전례 방식을 따른다 — 이번이 **2번째(마지막)**.
- `IS_NATIVE_DAY`: `getUTCDay()===0`(일요일) — 무관(이미 무작위 추첨이 native를 뽑음).
- 타깃: 미채움 0종 → `{dash,native}`(landing은 이번 실행에서 이미 생성했으므로 제외) 균등 난수 → **native**.
- round id: `auto-native-r75`(ledger native 최대 74 + 1 = 75 — 1라운드 전 no-round는 ledger에 쓰지 않아 번호가 그대로 재사용됨).
- `reassign-queue.md` "대기 중": native 항목 0건.

## 환경 조치 (스킬 밖, 이 세션 고유)

전역 `tsc`가 최초 실행에서 **전 파일 10,022건 에러**를 냈다(`expo/tsconfig.base` 미발견, `--jsx` 플래그 누락으로 오판). 원인은 이 스케줄 작업의 부트스트랩이 루트·`app`만 `npm install`했고 `native/node_modules`가 설치되지 않은 상태였기 때문 — `cd native && npm install` 실행 후 정상 범위의 에러만 남았다. 스킬에 없는 이 환경 고유의 1회성 간극이며, 코드 결함이 아니다.

## 1. RETRIEVE

읽은 정본: `native/GENERATION.md`(전문) · `native/src/tokens.ts`(전문) · `vault/00-principles/page-brief-core.md` · `vault/20-catalog/ux-guidelines.catalog.md`(Native/Mobile 섹션 + Plat=both) · `native-deltas-provisional.jsonl` 최근 8건(r70~r74 — hitSlop 실측 산수, alert 의미론적 전환 기준, 선택수-파생 밴드 레이아웃-제로잉 기법, Hermes Intl 이식성, over-announce 경고, **코드표면 수렴은 어떤 카탈로그 화면과도 일어날 수 있다**(r73), **자기보고 최근접 비교대상과도 코드표면이 겹칠 수 있다**(r74)) · 최근 5개 native ledger 엔트리.

중복 금지: `native/src/screens.ts` 전체(150+개 기존 화면, r23~r74 + watchlist/match/기타 베이스 화면) 직접 조회로 완전한 목록 확보 — 최근 라운드만 보는 과거 실패(r70)를 피하기 위해 **전체 아카이브**를 읽었다.

## 2. GENERATE — 디바이스 배정

3개 독립 블라인드 `general-purpose` 서브에이전트. 각자 실제 grep(`native/src/evolve/`·`native/src/` 전체)로 자기 디바이스의 최근접 비교대상을 스스로 찾아 읽고, 코드 표면(상태변수명·스타일키·구조)이 그 비교대상과 실제로 다른 이유를 candidates 노트에 쓰게 지시(r74의 "자기보고 비교대상과도 수렴" 재발 방지).

| 후보 | 디바이스 | 렌더 검사 문자열 |
|---|---|---|
| a — PresaleVerificationRequestScreen | 구매자 주도·매물 단위·시한부 추가 검증 요청(기존 전부가 셀러/계정 단위였음을 뒤집음) | "Request extra verification before you buy" |
| b — InstantPayoutAdvanceScreen | 보류 정산금에 대한 즉시 현금화, 속도↔수수료 실시간 트레이드오프 슬라이더 | "Instant Payout Advance" |
| c — TransferListingOwnershipScreen | 매물 1건을 다른(독립) 셀러 계정으로 소유권 이전(동일인 계정합병·공동판매 접근과 구분) | "Transfer listing ownership" |

각 디바이스는 오케스트레이터가 `native/src/screens.ts` 전체를 직접 읽어 사전 배정 전에 중복 가능성을 1차 필터했다(a: `pre-sale|buyer.?veri|escrow` 0건 · b: `advance|cash.?out|instant.?payout` 키워드 몇 건이 전부 거짓양성으로 확인됨 · c: `transfer.?ownership` 0건).

3개 모두 `native/src/screens.ts`/`native/screens.json` 직접 편집은 **금지**(병렬 충돌 방지) — 오케스트레이터가 세 후보 완료 확인 후 직접 등재.

## 3. HARD GATE

등재: `native/src/screens.ts`(import 3줄 + `COMPONENTS` 3엔트리) · `native/screens.json`(check 문자열 3건) — 오케스트레이터가 직접 수행.

`node scripts/gate.mjs --target native --screens evolve-r75-a evolve-r75-b evolve-r75-c`:
- 1차: a/c `tsc` 클린이었으나 **b의 tsc 에러로 전역이 중단**(`blockedBy` 명시 — a/c는 1-fix 기회 미소모).
- b 1차: `TS2769` ×2(`InstantPayoutAdvanceScreen.tsx:216-217` — `width`/`left` 스타일에 쓰는 퍼센트 문자열이 `string`으로 추론돼 RN `DimensionValue`와 불일치) → 1-fix(두 변수에 `` `${number}%` `` 템플릿 리터럴 타입 명시, 로직·수치 불변) → 재게이트.
- 재게이트: 전원 `tsc/export/render/iframe` 4단계 전부 클린(12/12). 상세: `SCORES.md`.

3후보 전원 생존.

## 3-1. 판정 후 수정

**해당 없음.** 승자(a)에 대해 세 judge 어느 쪽도 이 정본이 열거하는 기계검증/DNA 규칙의 citable 위반을 지적하지 않았다. lens1·lens2가 지적한 결함들(`bandAlert` 상수 설정이지만 실질적으로 genuine transition에서만 재발화됨·미사용 `blockingPhrase` 필드·백그라운드 시 카운트다운 드리프트·"Check for updates" 시뮬레이션·FlatList `extraData` 매 렌더 재생성)은 전부 ① 실무적으로 무해하거나(lens1 스스로 "실질적으로는 genuine transition에서만 재발화" 명시) ② 코드 품질/성능 개선 성격이지 canon이 열거한 규칙 위반이 아니다. §3-1 범위 밖 — 순위 재계산 없음, 손대지 않음.

## 4. JUDGE 패널

스크린샷: native 전용 절차(`EXPO_PUBLIC_SCREEN=evolve-r75-<v> npx expo export --platform web --output-dir dist --clear` → `npx serve dist -l 8091` → `playwright screenshot --viewport-size=<w>,844`) — 후보×2폭(390/768) = 6프레임, 전수 육안 확인(blank 없음).

3개 독립 블라인드 `general-purpose`(모델 opus) judge 서브에이전트. 소스 전문 + 6프레임 전부 + native 전용 렌즈(렌즈1=`GENERATION.md`/`tokens.ts` DNA 준수, 렌즈2=모바일 앱 완성도, 렌즈3=화면유형 차별성+**전체 카탈로그 실제 조사**). `candidates/*.md`·`SCORES.md`·`DECISION.md` 열람 금지.

**렌즈1 (DNA)**: 1위 a · 2위 b · 3위 c.
- a: 밴드(§3)가 선택수 파생·대기 상태기계·파괴적 취소 확인·완료 액션바까지 4개 형태를 전부 올바르게 구현, 라이브 리전 1개 영속 유지, 카운트다운이 시계가 아닌 정수 감산.
- b: 밴드가 확인 전환은 올바르나, **확인 완료 후 "Advance sent" 더미 버튼**(실제 동작 없는 가짜 Pressable 모양)과 **매 티어 변경마다 alert 재발화**(실제 진행가능여부 전환이 아님에도)가 실결함. `accentBg`를 카드 전체 배경으로 **플러딩**(tokens.ts §주석 직접 위반).
- c: 라이브 리전이 단계마다 **새로 마운트**(영속 컨테이너 요구 위반), 취소완료 단계에 알림 전무, "Cancel request" 라벨이 두 다른 버튼에 **동일하게** 붙어 스크린리더 혼동. `accentBg` 플러딩도 동일 발생.

**렌즈2 (완성도)**: 1위 a · 2위 b · 3위 c.
- a: 선택→요청→응답→이행/만료 상태기계가 전부 실제 파생값(산술 검산), 체크리스트가 실제로 요청분만 필터링.
- b: 수수료/순액 산식을 4개 티어 전부 손검산으로 확인·일치. **실결함 발견**: 슬라이더 썸/필이 `pointerEvents="none"` 누락 — 실기기에서 `locationX`가 터치된 자식 기준으로 잡혀 드래그가 엉뚱한 지점으로 스냅(폴백 스텝/칩 버튼은 정상 동작).
- c: 수신자 검색은 실제 필터링이나, **브리프가 요구한 상태기계의 절반(수락/거절/만료)이 세션 내내 도달 불가**(정적 히스토리로만 존재) — 타이밍도 실제 상호작용과 무관한 고정 라벨.

**렌즈3 (차별성, 150+ 화면 전체 카탈로그 실제 grep+개별 파일 열람 수행)**: 1위 a · 2위 b · 3위 c.
- a: "구매자가 매물 단위로 특정 증빙을 요청하고, 진짜 카운트다운이 돌며, 증빙이 하나씩 순서대로 도착한다" 조합이 아카이브 전체에 없음(가장 가까운 `r61/a`·`r51/c`·베이스 인증서 화면·`r43/b` 전부 열람 확인, 전원 메커니즘 상이). `setInterval` 사용은 아카이브 전체에서 LiveAuction·r32/a·r52/a·a뿐.
- b: 속도↔수수료 트레이드오프 자체는 신규이나, "티어 고르기 → 수수료 실시간 파생 → 확인" 이라는 입력×출력 조합 자체는 `r42/c`(SplitPayPlanSelector)·`r71/a`(InstallmentPaymentPlan)와 **부분 재탕** — 슬라이더가 사실상 4단 이산 선택이라 그 유사성이 두드러짐.
- c: 소유권 이전이라는 **도메인**은 `r71/c`(계정합병)·`r65/b`(공동판매)와 분명히 다르나, **실제 구현 메커니즘**(검색+선택 → 비가역 확인)이 `r64/b`(SendBalance)의 수신자 피커 상태형태와 거의 동일하고, c가 핵심 차별점으로 내세운 수락 게이트 자체가 상호작용 불가(정적 기록).

**교차-후보 수렴 관측(판정에 비반영, 기록용)**: 전 3후보가 `type Phase` 문자열 유니온 상태기계 + "NOT X / NOT Y" 헤더 주석 관용구를 공유. a·c는 취소 확인 카피 템플릿("Cancel Request"→"Keep Request"/"Confirm Cancel" 계열)이 거의 동일 — lens1이 이 정확한 쌍이 `r31/a`(AccountDataExportScreen)에도 이미 존재함을 확인(3번째 독립 재현). a·b는 밴드 스타일 블록이 **값까지 동일**(키 이름은 다름 — 하우스 템플릿 공유로 판단, 코드 복제 아님).

**집계**: 1위표 **3-0 만장일치**(a=3, b=0, c=0) — 2-1 다수결조차 아닌, 이 레포 최근 이력에서 드문 완전 합의. tie-break 불요.

**승자: a (PresaleVerificationRequestScreen)**.

## 5. LEARN

L1 delta 1건 append (`native-deltas-provisional.jsonl`) — `tokens.ts`가 `accentBg`를 "선택/강조 전용, 플러딩 금지"라고 **파일 내 주석으로 명시**했음에도 이번 라운드 블라인드 후보 3개 중 2개(b, c)가 독립적으로 카드 전체 배경을 `accentBg`로 플러딩 — landing r73의 "공유 아이콘프레임 그라데이션 플러딩" 발견의 native 대응판. 주석만으로는 억제력이 부족할 수 있음을 시사(기계 검증 규칙 후보).

## 6. 정제 게이트

- 신규 delta는 이 구체적 위치(명시 코드주석 vs 실제 사용)에서 첫 관측 — L1 유지, L2 승격 보류(재현 1회).
- 충돌 쌍 없음. 신규 질문 없음.
- a의 미사용 `blockingPhrase` 필드(r61/a 데이터 형태 구조적 차용, lens1·lens3 공통 관측) — 재사용 가능한 일반 패턴이라기보다 1회성 데드코드라 delta로 올리지 않음(기록은 위 §4에 남김).
- b의 슬라이더 `pointerEvents` 누락 실버그 — 특정 후보의 구현 결함이지 재사용 가능한 교훈이 아니라 delta 대상 아님(패자이므로 §3-1 불요, 기록만 남김).

## 7. 기록

- `auto-ledger.jsonl` 엔트리 append(target=native, round=auto-native-r75, winner=a, variety={theme:light, accent:indigo, face:none} — **native는 테마/액센트가 `tokens.ts`로 구조적으로 고정**돼 매 라운드 디자이너가 자유 선택하는 축이 아니다(웹 타깃과 다름). `scripts/catalog-variety.mjs`는 Tailwind 클래스 스캐너라 RN 소스에 적용하면 `{unknown,none,pretendard}`로 오판하는 것을 직접 확인했으므로, 이 필드는 `auto-native-r73` 선례와 동일하게 tokens.ts 구조에 따른 고정값을 기록한다).
- `vault/index.md` "세대 기록"에 등재.
- 정본(`dash-brief-v3.md`·`design-principles.md`·`page-brief-core.md`·`page-brief-repo.md`·전 `brief-*.md`·`native/GENERATION.md`·`native/src/tokens.ts`)·`/dash` 갤러리·`/v1`~`/v26` 전부 무변경(git diff 확인).
- `.jsonl` append-only 유지. main 커밋 없음 — `evolve/dash`만.
- dev 서버: 웹 서버(3100)는 1라운드가 기동했고 이 세션의 **마지막 라운드**이므로 커밋 후 정지한다. native Expo Web 서버(8091)는 각 스크린샷 사이클마다 기동·정지 완료.
- 이것으로 이 스케줄 실행(`repick-dash-evolve-nightly`)의 2라운드 중 **2번째(마지막)가 완료**됐다 — 1번째(`auto-landing-r74`, winner a, 이미 커밋 `df29e4e2`)와 함께 두 라운드 모두 순차 완주.
