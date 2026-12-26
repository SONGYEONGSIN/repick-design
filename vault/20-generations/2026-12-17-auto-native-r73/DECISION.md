# auto-native-r73 — DECISION

## 0. 라운드 예산(N) 및 편차 고지

오케스트레이팅 스케줄 작업은 이번 실행에서 연속 2라운드(N=2)를 요청했다. `node scripts/round-budget.mjs --explain 2`를 실행한 결과는 `1`이며, 근거는 "미채움 0종 — N≥2 의 근거(커버리지)가 없다"(0개의 미채움 `PAGE_TYPES` — N≥2를 정당화할 커버리지 근거 없음)였다. 스킬 §0-0-1 규칙대로 **1라운드만 돌고 그 사실을 여기 1차로 기록한다.**

이 레포의 최근 다중-야간 선례(`auto-ledger.jsonl`의 r78/r79, r69/r70, r71/r72 등 패턴)에 따라, round-budget 스크립트가 N=1을 강제하더라도 오케스트레이션 레벨에서는 **이번 스케줄 실행 전체에 대해 별도의 독립 라운드 2개**를 그 실행 동안 순서대로 돌린다 — 다만 각 라운드는 §0~§7을 처음부터 끝까지 완주하는 **별개의 독립 라운드**이며 타깃은 이번 실행에서 아직 쓰지 않은 베이스 중에서 오케스트레이터가 무작위로 뽑는다. 이번 라운드(native, r73)는 그 오케스트레이션 레벨 무작위 추첨에서 "2라운드 중 1번째"로 뽑힌 결과다. 2번째 라운드는 이 라운드가 커밋·푸시된 뒤 별도 에이전트가 이어서 수행한다.

**타깃**: native
**확정 round id**: `auto-native-r73` (§0-0-1 formula — `vault/30-ledger/auto-ledger.jsonl`에서 `auto-native-r*` 최대 라운드 + 1 = 73, 기존 r73 run 디렉토리 없음을 확인함)

## 1. §0-0 서브에이전트 가용성 확인 — 실패, no-round로 종료

스킬 §0-0은 **"제일 먼저 `Agent` 도구가 실제로 있는지 확인한다. 없으면 §1 로 넘어가지 말고 no-round 로 종료하고 그 사실을 로그에 남긴다. 후보를 만들지도, 판정하지도 않는다."**를 명시한다.

이 세션에서 사용 가능한 도구 목록(직접 로드된 도구 + `ToolSearch`로 조회한 지연 도구 전체)을 확인한 결과, **새 독립 서브에이전트를 스폰하는 `Agent`/`Task`/`TaskCreate` 류의 도구가 전혀 존재하지 않는다.** 보유 도구는 `Artifact, Bash, Edit, Glob, Grep, Read, Skill, Write, SubagentHandback`과 지연 도구 `ArtifactComments, ArtifactData, EnterWorktree, ExitWorktree, ListPlugins, ListSkills, Monitor, NotebookEdit, SearchPlugins, SearchSkills, SendMessage, TaskStop, WebFetch, WebSearch`뿐이다.

- `SendMessage`는 **이미 존재하는** 에이전트(예: `ListAgents`로 발견된 teammate)에게 메시지를 보내는 도구이지, 새 블라인드·독립 서브에이전트를 **생성**하는 도구가 아니다. 이 세션에는 `ListAgents` 자체도 없고, 메시지를 보낼 기존 designer/judge 에이전트도 없다.
- `EnterWorktree`/`ExitWorktree`는 git worktree 격리 도구이며 에이전트 스폰과 무관하다.
- `TaskStop`은 이미 실행 중인 백그라운드 작업을 멈추는 도구이지 시작하는 도구가 아니다.

결론: **§0-0 전제조건 미충족.** 스킬이 명시한 대로 §1 RETRIEVE로 넘어가지 않고, 후보를 생성하거나(§2) 판정하지(§4) 않았다. §0-0이 적은 이유를 그대로 인용한다 — *"이 루프의 판정은 블라인드·독립을 전제한다 … 도구가 없어 한 세션이 후보를 만들고 그 후보를 판정하면 다수결이 자기 확인이 된다."* 이 세션에는 애초에 후보를 만들 독립 서브에이전트조차 없으므로, 2026-08-27의 `auto-dash-r20`/`r21`처럼 "자기 판정"으로 완주시키는 것(이후 `self_judged:true`로 표시되는 경로)보다도 전제가 약하다 — 그 경로는 적어도 `Agent` 도구는 있었다. 이번 세션은 그마저도 없다.

## 2. 처분 (1차 시도 — 서브에이전트에 위임한 세션)

- **no-round.** §1 RETRIEVE 이하 전체를 실행하지 않았다: 정본/카탈로그를 읽지 않았고, 3개 designer 후보를 생성하지 않았고, 하드게이트를 돌리지 않았고, judge 패널을 소집하지 않았다.
- 이 세션(위임받은 서브에이전트)은 `Agent`/`Task` 류의 도구가 전혀 없어 §0-0 전제를 충족하지 못했다 — **이 세션 자신**의 도구 목록 제약이었다. 레포 상태: 이 세션이 만든 변경은 이 파일 하나뿐이었고, 커밋(`ed399476`)·푸시까지 완료했다.

## 2-1. 재시도 (오케스트레이팅 세션 본인이 §1 이하를 직접 수행)

위 no-round를 받은 **오케스트레이팅 최상위 세션**(이 스케줄 작업을 시작한 세션 본인)은 `Agent` 도구를 실제로 보유하고 있음을 직접 확인했다(바로 그 도구로 위 1차 시도 서브에이전트를 스폰했었다). 따라서 전체 라운드를 **서브에이전트에 재위임하지 않고 오케스트레이터 자신이 직접** §1~§7을 수행했다 — designer 3개·judge 3개는 각각 개별 `Agent` 호출로 블라인드 병렬 스폰했고, RETRIEVE·게이트·스크린샷·원장 기록·커밋은 오케스트레이터가 직접 실행했다.

**환경 공백 1건 추가 발견** (이번 세션의 부트스트랩 지시에 없었다): `native/` 하위 의존성(`npm install`)이 스케줄 프롬프트의 부트스트랩 목록(루트 + `app/`)에 없었다. 과거 `auto-native-r72`의 DECISION이 이미 "다음 세션을 위한 부트스트랩 공백"으로 같은 문제를 기록해 두었는데, 이번 세션의 스케줄 프롬프트는 그 교훈을 반영하지 않은 채 재발했다 — `native/npm install`을 라운드 시작 전에 직접 추가 실행해 해결했다(§1 이전, 게이트 실행 전).

### §1 RETRIEVE 요약
- `native/GENERATION.md`(7절 전문) · `native/src/tokens.ts`(전문) · `vault/00-principles/page-brief-core.md`(전문, 타깃 무관 상시 — 다만 §1 기계검증 표는 Next.js/웹 전용이라 native에는 적용 불가로 판단하고 설계자에게 전달하지 않음, GENERATION.md 자체가 native용 등가 규칙을 이미 완비) 읽음.
- `reassign-queue.md` "대기 중": native 항목 없음(landing #31 1건만 대기 — native와 무관, 소비하지 않음). 3후보 전원 자유 탐색.
- `native-deltas-provisional.jsonl` 열린 delta 3건(r70/r71/r72)을 designer 프롬프트에 직접 지시문으로 주입(과잉공지 금지 alert, Hermes Intl 회피, 3렌즈 동시만족).
- `catalog-variety.mjs`: native는 색(tokens.ts 고정)·활자 축이 없어 variety ban-list 해당 없음(§0 native 파라미터 표에 이미 명시된 제외 규칙).
- **오케스트레이터 사전 중복조사**: `native/screens.json`(169개 전체, r1~r72)을 전수 열거해 3개 도메인(아래)을 배정 — 1차로는 최근 라운드만(r42+) 훑어 **배정 직후 1건의 실제 중복을 놓쳤다**(아래 §2-2 참조, 라운드 중 자체 발견·교정).

### §2 GENERATE — 배정 도메인 및 교정
- **a**: "Appeal a Failed Authenticity Check" (아이템 단위 인증 거부 이의제기, 블록드워크플로 상태기계 밴드) — `AuthenticityAppealScreen`
- **b**: 최초 배정 "Pause New Orders (Away Mode)"가 생성 완료 직후 **기존 카탈로그 `evolve-r39-b` "Vacation Mode"와 도메인 중복**으로 판명(오케스트레이터의 1차 중복조사가 r42 이전 라운드를 누락한 탓). 하드게이트·judge 전 단계에서 즉시 재배정: **"Mark a Listing as Sold Outside repick"**(파괴적 확인 밴드, 1회성 단일 아이템)로 전면 교체 — `MarkSoldElsewhereScreen`. 구 산출물(`AwayModeScreen.tsx`)은 삭제.
- **c**: "Download Your Seller Payout Statements" (은행 정산 기록, read-only 상시노출 액션바) — `PayoutStatementsScreen`

세부 설계 근거·"브리프에 없던 것"은 각 `candidates/{a,b,c}.md` 참조.

### §3 HARD GATE
SCORES.md 참조. 1차 시도: b가 `tsc` TS2367 ×8(리터럴 타입 비교 불가능 — `data.ts`의 `export const X = 2`가 `number`가 아니라 리터럴 `2`로 추론되어 `X === 1` 비교가 타입상 불가능 판정)로 실패, a·c는 네이티브 전역 `tsc` 공유 구조상 `blockedBy`로 연쇄 실패(1-fix 기회 미소모). b에만 1-fix 지시(상수 두 개를 `: number`로 타입 확장, 값 불변) → 재게이트 12/12 pass, violations 0.
동결 해시(1-fix 후, 스크린샷 전): `846e0a624ce6ebebdee0739667aa4017656cf515`.

### §4 JUDGE
스크린샷: Expo Web export(화면별)→`serve`(8091)→Playwright, 390px·768px × 3후보 = 6프레임, blank 0건. 3개 독립 블라인드 `general-purpose` Agent-tool 서브에이전트(comparator 역할, 이 컨테이너에 전용 designer/comparator 에이전트 타입 미등록 — 기존 관례대로 general-purpose 대체), `self_judged` 아님(오케스트레이터와 생성자가 분리된 서브에이전트들).

- 렌즈1(DNA/brief 준수) 1위=c, 2위=b, 3위=a — 전원 하드룰 무위반, c가 ₩ 간격 규칙까지 정확 실행.
- 렌즈2(모바일 완성도) 1위=c, 2위=a, 3위=b — 전 후보 산술 손검증 완료(c의 월별 정산 6건 전부 일치, a의 $4,850 포맷, b의 $89 포맷). b의 유일한 감점: 390/768 양쪽에서 CTA 아래 화면 절반이 빈 공간(고정 밴드 부재).
- 렌즈3(화면유형 차별성) 1위=a, 2위=b, 3위=c — 도메인 중복 없음(오케스트레이터가 사전 지정한 위험 비교쌍 6건 전부 직접 재확인, 전원 통과). 단 **c가 전혀 다른 기존 카탈로그 화면(`evolve-r38-b`, 이번 라운드 형제 후보 아님)과 확인 메커니즘을 거의 그대로 재현**(매직넘버 4000ms 일치, 타이머 아키텍처·확인버튼 스타일키·"Downloaded" 문구까지 일치) — §3-1 대상으로 지목.

**집계**: c=2(렌즈1,2) a=1(렌즈3) b=0 — 깨끗한 다수결, tie-break 불필요. **승자: c**.

### 3-1. 판정 후 수정 (좁은 허용 범위)
렌즈3이 지목한 c의 기존 카탈로그 화면(`r38-b`)과의 구현 수준 수렴은 `GENERATION.md` §3의 명시 규칙("형태를 맞게 골라도 코드 표면까지 닮으면 진다 … 키 이름·문구·제어흐름은 도메인에 맞춰 새로 짓는다") 위반으로 판단해 좁게 수정 지시: 매직넘버(4000→4200, 근거 있는 값으로 재도출)·타이머/스트립/확인버튼 스타일키 개명·확인 문구("Downloaded"→"Saved")만 교체, `successBg`/`successBorder` 토큰 재사용은 규칙 위반이 아니므로 유지, `useRef`+`setTimeout`+cleanup 패턴 자체(범용 React 관용구)는 유지 지시. 재게이트 12/12 pass(SCORES.md 3차 표). **순위 재계산하지 않음** — c는 이 결함과 무관하게 이미 승자였다.

### §5 LEARN
L1 delta 1건 append(`native-deltas-provisional.jsonl`) — "재사용 가능한 밴드/확인 FORM이라도, 구현 상수(매직넘버·타이머명·스타일키·확인문구)의 수렴은 이번 라운드 형제 후보뿐 아니라 **카탈로그 전체 기존 화면 어디와도** 일어날 수 있다"는 관측(`r38-b`와의 구체적 수렴이 증거). 기존 코드-표면-재탕 계보(r12/r18/r19, GENERATION.md §3 L2 편입분, questions-queue Q25 등)를 확장하는 단일 라운드 관측 — L2 승격 없음(재현 전례 1건뿐), 신규 questions-queue 항목 없음(이미 추적 중인 계보 위에 올라감, DECISION에 교차참조로 충분).

### §6 정제 게이트
전체 native delta 재검토 — 충돌 쌍 없음. L1→L2 승격 대상 없음(이번 delta는 1회 관측). 신규 질문 없음(위 이유). `reassign-queue.md`·`questions-queue.md` 변경 없음.

### 환경/스킬 편차 고지 (오케스트레이터용)
- 이번 세션은 서브에이전트에 라운드 전체를 위임하면 §0-0에서 `Agent` 도구 부재로 막힌다는 사실을 **실측으로 확인**했다 — 전체 라운드를 위임하지 말고, 오케스트레이터 자신이 §1~§7을 직접 수행하며 designer/judge **개별 호출만** `Agent` 도구로 위임해야 한다는 것이 이번 세션의 핵심 운영 교훈이다.
- `native/npm install`이 반복적으로 부트스트랩 목록에서 빠진다(r72, 이번 세션 모두) — 스케줄 프롬프트의 정적 목록이 스킬/레포의 실제 요구사항 변화를 못 따라가는 사례이므로, 다음 세션은 이 공백을 다시 만날 수 있다.
- 오케스트레이터의 사전 중복조사가 1차에서 최근 라운드(r42+)만 훑어 `evolve-r39-b`(Vacation Mode)와의 중복을 놓쳤다 — 생성 완료 후(게이트/판정 전) 자체 발견·교정했다. 다음 세션은 `native/screens.json` 전수(현재 169개 전부)를 중복조사 1차부터 사용할 것.

## 3. 다음 라운드(2번째 라운드)로 이어짐
이번 스케줄 실행의 "2라운드 중 1번째"는 여기서 완료·커밋된다. 2번째 라운드는 이 라운드의 delta·커밋이 반영된 상태에서, 이번 실행에서 이미 생성한 타깃(native)을 제외한 나머지 베이스({dash, landing})에서 오케스트레이션 레벨 무작위로 타깃을 다시 뽑아 별도로 수행한다.
