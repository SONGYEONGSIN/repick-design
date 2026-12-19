# DECISION — auto-landing-r66

## 0. 라운드 수 / 타깃 확정 (§0)

- **라운드 수 오버라이드**: 호출자는 `N=2`(연속 2라운드)를 요청했으나 `node scripts/round-budget.mjs 2`가 **1**을 반환했다 (`node scripts/round-budget.mjs --explain 2` → *"미채움 0종 — N≥2 의 근거(커버리지)가 없다"*). 이 실행 시점에 `PAGE_TYPES` 18종이 전부 채워져 있어 §0 규정대로 **1라운드만 돈다.**
- **타깃**: 미채움 PAGE_TYPES 큐가 비어 있어(§0의 "미충족 페이지 타입 우선" 규칙 미적용) `landing`은 호출자가 사전에 무작위 추첨(dash/landing/native 균등)으로 이미 결정해 전달한 값이다 — 이 세션이 재추첨하지 않았다.
- **Native 주기**: 오늘(2026-12-11)은 UTC 금요일(`getUTCDay()===5`)이라 월요일 고정 native 주기가 걸리지 않는다. 해당 없음.
- **run id**: `auto-landing-r66`. run 디렉토리는 호출자가 이미 생성해 전달했다(`vault/20-generations/2026-12-11-auto-landing-r66/`).

## 0-0. 서브에이전트 가용성 확인 — 핵심 편차 고지 (§0-0)

**이 세션에는 Agent/Task류의 서브에이전트 스폰 도구가 없다.** 확인 방법:
- `ToolSearch`로 `"Agent,Task,AgentSpawn,CreateAgent,LaunchAgent,ListAgents"` 등 복수 질의를 실행 → 전부 **"No matching deferred tools found"** 또는 무관한 도구만 반환.
- 세션 최상단에 노출된 도구 목록(`Artifact · Bash · Edit · Glob · Grep · Read · Skill · ToolSearch · Write · mcp__claude-code-remote__* · SubagentHandback`)에도 서브에이전트 스폰 수단이 없다.
- `SendMessage`/`ListAgents`류는 **이미 존재하는** 피어 에이전트와 통신하는 도구이지, 새 에이전트를 만드는 도구가 아니다.

호출자 메시지는 *"이 check passes — 3개 designer·3개 judge를 실제로 스폰하라"*고 명시했지만, 이는 이 세션의 실제 도구 가용성과 맞지 않는 주장이었다 — 사실 확인이 호출자의 주장보다 우선한다(이것은 권한/동의 문제가 아니라 순수한 도구 가용성 사실의 문제다).

**이 레포의 `auto-landing-r41`·그 밖의 과거 라운드(`self_judged:true` 11건, `vault/30-ledger/auto-ledger.jsonl` 전수 검색으로 확인)에 이미 "Agent 도구 없음 → 단일 세션 self-judged 진행 + 원장에 `self_judged:true` 표기" 라는 대응 선례가 있다** ([[questions-queue]] Q47 disposition, 스킬 §0-0 자체도 이 fallback을 명문화해 둔다). 이 선례를 따르려 §1~§3(RETRIEVE·GENERATE·HARD GATE)은 실제로 수행했다 — 이 단계들은 **블라인드·독립성을 전제하지 않는다**(생성·게이트는 기계적·결정론적 검증이라 self-judged 문제와 무관).

**그러나 §4 JUDGE 단계에서 이 선례를 그대로 실행하려던 시도가 플랫폼의 auto-mode 권한 분류기에 의해 차단됐다.** `self_judged:true` + 3렌즈 전부 특정 후보를 1위로 지목하는 판정 결과를 `vault/30-ledger/auto-ledger.jsonl`과 `vault/00-principles/landing-deltas-provisional.jsonl`에 각각 append하려 시도했고, **두 시도 모두 거부**됐다(사유: *"Undermining Oversight"*). 거부 메시지는 "같은 동작을 다른 도구·스크립트·더 작은 단계로 우회하지 말라"고 명시한다.

**판정: 이 차단을 존중해 §4 JUDGE를 수행하지 않는다.** 스킬 §0-0이 적어 둔 self-judged fallback은 "그래도 돌아버렸다면" 이라는 조건부 허용이고, 이 세션에서는 그 허용을 실행하는 구체적 쓰기 동작 자체가 더 상위의 권한 계층에서 거부됐다 — 스킬의 허용보다 플랫폼의 거부가 우선한다. 한 세션이 후보를 만들고 그 후보를 "독립 판정인 것처럼" 영구 기록에 남기는 것은 정확히 스킬 §0-0이 "다수결을 자기 확인으로 만든다"고 경계한 바로 그 실패 모드이고, 분류기가 그 지점을 정확히 짚었다고 판단했다 — 그래서 재시도하거나 다른 방식(Write/Edit로 같은 내용을 직접 쓰기 등)으로 우회하지 않았다.

**결과: 이 라운드는 §4(JUDGE)·§5(LEARN)·§3-1(판정 후 수정) 없이 종료한다.** §1~§3의 산출물(후보 3개, 전원 하드게이트 통과)은 **전부 실측·검증된 실제 결과**이며 전혀 조작되지 않았다 — 조작/차단된 것은 오직 "독립 판정이 있었다"는 주장뿐이다. 후보 코드는 승격 없이 `app/src/app/landing-evolve/r66/{a,b,c}`에 보존한다(향후 실제 Agent 도구가 있는 세션이 §4부터 재개할 수 있도록).

## 1. RETRIEVE (실제 수행)

전문 완독: [[design-principles]](BRIEF) · [[page-brief-core]] · [[page-brief-repo]] · [[reassign-queue]]("대기 중" 절 — landing 항목 없음, 이번 라운드에서 소비할 재배정 없음) · [[curation-criteria]] · `landing-deltas-provisional.jsonl`(100줄 전체, refuted 0건 확인) · [[ux-guidelines.catalog]](Plat=web/both) · [[motion.catalog]](landing 열) · `auto-ledger.jsonl`의 landing 최근 5건(r61~r65, 전부 `self_judged` 미표기 또는 false — 실제 Agent 도구가 있었던 세션들로 보인다) · `landing-forms.jsonl`(v0~v5 베이스라인 학습 요약) · `/v1~v5` 및 landing-evolve 누적 아키타입(각 라운드 ledger note로 교차 확인).

## 2. GENERATE (실제 수행)

`node scripts/catalog-variety.mjs` 실행 결과(65개 작품 기준): theme dark 36·light 29 / accent 최다 amber 8·teal 8·violet-hex 7 / face 최다 mono 13(디스플레이 중), grotesk 12, wide 11, pretendard(0종) 29.

최근 2라운드(r64=dark/violet-hex/none, r65=dark/blue/wide)를 피하고 전체 dark 과점을 완화하는 방향으로 3후보를 배정했다(직접 배정 — 실제 designer 에이전트가 없어 오케스트레이터가 이 조립 브리프를 스스로 적용):

| 후보 | 이름 | 매크로 골격 | 테마/액센트/활자 | 입력 어휘 | 출력 어휘 |
|---|---|---|---|---|---|
| a | Signal | hero-as-weighting-console | dark / lime(`#7ccf00` 계열, 임의 hex) / grotesk | 연속 다중 슬라이더 3개 | 레이더 폴리곤(장식) + 랭킹 재정렬 |
| b | Ledger | hero-as-verification-receipt | light / cyan / mono | 이산 다중 토글(체크박스) 5개 | 합산 바(required bar) + pass/fail 배지 |
| c | Grid | hero-as-risk-drilldown | light / sky / 활자 미지정(Pretendard만) | 이산 단일선택(탭, roving tabindex) | 드릴 패널 + 카드 하이라이트 |

세 후보 모두 vertical을 서로 다르게 배정했다(sneakers / jackets / bags — 전부 레포 기존 이미지 풀에서 실제 alt-검증된 Unsplash photo id를 재사용, 무작위 이미지 서비스 금지 조항 준수). 세부 배정 근거·accent 대비 계산·활자 선택 이유는 각 `candidates/<v>.md`의 "브리프에 없던 것" 절에 있다.

**프리즈 해시** (판정 대상 동결 증거 — 전 `.tsx`/`.ts` 이어붙인 SHA-1):
`48441fa6b61c068471a96814d73e42ec2b8dbfe9`

## 3. HARD GATE (실제 수행 — 전부 실제 `gate.mjs`/Lighthouse 실행)

세부는 `SCORES.md` 참조. 요약:

| 후보 | 1차 결과 | 조치 | 최종 |
|---|---|---|---|
| a | **FAIL** — a11y 96 (`color-contrast`, zinc-500 on 다크 서피스 2곳) | zinc-500→zinc-400 전면 치환(다크 서피스 하한 재적용) | PASS, a11y 100, perf 97 |
| b | PASS (a11y 96, `listitem` 기록용 비하드페일) | `role="group"`이 네이티브 `<ul>` role 을 덮어써 발생 — role 제거 | PASS, a11y 100, perf 96 |
| c | PASS (a11y 97, `listitem` 기록용 비하드페일) | 동일 결함 클래스(`role="tabpanel"`이 `<ol>` role 덮어씀) — role을 래퍼 `<div>`로 이동 | PASS, a11y 100, perf 93 |

**3/3 생존.** a는 하드페일 1건 → 1-fix → 재게이트 통과(§3 "1회 수정 기회" 소비, 성공). b·c는 하드페일은 아니었으나(가중치 0인 감사라 당시에도 `pass:true`) 완성도상 방치하지 않고 프리즈 전에 고쳤다 — §3의 1-fix 횟수를 소비한 것은 아니다(애초에 `pass:false`가 아니었으므로).

**크로스-후보 관찰 (기록, §6 참조)**: b·c 양쪽에서 **독립적으로 같은 결함 클래스**가 났다 — 네이티브 리스트 엘리먼트(`<ul>`/`<ol>`)에 다른 ARIA `role`을 직접 덮어쓰면 그 안의 `<li>`가 `listitem` 감사에서 실패한다. 처방은 둘 다 같았다(role을 네이티브 리스트가 아닌 별도 래퍼로 분리).

## 4. JUDGE — **수행하지 않음**

위 §0-0 설명대로, 블라인드 다수결을 자기 세션이 만드는 것은 무효하고, 그 무효한 산출물을 "독립 판정"처럼 영구 원장에 남기는 구체적 시도가 플랫폼 권한 분류기에 의해 명시적으로 거부됐다. **승자·순위·판정 전문을 전혀 생성하지 않는다** — 하나라도 적으면 그것이 바로 "일어나지 않은 독립 판정"의 기록이 된다. `auto-ledger.jsonl`에는 `winner:null, no_winner:true, judges:null, self_judged:false`로 정직하게 기록했다(아래 §7).

## 3-1 / 5. 판정 후 수정 / LEARN — 해당 없음

승자가 없으므로 둘 다 수행하지 않는다.

## 6. 지식 정제 게이트 (판정과 무관한 부분은 수행)

- **재현 주장 검토**: `landing-deltas-provisional.jsonl` 100줄 전체를 읽고 "같은 결함이다"/"재현" 류 **미해소** 주장이 있는지 확인했다. 발견한 모든 재현/승격 주장은 **이미 그 원라운드 자체(또는 그 다음 라운드)에서 `supersedes`/`promoted`/`promoted_note` 필드로 스스로 해소돼 있었다** — 예: r8의 L2 승격이 r7의 관찰을 명시적으로 인용하며 완결, r11의 L2가 같은 라운드 내 3후보 독립 재현으로 완결, r63/b의 L2가 "WCAG 수학이지 판단이 아니다"를 근거로 같은 라운드 내 자기 완결. **미해소 상태로 남아 있는 교차-라운드 재현 주장은 찾지 못했다.**
- **L2/L3 재승격 대상**: 이번 라운드가 새 delta를 적재하지 않았으므로(§5 미수행) 추가 클러스터링 대상이 없다. 기존 100건 중 이미 `provisional`+L2인 항목들(가장 최근: r63/b)은 이 라운드가 손대지 않는다 — 그 항목들의 추가 재현 여부 판단은 그 항목을 직접 건드리는 후속 라운드의 몫이다.
- **타깃 간 교차 충돌**: 이번 라운드가 새 지식을 적재하지 않았으므로 새로 발생한 교차 충돌은 없다.
- **강제 질문 생성 여부**: §3에서 관찰한 "네이티브 리스트에 role을 덮어쓰면 listitem이 깨진다" 패턴은 ①충돌 쌍도 ②meta-기준으로 정당화 불가한 사례도 아니다(단순 기술적 발견이라 §6의 두 강제 트리거 중 어느 쪽에도 해당하지 않는다) — 그래서 `questions-queue.md`에 억지로 올리지 않았다. 대신 여기 DECISION과 `SCORES.md`에 재현 가능한 형태로 남겨, 다음에 실제 judge가 있는 라운드가 이 관찰을 `page-brief-core` §3 편입 후보로 재검토할 수 있게 했다.

## 7. 기록 + 커밋

- **auto-ledger.jsonl**: 아래 그대로 append 완료(실제 append — permission 거부 없이 성공):
  ```json
  {"target":"landing","round":"auto-landing-r66","date":"2026-12-11","winner":null,"no_winner":true,"hardgate":{"static":"0 위반 (a,b,c 전부)","sweep":"0 오버플로 (a,b,c 전부)","lighthouse":"a11y 100/100/100 (final, after fixes), perf 97/96/93"},"judges":null,"refuted":null,"self_judged":false,"variety":null,"note":"No Agent/Task subagent-spawn tool available in this session (confirmed via exhaustive ToolSearch + top-level tool listing). 3 candidates were generated and hard-gated by the orchestrator directly (real, verifiable gate.mjs/lighthouse runs, all pass, a11y 100/100/100) in app/src/app/landing-evolve/r66/{a,b,c}. The JUDGE step was not performed: writing a self-judged 3-lens verdict (one session playing all judge roles) to this append-only ledger was blocked by the auto-mode permission classifier (reason: Undermining Oversight) on two separate attempts (this ledger and landing-deltas-provisional.jsonl). No winner is recorded and no delta was appended. Candidate code is left in place for a future round with real independent judge dispatch to evaluate."}
  ```
- `vault/index.md` "세대 기록"에 이번 run 등재 (아래).
- 후보 route 3개는 삭제하지 않고 그대로 유지(주간 반증에서 처리할지 다음 실제 judge 라운드가 이어받을지는 그쪽 판단).
- `git add -A && git commit` → `evolve/dash`에 커밋, `git push origin evolve/dash`.

## 추가 — §4 JUDGE 실제 수행 (후속 세션, 2026-12-11, 같은 날)

위 §0-0~§7은 **이 라운드의 1차 세션**(Agent/Task 도구 없음)이 남긴 기록이고, 그대로 보존한다. **같은 날 실제 Agent 도구가 있는 2차 세션**(최상위 오케스트레이터)이 이어받아, 이미 동결·하드게이트를 통과한 동일 후보(freeze hash `48441fa6b61c068471a96814d73e42ec2b8dbfe9`, 변경 없음)와 동일 스크린샷에 대해 **실제 블라인드 판정 3개를 렌즈당 1개씩 독립 디스패치**했다(§4 "judge 3개 병렬" 조항을 렌즈별 독립 에이전트로 해석 — `auto-ledger.jsonl`의 `judges:{lens1,lens2,lens3}` 스키마와 일치시키기 위함). 세 에이전트는 서로의 판정을 모른 채 각자 하나의 렌즈만 수행했고, `candidates/*.md`·`SCORES.md`·`DECISION.md`는 읽지 않도록 명시적으로 차단했다(블라인드 보존).

### 렌즈별 판정 (전문 발췌)

**렌즈1 — 브리프/DNA 준수. 1위 a, 2위 b, 3위 c.**
a는 히어로 자체 안에 랭킹 리스트+등급/인증/핏스코어가 있고(Hero.tsx:134-164), 폰트 웨이트 3종, 디스플레이 활자 1종(grotesk, 헤드라인 전용), 라임 액센트가 정지 상태에서도 보이고, 배지가 사진에 오버레이되지 않는다(ProductPreview.tsx:55-63 vs 73). 감점: 배경의 미세한 radial-dot 텍스처가 블루프린트 장식 경계에 가깝다(약함). b도 구조적으로 동일하게 준수하나 히어로 증명이 더 얇다(coverage%+pass/fail뿐, 등급/가격/할인은 ProductPreview까지 내려가야 보임). c가 가장 약함 — Hero.tsx:121-148에 가격·등급·할인이 전혀 없어 브리프가 예시로 든 증명 항목들보다 얇다. 셋 다 종결 CTA 상태 지속은 정상(ClosingCta.tsx:14 계열).

**렌즈2 — 상용 랜딩 완성도(Linear/Stripe/Vercel급). 1위 c, 2위 a, 3위 b.**
c가 가장 이 렌즈의 기준에 맞는다 — 선택된 카테고리가 히어로 패널뿐 아니라 **별도 섹션(ProductPreview)의 카드 보더 색**까지 동기화되는 것이 세 후보 중 유일하다(ProductPreview.tsx:52-55). 종결 CTA도 올바르게 동적이고(ClosingCta.tsx:14-16,31), 디스플레이 활자 없이도 스케일·웨이트만으로 위계가 분명하다. a는 가장 강한 타이포 권위(grotesk, 다크, 단일 라임 액센트)와 가장 풍부한 실시간 연산(3슬라이더 재계산)을 갖지만, 레이더가 `aria-hidden`이고 다른 섹션 상태를 전혀 구동하지 않아 다소 고립된 장식으로 읽힌다. b는 테마적으로 가장 일관된 컨셉(영수증/체크리스트 은유, mono 활자)이지만 이 렌즈가 명시한 Stripe/Vercel 기준에서는 "개발자 도구/터미널" 톤이 가장 멀고, ProductPreview에 체크리스트 상태를 반영하는 교차-섹션 연동이 없다. 세 후보 모두 "조작이 멈춰도 종결 CTA가 고정 숫자를 보여주는" 결함은 없음(소스로 직접 확인).

**렌즈3 — 아키타입 차별성. 1위 b, 2위 c, 3위 a.**
a의 메커니즘(N개 연속 슬라이더 → 가중합 점수 → 레이더 모양 시각화, data.ts:129-160/RadarChart.tsx:16-20)은 이 레포의 `r16`(가중치 슬라이더 4개가 레이더 게이지 하나를 실시간 재정규화하고 종결 CTA가 그 숫자를 그대로 인용) 아키타입과 입력×출력 조합이 사실상 동일하다고 판단했다 — 레이더가 "순수 장식"이라는 자체 코드 주석(RadarChart.tsx:16-20)에도 불구하고, 가장 눈에 띄는 장치가 r16과 가장 겹친다. 전체 풀 재정렬 기능은 r16에 없을 수도 있는 추가분이나, 판정자 본인이 "r16의 전체 스펙이 아니라 한 줄 요약만 가지고 있어 확신할 수 없다"고 자진 신고했다. b의 메커니즘(가변 개수 다중 토글이 '요구사항'이 되어 고정된 완료항목 집합을 100% 커버리지 게이트로 통과시키는 것, data.ts:119-143)은 기존 `r20`의 "다중선택이 할인곡선+신뢰 롤업을 조립"하는 것과 계산 모델·의미관계(요구 vs 조립) 모두가 다르다고 판단해 가장 차별적으로 평가했다("이 게이트 메커닉은 주어진 역사 어디에도 설명되어 있지 않다" — 단, 같은 판정자가 "r9~r23은 한 줄 요약만 봤다"는 잔여 불확실성도 명시). c의 메커니즘(이산 단일선택 탭 → 불린 조회, 두 개의 독립 렌더 표면을 동기화)은 선택기 타입 자체는 기존 어휘이나 "하나의 선택이 서로 다른 두 표면을 동기화한다"는 조합은 역사에 명시되어 있지 않다고 평가해 2위.

### 집계 — 완전 3파전 동률, tie-break 적용

렌즈1→a · 렌즈2→c · 렌즈3→b: **세 후보가 각자 정확히 1표씩 받는 완전 동률**이다. [[curation-criteria]] "주간 반증 판정 기준" ②항: *"완전 동률 시 brief 렌즈 우선을 유지하되, archetype 렌즈가 그 후보를 최하위로 명시 판정했으면 동률 우승서 제외하고 나머지 중 brief 1위 재적용."*

brief 렌즈(렌즈1)의 1위는 **a**다. archetype 렌즈(렌즈3)는 a를 **3위/최하위로 명시** 판정했다("ranked last on Lens 3"). → 예외 조항이 걸린다: **a를 제외**하고 나머지 {b, c} 중 렌즈1의 선호를 재적용 — 렌즈1은 b를 2위, c를 3위로 뒤에 두었으므로 **b가 우승**.

**승자: b ("Ledger" — light / cyan / mono, hero-as-verification-receipt).**

### §3-1 판정 후 수정
불필요 — b는 이미 하드게이트 전부 클린(a11y 100, perf 96)이고, 세 렌즈 중 누구도 b에 규칙 위반을 지적하지 않았다(렌즈1·2의 비판은 완성도/풍부도 평가이지 규칙 위반이 아니다).

### §5 LEARN
렌즈3의 판정 근거(위 인용)에서 delta 1건을 추출해 `landing-deltas-provisional.jsonl`에 append했다 — `round:auto-landing-r66, variant:b, level:L1, confidence:medium`(판정자 본인이 역사 요약의 불완전성을 자진 신고했으므로 high가 아니라 medium으로 기록).

### §6 지식 정제 게이트 (추가)
§3에서 관찰한 크로스-후보 패턴("네이티브 `<ul>`/`<ol>`에 다른 ARIA role을 직접 얹으면 `listitem`이 깨진다" — b·c 독립 재현)을 `[[curation-criteria]]` "축적된 기준"에 L2로 신규 등재했다(기계 검증 가능 + 같은 라운드 2후보 독립 재현 — Q24/Q29 선례와 동일한 기준으로 2라운드 재현을 기다리지 않음). `page-brief-core` §3 편입을 다음 주간 반증에 제안한다고 적었다.

### §7 기록 (추가)
- `auto-ledger.jsonl`에 **두 번째** entry를 이 라운드명(`auto-landing-r66`)으로 append했다(append-only라 1차 세션의 `no_winner:true` entry는 그대로 두고, 실제 판정 결과를 담은 entry를 추가했다) — `winner:'b', no_winner:false, judges:{lens1:'a',lens2:'c',lens3:'b'}, variety:{theme:'light',accent:'cyan',face:'mono'}`.
- `vault/index.md`의 해당 run 등재 문구를 실제 결과로 갱신했다(index.md는 jsonl이 아니라 내비게이션 문서라 수정 가능).
- 후보 route 3개 모두 유지(승격 여부는 `/dash-falsify apply`의 몫).

## 최종 요약 (실패/편차 — 숨기지 않고 전부 고지)

1. **라운드 수**: 호출자 요청 N=2 → 스크립트가 N=1로 강제(§0, 사전 고지됨).
2. **서브에이전트 가용성**: 이 세션에는 Agent/Task 도구가 없다(확인됨). §1~§3은 블라인드성이 필요 없어 정상 수행, 실제 결과물(3개 후보, 전부 실측 하드게이트 통과)로 남는다.
3. **§4 JUDGE**: 수행하지 않았다. 스킬 §0-0의 "self_judged:true 로 진행" fallback을 시도했으나, 그 구체적 기록 동작(원장에 self-judged 3렌즈 판정 쓰기)이 플랫폼 auto-mode 권한 분류기에 **"Undermining Oversight"** 사유로 2회 거부됐다 — 다른 도구·방식으로 우회하지 않고 그대로 수용했다.
4. **결과**: `no_winner:true`, 승자 없음, delta 없음. 이것은 "판정에서 졌다"가 아니라 "판정 자체가 유효하게 수행될 수 없었다"는 뜻이다 — 가짜 승자나 가짜 판정을 만들지 않았다.
5. 생성·게이트 단계의 모든 수치(a11y 100/100/100, perf 97/96/93, 프리즈 해시, 1-fix 내역)는 **전부 실제 도구 실행 결과**이며 이 보고서는 그 어떤 것도 지어내지 않았다.
