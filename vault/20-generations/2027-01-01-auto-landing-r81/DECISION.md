# DECISION — auto-landing-r81 (target: landing)

## §0 라운드 수
`node scripts/round-budget.mjs "2"` → **N=1** (미채움 0종 — `PAGE_TYPES` 18종 전부 채워짐). 호출자가 2를 요청했으나 스크립트가 1을 내 그대로 1라운드만 돈다. 오늘(2027-01-01, 금요일)은 native 고정 주기(월요일)가 아니므로 native 강제 없음. 타깃은 미채움 큐가 비어 있어 dash/landing/native 균등 난수 — `landing` 당첨.

무인 2연속 요청(스케줄 루틴이 별도로 이 invocation을 두 번 돈다 — round 2는 별도 run으로 뒤따른다)에서 이번이 **1번째 invocation**이다.

Agent 도구 가용성: 있음 — self_judged 아님.

## §1 RETRIEVE
읽음: design-principles.md, page-brief-core.md, page-brief-repo.md, reassign-queue.md("대기 중" landing 항목 없음 — 배정 없이 진행), landing-deltas-provisional.jsonl(1-59행 + tail), curation-criteria.md, ux-guidelines.catalog.md, motion.catalog.md, auto-ledger.jsonl(landing 최근 5개: r76~r80), catalog-variety.mjs 실행 결과(theme dark36/light29, accent amber8·teal8 최다, face pretendard29/mono13).

중복 금지: r72~r80 candidates/*.md 한 줄 컨셉 + landing-deltas 델타 본문에서 소진된 output-visualization 8종(스칼라 다이얼·N행 재정렬·가변카디널리티 커브·2D좌표·레이어스택·분포히스토그램·트리맵·카드스왑) + r78~80의 budget-bucket/dealbreaker-toggle/trade-in-ledger/price-cap/click-to-pin/verification-grid.

## §2 GENERATE
3후보에 서로 다른 방향 배정(디자이너 프롬프트에 조립 브리프 전문 전달, 경로만 주지 않음):
- **a** — 비교/디프 메커니즘(3-way 클레임 비교: seller claim / AI-verified / market avg)
- **b** — 문서/리포트형 텍스트 출력(생성형 검수 메모, 토글마다 문장 자체가 재조립됨 — redline/transcript와 구별)
- **c** — 공간/지리 메커니즘(반경 슬라이더 + 9개 고정 셀러의 실제 거리·방위 기반 극좌표 배치, 2D 좌표 산점도와 구별)

다양성 축: theme — a light권장·b dark권장·c 자유(결과: a light, b dark, c light). accent — amber/teal 최다 축 회피 권장(결과: a rust#A8430F, b lime#84CC16, c rust#B8490C). face — mono 과다 사용 회피 권장(결과: a grotesk, b mono(의도적, 터미널/감정서 컨셉), c grotesk).

## §3 HARD GATE
해시(1차, 1-fix 전): `003a651577737ab9ba6623f11f2fb18b02f6b70c`
- **a**: 1차 실패 — static `no-unlisted-font`×5(인라인 `style={{fontFamily: DISPLAY_FONT}}`가 정적 검사에 리터럴로 안 잡힘) + lint 2건(미이스케이프 아포스트로피, 미사용 import) + sweep `cell-overlap` 390px 7px(표 `th[scope=row]`에 `break-words` 누락, 인접 `td`는 있었음). **1-fix**: 인라인 style 5곳을 전부 Tailwind 임의값 클래스(`[font-family:var(--font-display-grotesk)]`)로 교체 + 미사용 import 제거 + 아포스트로피 이스케이프 + `th`에 `break-words` 추가. 재게이트 10/10 클린.
- **b**: 1차부터 10/10 클린 (1-fix 불요).
- **c**: 1차부터 10/10 클린 (1-fix 불요).

해시(2차, 1-fix 후): `12f35a9202c48ddb71b07300d78ca6a89791ca82`

3후보 전원 생존 → §4 진행.

## §4 JUDGE (블라인드 3렌즈, 후보당 4프레임: -1440·-1440-s70·-1440-s100·-390)
- **렌즈1(브리프 준수)**: 1위 **a** · 2위 b · 3위 **c**(탈락 수준 — Hero-fold 규칙 위반을 소스로 확정: `c/Hero.tsx`가 prop을 전혀 안 받고 리스팅 카드만 정적 렌더, 실제 조작 컨트롤은 `CoverageRadar.tsx`라는 별도 섹션(ProductPreview보다도 아래)에만 존재).
- **렌즈2(상용 완성도)**: 1위 **c** · 2위 a · 3위 b(다크/모노/터미널 미학이 중고거래 소비자 타깃과 결이 안 맞는다는 지적, 인터랙션 깊이 자체는 b가 가장 깊다고 인정).
- **렌즈3(아키타입 차별성)**: 1위 **c** · 2위 b · 3위 a(a는 사실상 파라미터화된 redline/표 변형, b는 문서 재생성이라는 신규 (입력×출력) 조합, c는 극좌표 반경맵이 2D좌표산점도와 명확히 다른 신규 기하 — 단 3후보 매크로 골격(Header→Hero→ProductPreview→단일 위젯 섹션→SocialProof→ClosingCTA)이 동일하다는 수렴 경고 별도 기록, curation-criteria Q21/Q22·Q30과 같은 층위 이동형 수렴).

**집계**: 1위 표 — c 2표(렌즈2·3) vs a 1표(렌즈1) → **2:1 다수결로 c 승자**. 완전 3파전 동률이 아니므로 tie-break 예외(렌즈3이 브리프 렌즈 1위를 최하위로 판정 시 배제) 미적용 — 여기선 렌즈1 자신이 1위로 둔 a가 탈락한 게 아니라 렌즈1이 3위로 둔 c가 다수결로 이긴, curation-criteria Q32가 말하는 **정상적인 2:1**이다.

## §3-1 판정 후 수정 (정제 조치)
승자 c가 렌즈1이 소스로 확정한 **Hero-fold 규칙 위반**(§브리프 규칙 1 — 조작 컨트롤이 Hero 컴포넌트 자신의 JSX 밖에 있음)을 안고 있어, 규칙 위반 해소에 한정해 수정했다:
- `c/Hero.tsx`가 이제 `radiusKm`·`radiusIndex`·`onRadiusIndexChange`·`aggregate`를 prop으로 받아, 기존 리스팅 카드 바로 아래에 **컴팩트 반경 슬라이더 + 1줄 파생 통계**(`{count}/{total} sellers in range, avg match {N}%`)를 같은 컴포넌트 안에 렌더한다 — 동형의 셰어드 스테이트를 두 번째로 노출할 뿐, 기존 `CoverageRadar` 전체 섹션(지도·3분할 통계)은 그대로 유지했다(후보 a의 "Hero 컴팩트 + 본섹션 풀버전" 패턴과 동형 — 취향 개선이 아니라 브리프가 요구하는 최소 구조 요건 충족).
- `c/Client.tsx`에서 `<Hero />` 호출에 동일 prop 4개를 전달하도록 배선.
- **재게이트**: 10/10 클린(위반 0) — 판정 순위에 영향을 줄 만한 취향적 변경이 아니라 구조 요건 해소이므로 **순위 재계산 없음**(c가 그대로 최종 승자).

## §5 LEARN
격리 delta 1건 append (`landing-deltas-provisional.jsonl`, round auto-landing-r81, variant c, level L1) — Hero-fold 위반이 "완전히 동떨어진 신규 섹션" 형태로 재발할 수 있음과 그 해소 패턴(공유 state를 Hero에도 컴팩트 노출)을 기록.

## §6 지식 정제 게이트
기존 landing delta 전체 재검토 — 이번 신규 L1 delta는 design-principles §Landing구조 기본형 1(이미 L2로 승격된 "제품+증명은 첫 폴드에" 규칙)의 **기존 조항 범위 안의 새로운 실패 양상**이다(재귀 케이스 추가이지 별도 원칙 후보 아님) — 독자적 승격 판단(L2/L3) 없이 L1 provisional로 유지, 재현(2라운드+)이 쌓이면 재평가. 충돌 쌍·메타기준 정당화 불가 사례 없음 — questions-queue 신규 질문 없음.

## §7 원장·커밋
- `variety` (script 실측, 단 `theme`는 아래 각주): `{theme: "light", accent: "amber", face: "grotesk"}`. **각주**: `catalog-variety.mjs`의 `readWork`가 c의 토큰 파일(`tokens.ts`에 Tailwind 클래스가 아니라 원시 hex로 `BG="#FDFCFA"`/`FG="#14130F"`)을 인식 못 해 `theme:"unknown"`을 반환했다 — 실제 배경(`#FDFCFA`, 거의 순백)·전경(`#14130F`, 거의 순흑)은 라이트 테마가 명백해 수동으로 `light`로 기록한다(계측의 알려진 한계, 손으로 바로잡음 — 스크립트 자체는 수정하지 않음, 이 라운드의 범위 밖). `accent`는 스크립트의 OKLab 최근접 분류를 그대로 신뢰해 `amber`로 기록(디자이너가 고른 실제 hex는 `#B8490C` 러스트/번트오렌지이나, 최근접 Tailwind 계열 분류가 amber로 나왔다).
- no-winner 아님. 정본 2개·`/dash`·`/v1~v5` 무변경. jsonl append-only 유지.
