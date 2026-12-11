# auto-landing-r62 — DECISION

## §0 — 편차 고지
스케줄 세션이 N=2를 요청했으나 `round-budget.mjs --explain "2"` → `1` (미채움 PAGE_TYPES 0종 — 18종
전부 카탈로그에 등재됨, 근거 만료 — 2026-09-12 개정). **1라운드만 실행하고 그 사실을 여기 첫 절에
기록한다.** `/dash-evolve`가 두 번 반복해서 호출됐어도 두 번째 호출 시점에 다시 round-budget을
독립 재확인했어야 하나, 이번 스케줄 세션은 단일 `/dash-evolve 2` 호출이었고 스크립트가 처음부터
1을 반환했으므로 2번째 라운드 자체가 존재하지 않는다 (참고: 과거 `auto-landing-r58`·`r60`도 같은
이유로 요청된 N=2가 실제로는 1로 강제된 선례가 있다).

`Agent` 도구 가용 확인됨 — designer 3개·judge(lens) 3개 전부 실제 디스패치, `self_judged` 아님
(과거 `r59`·`r60`은 이 환경에 Agent 도구가 없어 self_judged:true로 돌았으나, 이번 세션은 확인
결과 정상 가용 — 간헐적이라는 스킬의 설명과 일치).

2026-12-03 UTC 목요일 → native 주기(월요일 고정) 불발동. 타깃: `works.ts` PAGE_TYPES 18종 전부
카탈로그에 등재됨 → 균등 난수 [dash, landing, native] → **landing**. 라운드 번호: 기존
`auto-landing-r*` 최대값(61)+1 = **62**.

reassign-queue.md "대기 중": landing 항목 없음(#28은 target:dash) — 3후보 전부 자유 탐색.

## §1 RETRIEVE 요약
- BRIEF: `design-principles.md` 전문 + `page-brief-core.md`·`page-brief-repo.md` 재확인.
- DELTAS: `landing-deltas-provisional.jsonl` 최근 20건(r42~r61)을 요약이 아니라 지시로 designer
  프롬프트에 직접 삽입 — hero-fold 계보(document-order/badge-completeness/device-content-density/
  aspect-ratio/headline-pushes-headline-off-screen), manipulation-persists-to-CTA(모든 텍스트
  재진술까지 확장), grid-item 자체 min-w-0, tie-break 가드, 구조차별성=reachable-state 토폴로지
  원칙(스킨 아님).
- `catalog-variety.mjs` banList(최근 3건: `auto-landing-r61`·`auto-dash-r71`·`auto-dash-r70`,
  타깃 교차) → `{theme:["dark"], accent:[], face:["mono"]}` — 다크 2연속·mono 2/3 금지. 3후보 전부
  **light** 테마 배정, 활자는 grotesk/wide/Pretendard-only로 서로 다르게 배정(mono 전원 회피).
- 중복 금지: 최근 5라운드(r57~r61) 아키타입 요약(EligibilityTable 랭크디바이스 / 3-bool 콤보룩업·
  3x2그리드·단일축 카운터 / 연속스크럽+희소오버라이드·조건사다리·다중토글 / 연속타이밍다이얼·
  순차분기트리·6칩확장범위 / 3토글 비단조번들러·연속스크럽+하이워터마크래칫·이진페르소나토글)을
  designer 프롬프트에 "이번 라운드 금지 매크로-버킷"으로 전달 — 3후보 모두 신규 입력축(순열 재배열 /
  이중독립 연속구간브러시 / 명명된 두 기준점 간 연속보간)으로 배정해 회피.

## §2 GENERATE
3개 독립 `general-purpose` Agent 병렬 디스패치(블라인드, 서로의 산출물 비공개). 배정:
- **a — "Priority Stack"**(5요인 드래그-재배열, 5!=120 도달가능상태 → 재배치 가중치 스택바 +
  재가중시 실제로 우승 리스팅이 바뀌는 탑픽 카드, light/emerald/`--font-display-grotesk`)
- **b — "Range Finder"**(가격상한+배터리하한 2축 독립 연속구간브러시 → 재구성 히스토그램 +
  라이브 매치카운트 + 결정론적 top-2 미리보기, light/rose/`--font-display-wide`)
- **c — "Condition Blend"**(명명된 두 기준점("Like New"↔"Heavy Wear") 간 연속 0-100 슬라이더 →
  가격·4단계 등급라벨·SVG 마모오버레이를 하나의 보간함수로 동시 구동, light/violet/Pretendard-only)

## §3 HARD GATE
상세: [[SCORES]]. 1차: a `lint` 1건 실패(`react-hooks/immutability`, `WeightBar.tsx:27` —
render-scope 변수 `cumulative += frac` 재할당) / b·c 전원 1차 클린(10/10, 1-fix 불요).
**1-fix**: a — `let cumulative` 누적 루프를 render-scope 재할당 없는 순수 `Array.reduce`로 교체.
재게이트 **전원 10/10 클린**. Freeze hash(최종): a `2edd37f82ddbd137a429475c10b2be7c1414e1c9`
(1-fix 후) · b `3530c7b4f742cae8072dc2cc728def28756ba561` · c `acd2c8956a592283f6de879613f56558c121c554`.

**오케스트레이터 시각 검증(스크린샷 직접 확인, 두 designer가 "손으로 추정" 명시한 항목)**: a·b·c
전원 390px(scroll-0)에서 4뱃지(match%/grade/verified/discount) 전부 폴드 안 — 직접 확인. **단
c는 데스크톱(1280/1440/1920px, scroll-0)에서 디바이스 일러스트가 폴드 대부분을 차지해 슬라이더·
가격·4뱃지 전부가 폴드 밖**(c-1440.png 직접 확인) — 모바일에서는 같은 단일컬럼 스택이지만 콘텐츠가
적어 통과하고, 데스크톱에서는 동일 구조가 실패하는 비대칭 사례(landing r60/r61 델타 계보와 같은
결함 클래스의 데스크톱 변종). judge들에게 1440 scroll-0 프레임을 포함해 그대로 전달했다.

## §4 JUDGE — 3렌즈 블라인드 패널 (3개 독립 신규 `general-purpose` 디스패치, 상호 비공유, concept
`candidates/*.md` 비공개 유지)
- **렌즈1(브리프/DNA 준수)**: **a 1위 · b 2위 · c 3위.** a: 1440 폴드 PASS(디바이스+4뱃지), 390
  폴드에 대해 "ProductCard 4뱃지 미노출"이라고 보고했으나 **오케스트레이터가 a-390.png를 직접
  재확인한 결과 4뱃지 전부 노출되어 있어 이 claim은 반증됨**(아래 §비고 참조) — 그 외 clamp()
  미사용(breakpoint 클래스만 사용, 지적 타당 → §3-1에서 해소) 지적은 소스 대조로 확인된 실질
  위반. b: 1440·390 둘 다 디바이스+4뱃지 노출(clamp() 정상 사용, 대비 문서화 가장 엄격)이었으나
  c와 동일하게 1440 자체는 아니고 390에서 TopNav가 모바일 폴드를 일부 잠식한다고 지적(미확인,
  스크린샷상 이견 있음 — 판정에는 영향 없음, a·b 모두 1·2위 유지). c: 1440 폴드 FAIL(슬라이더·
  뱃지 전부 미노출, 오케스트레이터 확인과 일치) + line-art 금지 위반(스크래치마크 일러스트가
  anti-slop "라인아트/블루프린트 장식" 조항 저촉) + accent 과다 사용.
- **렌즈2(상용 완성도)**: **a 1위 · b 2위 · c 3위.** a: 1440·390 둘 다 4뱃지 폴드 내 노출 +
  클로징 CTA가 구체적 상품명·match%·grade·가격·할인율을 전부 재인용(가장 강한 조작-지속성). b:
  TopNav+8카드 그리드로 "진짜 마켓플레이스" 느낌 최상위이나, 히어로의 장식용 "36" 고스트 넘버가
  소스 주석("purely decorative, not tied to brush state")으로 확인된 무의미 장식이라 감점, 클로징
  CTA도 집계 카운트만 재인용(a보다 얕음). c: 1440 폴드 실패(동일 발견, 렌즈1과 독립 재현) + 클로징
  CTA 문법 오류("a iPhone 13"→"an iPhone 13" 필요) — 단 진짜 커스텀 SVG 일러스트와 유일한 고객
  후기는 장점으로 인정.
- **렌즈3(구조 차별성)**: **a 1위 · b 2위 · c 3위.** a: 입력축(순열 재배열, 5!=120)이 이 카탈로그의
  기존 10개 패턴 어디에도 없는 범주 — 출력축(탑픽 교체)은 부분 재사용이나 조합 자체는 신규.
  b: 입력축(이중 독립 연속구간)은 "연속슬라이더→차트재계산" 계보의 변형(브러시가 2개로 늘었을
  뿐), 출력축(히스토그램 재구성)도 같은 계보의 일반화 — 구간 자체의 "부분집합 필터링" 의미론만
  신규. c: 입력(단일 연속슬라이더)·출력(값 재계산/리라벨/재드로우) 둘 다 "이미 여러 번 본" 패턴의
  어휘적 정교화(명명된 두 기준점·4단계 라벨·시각 블렌드)일 뿐 위상 자체는 신규가 아님 — 가장
  약한 차별성.

**집계**: 1위 표 **a 3(렌즈1·렌즈2·렌즈3) 완전 만장일치 3:0** — tie-break 불요, no-winner 아님.

## §비고 — 렌즈1 판정 오류 정정 (스크린샷이 최종심)
렌즈1이 "a의 390px ProductCard 4뱃지 미노출"이라고 보고했으나, 오케스트레이터가 동일 파일
`a-390.png`를 직접 Read로 재확인한 결과 "YOUR TOP PICK, LIVE" 카드에 **75% match · Grade A- ·
Verified Seller · -31%** 4뱃지 전부가 스크롤 없이 렌더되어 있었다. [[curation-criteria]]
"계측을 만들 때는 계측 자신을 반증해야 한다 — 스크린샷이 최종심이다"(2026-09-01) 원칙에 따라
렌즈1의 이 특정 claim은 **기각**한다. 다른 세 렌즈 중 어느 쪽도 같은 주장을 하지 않았고(렌즈2는
오히려 a가 390·1440 둘 다 4뱃지 노출이라고 명시), 집계 결과(3:0)에는 영향 없음 — a는 이 claim이
사실이었어도 이미 3표 중 2표(렌즈2·3)를 확보한 선두였다. 이 판정 오류 자체는 질문 큐에 올리지
않는다(표본 1건, 집계 결과 불변, 2라운드 재현 임계 미달).

## §3-1 판정 후 수정 (조건부 허용)
렌즈1이 소스 대조로 구체적으로 특정한 **실질 위반**(승자 a의 헤드라인이 `design-principles.md`
§Layout "clamp 초대형 스케일 대비" 요구를 `text-[2.05rem] sm:text-[2.3rem] lg:text-[3.3rem]`
breakpoint 클래스만으로 구현해 실제 CSS `clamp()` 함수를 전혀 쓰지 않음)을 해소했다:
`Hero.tsx`의 `<h1>` className을 `text-[clamp(2rem,1.9rem+0.4vw,2.3rem)]
lg:text-[clamp(2.6rem,0.88rem+2.7vw,3.5rem)]`로 교체 — 390px·1440px 렌더값이 원래 값과
육안상 동일(스크린샷 재캡처로 확인, 레이아웃 높이·폴드 상태 무변화)하도록 계수를 역산했다.
재게이트 **10/10 클린** 재확인. 순위 재계산 안 함(이미 3:0 만장일치, 이 수정은 결과를 바꾸지 않음
— 취향 개선 아니라 명시된 DNA 규칙 하나의 구현 방식 교정에 한정).

## §5 LEARN — 격리 적재
승자 a의 판정 사유에서 재사용 가능한 delta 1건을 추출해 `landing-deltas-provisional.jsonl`에
append: 순열(permutation) 기반 재배열 입력이 이 카탈로그에 신규 입력축 범주로 인정받았다는 것,
그리고 "재가중 시 실제로 다른 리스팅이 우승하는지 최소 2개 서로 다른 순서로 직접 검증하라"는
designer 자체 검증 관행이 결과적으로 렌즈3 판정에서 "장식적이지 않다"는 근거로 인용됐다는 점을
L1로 기록(아래 커밋에 반영).

## §6 지식 정제 게이트
클러스터링: 기존 hero-fold 계보(r51/r55 document-order, r57 image-aspect-ratio, r60
device-aspect-ratio, r61 device-content-density)에 **"동일 단일컬럼 스택 구조가 콘텐츠 총량
차이로 모바일에서는 통과하고 데스크톱에서는 실패할 수 있다"**는 신규 관측(c)이 더해졌다 — 재현
2라운드 미달(표본 1건)이라 L1로만 적재, L2 승격은 다음 재현을 기다린다. 충돌 쌍 없음. 신규 질문
없음(기존 hero-fold 계보의 연장이지 모순이 아님).

## §7 기록 + 커밋
ledger entry: target=landing, round=auto-landing-r62, winner=a, no_winner=false,
judges={lens1:a, lens2:a, lens3:a}, variety={theme:light, accent:emerald, face:grotesk}.
index.md "세대 기록"에 이번 run 등재. 정본(dash-brief-v3.md·design-principles.md·
page-brief-core.md·page-brief-repo.md)·`/dash` 갤러리·`/v*` 무변경. jsonl append-only.
main 커밋 없음 — evolve/dash만. 스케줄 세션의 요청 N=2는 round-budget.mjs가 1로 강제해 이번
한 라운드로 세션 종료(§0 고지).
