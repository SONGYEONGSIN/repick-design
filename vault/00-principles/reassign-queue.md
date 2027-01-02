# 재배정 큐 — 탈락했지만 형태는 살아 있는 것

승격되지 못한 후보 중 **탈락 사유가 형태가 아니라 규칙 위반**인 것을 담는다. 다음 라운드가 이 큐를 읽어 후보 하나에 그 형태를 배정한다.

**왜 이 파일이 있나.** [[curation-criteria]] 는 2026-08-24 에 *"게이트 탈락은 형태 판정이 아니다 — 탈락한 형태는 재배정 대상이다"* 를 세웠는데, **그 결정을 읽는 단계가 어디에도 없었다.** 결과는 2연속 누락이다 — `landing r14/c` 는 `r15` 가, `dash r18/c` 는 `r19` 가 그냥 지나갔다. 규칙이 산문에만 있으면 존재하지 않는 것과 같다는 교훈이 [[page-brief-repo]] 미로드 사고와 **같은 주에 두 번** 나왔다.

## 규약

- **넣는 시점**: `/dash-falsify apply` 에서 킵하지 않기로 한 후보 중, 사유가 **형태가 아닌** 경우
- **읽는 시점**: `/dash-evolve` §1 RETRIEVE — 해당 타깃 항목이 있으면 §2 에서 후보 하나에 배정
- **배정문에 탈락 사유를 반드시 명시한다.** 그러지 않으면 같은 데서 또 떨어진다
- **소진**: 재배정된 라운드가 끝나면 결과와 무관하게 아카이브로 옮긴다(킵되면 승격, 또 떨어지면 사유를 갱신해 다시 넣을지 판단). 한 형태가 큐에 무한 잔류하지 않게 한다
- 한 라운드에 **큐 항목은 최대 1개만** 배정한다 — 3후보 중 하나까지다. 재배정이 라운드의 탐색 폭을 잡아먹으면 안 된다

## 대기 중

(34번은 2026-12-28 `auto-dash-r85/a`로 소진되어 아래 아카이브로 이동했다 — 아래 참조.)

(33번은 2026-12-25 `auto-dash-r83/a`로 소진되어 아래 아카이브로 이동했다 — 아래 참조.)

(32번은 2026-12-22 `auto-dash-r81/a`로 소진되어 아래 아카이브로 이동했다 — 재배정 사유(OutcomeBadge/decision-panel 컬럼폭·겹침) 완전히 해소: `VerdictMark`를 아이콘전용+`sr-only` 텍스트로 재설계해 Outcome 열 최소폭 자체를 낮췄고, colgroup을 `<table>`에 `min-w` 안전장치와 함께 재배분(Time 16%/Listing 44%/Score 22%/Verdict 18%), 1264~1920px 전 구간 재게이트 클린(`dash-sweep.mjs` 직접 실행으로 orchestrator가 재확인). 브랜드명은 "Calibrate"로 교체(동일 후보로 오인 방지, 재배정 규약 그대로). 이 라운드의 승자는 아니었다(judge 렌즈 2-1 majority, b "Sendrail" 승리) — 라운드 결과와 무관하게 소진 규약대로 아카이브로 이동한다. 아래 참조.)

> **같은 라운드(r80)에서 candidate c("Gradeline", bento-grid 모자이크 운영 콘솔, dark/sky/grotesk)도 동시에 탈락했으나 큐에 등재하지 않았다** — 1차 하드게이트가 `sweep`(390px `cell-overlap` "Queue"↔"Min/item" 6px + `page-overflow` 10px) + `a11y`(`button-name`, 헤더 CTA 라벨이 `hidden sm:inline`이라 390px 아래에서 아이콘만 남아 접근 이름이 빔) 복합 실패였다. 오케스트레이터의 1-fix가 `button-name`과 `cell-overlap`은 정확히 해소했으나(각각 `sr-only sm:not-sr-only` 치환, `AuthQueueCard.tsx`의 colgroup·패딩 재배분), **`page-overflow` 10px는 수정 전후 완전히 동일한 수치로 재실패**했다 — 오케스트레이터가 그 테이블이 원인이라고 추정하고 고쳤으나 실측 결과 그 추정이 틀렸고, **진짜 원인은 특정되지 않았다**. 단일 결함으로 좁혀지지 않아 "가장 단일하게 진단되는" 등재 기준(32번 참조)에 못 미친다. 다음에 이 형태를 재배정한다면 **Playwright 로 390px 에서 바이너리 서치해 진짜 오버플로 요소부터 특정한 뒤** 고쳐야 한다(이번 라운드처럼 테이블을 추정만으로 고치면 또 틀릴 수 있다). 소스·컨셉은 `app/src/app/dash-evolve/r80/c/`·`candidates/c.md`에 보존.


(31번은 2026-12-17 `auto-landing-r71/a`로 소진되어 아래 아카이브로 이동했다 — 재배정 사유(focus 12/12, NAV_LINK/CTA_PRIMARY/CTA_GHOST의 transition-colors가 outline-color를 재도입) 완전히 해소: 재게이트 `focus` 포함 10/10 클린. designer가 9개 파생 상수 전부를 감사해 `## Focus-ring audit` 절에 기록했다. 다만 이 라운드의 승자는 아니었다(judge 렌즈 2-1 majority, b 승리) — 라운드 결과와 무관하게 소진 규약대로 아카이브로 옮긴다. 아래 참조.)

(30번은 2026-12-15 `auto-landing-r69/c`로 소진되어 아래 아카이브로 이동했다 — 재배정 사유(390px sweep overflow) 완전히 해소, 라운드 자체는 다른 후보가 승격됐다. 아래 참조.)

(29번은 2026-12-11 `auto-dash-r75/a`로 소진되어 아래 아카이브로 이동했다 — 재배정 사유 완전히 해소, 라운드 자체는 다른 후보가 승격됐다. 아래 참조.)

> **같은 라운드에서 candidate a("Flightline", Gantt/timeline 미디어-플라이팅 콘솔, dark/orange/wide)도 동시에 탈락했으나 큐에 등재하지 않았다** — 1-fix가 `useMemo` 제거로 `react-hooks/refs` 린트를 해소하려 했으나 **같은 규칙·같은 지점에서 재게이트 동일 실패**(오케스트레이터 직접 특정: 원인은 메모이제이션이 아니라 `scrollTo`(ref를 읽는 콜백)를 클로저로 감싼 뒤 렌더 중 호출되는 별도 팩토리 함수 `buildNavItems`에 인자로 넘기는 **그 간접 호출 자체**다 — 그 함수가 콜백을 즉시 호출하지 않고 저장만 해도 린터는 정적으로 구분하지 못한다). 단일 디펙트·단일 지점이라 등재 자격은 있으나(이 교훈을 아래 LEARN delta로 별도 적재), 29번이 더 단순하고 같은 라운드 내 실증된 반대 사례가 있어 **먼저 배정**했다 — 큐 규약상 한 라운드 1개 한도. 소스·컨셉은 `app/src/app/dash-evolve/r74/a/`·`candidates/a.md`에 보존.
> **candidate b("Portline", 적재 배차 데이터그리드, light/green/grotesk)도 동시에 탈락했다** — **복합 실패**(`sweep` table-overflow 1264~1366px 4건 중 1건만 소폭 축소되고 나머지 불변 + `focus` 무표시 60건이 1-fix 후 **원래 대상(체크박스·확장 버튼)에서 전체 페이지의 모든 인터랙티브 요소로 확대**)라 "가장 단일하게 진단되는" 기준에 못 미친다 — 등재하지 않는다. 소스·컨셉은 `app/src/app/dash-evolve/r74/b/`·`candidates/b.md`에 보존.

> **같은 라운드(r71)에서 candidate a("Tern", trust & safety 에스컬레이션 피드, feed-centric, light/teal/wide)도 동시에 탈락했으나 큐에 등재하지 않았다** — 사유가 1-fix로 완전히 해소되지 않았다: a11y 100→88(1차)→96(1-fix 후, 재게이트 재실패)로, `aria-hidden-focus`는 해소됐으나 `color-contrast`·`label-content-name-mismatch` **최소 2건이 잔존**(원인 미특정 — 1-fix가 특정 엘리먼트를 고쳤다고 보고했으나 재측정에서 동일 감사가 그대로 재현되어, 수정자가 지목한 지점이 실제 위반 지점이 아니었거나 다른 위반이 추가로 남아있다). 2건 이상 겹친 복합 실패라 "가장 단일하게 진단되는" 기준(위 `auto-dash-r55`·`r67` 선례와 동일 처리)에 못 미친다. 소스·컨셉은 `app/src/app/dash-evolve/r71/a/`·`candidates/a.md`에 보존되어 있어 이후 Bash/게이트 접근이 있는 라운드가 Lighthouse axe 리포트를 직접 열어 어떤 엘리먼트가 걸리는지 특정할 수 있다.

(27번은 2026-11-29 `auto-dash-r69/a`로 소진되어 아래 아카이브로 이동했다(재배정 사유 완전히 해소 — 헤더 검색 버튼에 `min-w-0` 추가, 재게이트 10/10 클린 — 그리고 그 후보가 이번 라운드 승자(2:1, 렌즈1·렌즈2)가 됐다. 아래 참조). 26번은 2026-11-28 `auto-dash-r68/a`로 소진되어 아래 아카이브로 이동했다(재배정 사유 완전히 해소 — useState 미러링 패턴으로 교체 후 재게이트 10/10 클린. 아래 참조). 25번은 2026-11-26 `auto-dash-r67/a`로 소진되어 아래 아카이브로 이동했다(재배정 사유 완전히 해소 — 재게이트 10/10 클린. 아래 참조). 24번은 2026-11-21 `auto-dash-r64/a`로 소진되어 아래 아카이브로 이동했다(재배정 사유는 완전히 해소됐으나 그 수정이 다른 완성도 원칙을 희생시켜 판정 3위/차하위로 승격 실패 — 상세는 [[questions-queue]] Q77). 23번은 2026-11-18 `auto-dash-r63/a`로 소진되어 아래 아카이브로 이동했다(재배정 사유는 완전히 해소됐으나 판정 2:1 no-winner로 승격 실패). 22번[목록상 "21. auto-dash-r56/b"]은 2026-11-11 `auto-dash-r57/a`로 소진되어 아래 아카이브로 이동했다. 20번은 2026-11-07 `auto-dash-r56/a`로 소진되어 아래 아카이브로 이동했다. 21번은 2026-11-05 `auto-landing-r48/a`로 소진되어 아래 아카이브로 이동했다. 19번은 2026-11-01 `auto-dash-r54/a`로 소진되어 아래 아카이브로 이동했다. 18번은 2026-10-30 `auto-landing-r44/a`로 소진되어 아래 아카이브로 이동했다. 17번은 2026-10-28 `auto-dash-r51/a`로 소진되어 아래 아카이브로 이동했다. 16번은 2026-10-25 `auto-landing-r41/a`로 소진되어 아래 아카이브로 이동했다. 15번은 2026-10-17 `auto-dash-r42/a`로 소진되어 아래 아카이브로 이동했다.)

> **같은 라운드에서 candidate c("Ledgerflow", 구독 빌링/매출 콘솔, hero+인라인스탯)도 동시에 탈락했으나 큐에 등재하지 않았다** — 사유가 1-fix로 완전히 해소되지 않은 **미확정 수화(hydration) 불일치**(13건 동일 에러, 원인 미특정)라 "가장 단일하게 진단되는" 기준(위 `auto-dash-r55` 선례와 동일 처리)에 못 미친다. 1-fix에서 `react-hooks/immutability` 위반(러닝토탈 누적 변수의 렌더 중 재할당)은 확실히 해소됐으나 그것이 수화 불일치의 원인인지는 확인되지 않았다 — 재게이트에서 13건 그대로 재현. 소스·컨셉은 `app/src/app/dash-evolve/r67/c/`·`candidates/c.md`에 보존되어 있어 이후 Bash/게이트 접근이 있는 라운드가 실제 바이섹션으로 재진단할 수 있다.

> **`auto-dash-r55` 에서도 3개가 동시에 들어왔다** — a("Portlane", 히어로+간트 도크타임라인, 유동화 수정의 부작용으로 모바일 전용 신규 `target-size`(시간별 버킷 13×33px) 재실패)·b("Latch", 마스터-디테일+박스플롯, 10th/median/SLA-타깃 핸들 간 간격 부족 + 다른 행에서 신규 6px `sweep` 오버플로 동시 재실패)도 동일하게 탈락 사유가 규칙 위반이라 등재 자격이 있으나, 큐는 **한 라운드에 1개만** 배정하므로 가장 단일하게 진단되는 c만 등재했다(a는 결함이 2종 겹쳐 있고 원인도 사이드이펙트라 단일 지시로 압축하기 어려움, b는 간격 부족 + 신규 오버플로 2건이 동시에 걸려 더 복잡함). a·b 소스·컨셉 모두 각자 폴더/`candidates/*.md`에 보존되어 있어 다음에 등재할 수 있다.

> **`auto-dash-r50` 에서 사실은 3개가 동시에 들어왔다** — a("Riskline", 고정레일 큐+버블산점도, `sweep` `table-overflow` 1264~1366px 재실패 + 신규 `table#1` 위반까지 추가됨)·c("Flagline", 레일없는 벤토+슬로프차트, `sweep` `page-overflow` 390px 270px 재실패)도 동일하게 탈락 사유가 규칙 위반이라 등재 자격이 있으나, 큐는 **한 라운드에 1개만** 배정하므로 가장 진단이 명확한 b만 등재했다(a는 재실패 폭이 악화돼 원인 미특정, c는 폭이 훨씬 커 재배정 성공 가능성이 낮다고 판단). a·c 소스·컨셉 모두 각자 폴더/`candidates/*.md`에 보존되어 있어 다음에 등재할 수 있다.

> **한 라운드에 2개가 동시에 들어왔다** (11번은 2026-10-15 `auto-dash-r40/a`로 소진 — 아래 아카이브 #14 참조) — 다음 라운드는 이 중 **하나만** 배정한다(큐 규약). 어느 쪽을 먼저 돌릴지는 다음 라운드의 판단에 맡긴다. 나머지 탈락분은 넣지 않았다 — `dash r22/b`·`r22/c`·`r23/c`·`r25/b`·`landing r17/c`·`dash r28/c`(Trestle, 고정레일+간트 — 상시마운트 툴팁 div 가 화면 우측 바 근처에서 뷰포트를 넘는 page-overflow 로 1-fix 재실패)는 사유가 규칙 위반이라 등재 자격은 있으나, 큐는 **한 라운드에 1개만** 배정하므로 전부 넣으면 7라운드+치 백로그가 된다. `dash r28/b`(Ridgeline)는 2026-09-26 `auto-dash-r30/a`로 재배정 완료, 아래 5번 항목으로 소진됐다. 이전에 먼저 돌리기로 한 다른 항목들도 소진되어 아래 아카이브에 있다 — 다음 배정은 남은 백로그 중에서 판단한다. (전부 `candidates/<v>.md` 에 컨셉이 남아 있어 언제든 등재할 수 있다.)

## 아카이브

### 34. `auto-dash-r84/b` — "Benchlight" photography/grading/QA 인력 배치 월간 캘린더 콘솔, dark/rose/`--font-display-grotesk` (target: dash)

- **탈락 사유(원 등재)**: 1차 하드게이트 복합 실패 후 1-fix로 일부 해소됐으나, 재게이트에서 같은 감사(`label-content-name-mismatch`)가 전혀 다른, 더 광범위한 지점(31개 날짜 셀 + 검색 버튼)에서 재실패. 상세는 위 원 등재 사유(이동 전 텍스트) 또는 `auto-dash-r84/SCORES.md` 참조.
- **배정문에 명시한 지시**: ① `DayCell` aria-label에 "·" 리터럴 포함 ② 검색 버튼 aria-label에 "⌘K" 리터럴 포함 ③ 데스크톱 프리셋으로 직접 재검증.
- **소진 결과 (2026-12-28, `auto-dash-r85/a`, 동일명 "Benchlight")**: designer가 지시대로 "·"/"⌘K" 리터럴을 추가했으나 **재게이트에서 세 번째로 같은 감사가 재실패**(동일 24개 요소 — 31개 중 pad 셀 제외 실질 셀 + 검색 버튼). 오케스트레이터가 직접 데스크톱 Lighthouse로 3회 반복 진단: (1차) 리터럴 문자 추가는 "한 글자가 빠졌다"는 가설 자체가 틀렸음을 재확인(가시 텍스트와 아예 다른 문장 구조인 `aria-label`은 어떤 리터럴을 추가해도 부분합치 못함) → (2차) `aria-hidden`으로 가시 콘텐츠를 숨기면 비교 대상에서 빠질 것이라는 가설도 틀림(`label-content-name-mismatch`는 Voice Control 사용자 관점이라 `aria-hidden`을 면제하지 않음) → (3차, 최종) `aria-label` 덮어쓰기를 버리고 **실제 가시 DOM 노드를 `aria-labelledby`로 참조**하도록 재설계(날짜 숫자+`StatusChip`+`sr-only` 보강 텍스트) → 그런데도 재실패, 원인은 **인접 JSX 요소 사이에 실제 공백 문자가 없어서**(`aria-labelledby` 결합 알고리즘은 공백을 넣지만 렌더링된 가시 텍스트엔 없음) — 명시적 `{" "}` 텍스트 노드를 두 지점에 추가해 **최종 해소**(데스크톱·모바일 양 프리셋 a11y 100, 0 위반, 재게이트 확인).
- **라운드 결과**: 재배정 사유는 완전히 해소됐으나(§3-1 범위의 1-fix, 코드 수정 없이 랭킹에 영향 안 줌), 판정은 **2-1 다수결**(렌즈1·렌즈3 → c, 렌즈2 → b)로 **c("Signalhouse")가 최종 승자**가 됐다. a(이 재배정 후보)는 3개 렌즈 전부에서 최하위 — 폰트웨이트 4종(렌즈1)·매크로쉘 수렴(렌즈1·렌즈3, `r62/a`·`r63/a` "Stagebook"과 구조적 근접)·캘린더 그리드 내부 `StatusChip` 텍스트 겹침(렌즈2, 결정적 사유) 복합. **규칙 위반이 아니라 판정 경쟁에서 진 것**이라 다시 큐에 넣지 않는다. 이번에 새로 드러난 겹침 결함은 하드게이트가 아니라 judge 가 발견한 것이라(게이트는 클린 통과) 신규 재배정 사유로 등재하지 않고 `dash-deltas-provisional.jsonl`(L1)·`questions-queue` Q90에 기록했다.
- 등재: 2026-12-27 · 출처 `vault/20-generations/2026-12-27-auto-dash-r84/SCORES.md`(candidate b 절)·`candidates/b.md`·소스 `app/src/app/dash-evolve/r84/b/` · 소진: 2026-12-28 · 출처 `vault/20-generations/2026-12-28-auto-dash-r85/DECISION.md`·`SCORES.md`·소스 `app/src/app/dash-evolve/r85/a/`

### 33. `auto-dash-r82/a` — "Routehive" map-centric field-ops console, light/indigo/grotesk (target: dash)

- **탈락 사유(원 등재)**: `target-size` 하드페일. 1차 시도에서 hex-grid 지도 위 vehicle marker 버튼 여러 개가 "partially obscured". 1-fix가 각 마커 버튼을 `size-6 -m-1`로 키우고 장식 라벨 칩을 `aria-hidden`+`pointer-events-none` 처리해 대부분 해소했으나, **재게이트에서 vehicle marker RH-103("Elena Cho")이 여전히 재실패** — `geo.ts`의 좌표 배치 알고리즘 자체의 위치 밀집 문제.
- **배정문에 명시한 지시**: 버튼 크기가 아니라 `geo.ts`의 좌표 배치 알고리즘에 최소 분리 거리를 넣을 것.
- **소진 결과 (2026-12-25, `auto-dash-r83/a`, 동일명 "Routehive")**: designer가 유클리드 거리(center-to-center) 기반 `MARKER_MIN_SEPARATION=30`으로 `enforceMinSeparation` 함수를 작성해 1차 재게이트를 시도했으나 **여전히 같은 감사(`target-size`)로 재실패**했다 — axe의 `target-size`가 재는 것은 유클리드 거리가 아니라 **축별(AABB) 겹침**이라, 두 24×24 박스는 유클리드 거리 31.5px여도 dx·dy가 둘 다 24px 미만이면 겹친다는 것을 designer도, 1차 1-fix 시도도 놓쳤다. **오케스트레이터가 직접 Playwright로 390/412/1280px 실제 렌더 좌표를 측정해 원인을 재확정**(Lighthouse "mobile" 프리셋이 390이 아니라 **412px**라는 점도 함께 확인)하고, `MARKER_MIN_SEPARATION`을 30→44 유닛(45도 최악각에서도 각 축 24px+ 확보하도록 `24/scale×√2` 역산)으로 직접 수정 — 재측정으로 전 쌍 축별 겹침 0 확인, 재게이트 전 항목 통과(+ 미사용 변수 lint 위반도 함께 제거).
- **중대 발견 (판정 단계)**: 하드게이트는 전원 생존했고 판정까지 정상 진입했으나, **렌즈3(차별성)이 카탈로그 전체 교차검증에서 이 형태가 10주 전 `auto-dash-r33/b`("Routeline" — hex-grid 지도+rail+디테일패널, 동일 배송 도메인)와 매크로-골격 수준 근접중복임을 확인**했다. 재배정 배정문은 접근성 결함 하나만 좁게 지시했고 전체 카탈로그 매크로-골격 재점검은 지시하지 않았다 — [[questions-queue]] Q87(오케스트레이터 GENERATE 배정 단계가 최근 라운드만 보고 전체 아카이브를 안 보는 패턴)의 4번째 재현으로 기록.
- **라운드 결과**: 판정 2:1 다수결(렌즈2·렌즈3→c, 렌즈1→b)로 c("Quantile")가 최종 승자. a(이 재배정 후보)는 재배정 사유(target-size)는 완전히 해소했으나 **브리프 렌즈(렌즈1)가 선택 파급 안티패턴(`selectedVehicleId` 3형제 동일 threading)으로 최하위, 차별성 렌즈도 구조적 근접중복으로 최하위**로 매겨 3렌즈 전원 꼴찌 — 순수 판정 경쟁 패배(규칙 위반은 해소됐으나 그 위에 새로 드러난 중복·안티패턴이 있다). 이 형태를 세 번째로 재배정할지는 향후 판단에 맡기되, 시도한다면 `r33/b`와의 매크로-골격 중복 해소(지도 구성을 구조적으로 다르게)와 선택 파급 분리(`r83/b`·`r83/c`가 검증한 "원시id→하이라이트만, 해석객체→단일 패널만" 3-tier 패턴)를 함께 지시해야 한다.
- 등재: 2026-12-24 · 출처 `vault/20-generations/2026-12-24-auto-dash-r82/SCORES.md`·`candidates/a.md`·소스 `app/src/app/dash-evolve/r82/a/` · 소진: 2026-12-25 · 출처 `vault/20-generations/2026-12-25-auto-dash-r83/DECISION.md`·`SCORES.md`·소스 `app/src/app/dash-evolve/r83/a/`

### 32. `auto-dash-r80/a` — "Arbiter" ML match-scoring model monitoring console, 3-pane market (watchlist rail + calibration chart + decision feed), dark/rose/`--font-display-mono` (target: dash)

- **탈락 사유(원 등재)**: 1차 하드게이트 `sweep` `table-overflow` 12건(1264~1920px, `decision-panel.tsx`의 결정 테이블 `table#0`, 25px→13px로 폭에 따라 감소). 오케스트레이터의 1-fix가 colgroup 퍼센트를 재배분(18/42/20/20 → 14/38/16/32, Outcome 열에 폭을 더 줌)했으나 **재게이트에서 다른 결함으로 재실패**(`cell-overlap`, "Score"↔"Outcome", 4px) — 폭을 늘렸지만 여전히 부족했다.
- **진짜 원인(오케스트레이터가 `OutcomeBadge`/`BadgeShell` 소스를 직접 읽어 확정)**: `ui/badge.tsx`의 `BadgeShell`이 아이콘(size-3)+`gap-1`+`px-2`+11px 텍스트("Disputed" 등 최대 8자)를 `inline-flex`로 렌더하는데, 이 배지의 실제 최소 폭(~74~82px)이 Outcome 열에 배정 가능한 어떤 퍼센트에도 좀처럼 안 들어간다 — 열 폭을 올리면 다른 열(Score)이 좁아져 그쪽이 다시 겹친다. **colgroup 퍼센트 재배분만으로는 못 푼다.**
- **배정문에 명시한 지시**: 열 폭을 더 손대지 말고 `OutcomeBadge` 자신을 좁은 폭에서 변형한다 — 예: 아이콘만 남기고 텍스트를 `sr-only`로 숨기거나(색+아이콘 이중 신호는 유지되므로 "색만으로 의미 전달 금지" 위반 아님), 배지 폰트/패딩을 `px-1.5`+10px로 축소하거나, Outcome 열 자체를 아이콘 전용 폭(예: 1.5rem)으로 재설계한다. 코드 자체는 처음부터 다시 작성해도 되고(파일 재사용 금지는 아니다), 다만 **Score·Time·Listing 세 열의 퍼센트를 더 손대는 방향은 이미 한 번 시도해서 실패했음을 알고 접근한다.**
- **소진 결과 (2026-12-22, `auto-dash-r81/a`, 개명 "Calibrate")**: 지시대로 `OutcomeBadge`를 `VerdictMark`로 재설계 — 아이콘전용(~24px) + 가시 상태어("Upheld"/"Reversed"/"Contested")는 `sr-only` 텍스트로(색+아이콘 이중 신호 유지, 접근성 트리에는 여전히 단어 존재). Verdict 열 최소폭이 "가장 긴 상태어" 기준에서 "아이콘 1개" 기준으로 낮아져, Score 열이 r80의 12%→22%로 확장될 여유가 생겼다. `<table>` 자체에 `min-w-[256px]` 안전장치 추가(`<td>`가 아니라). **1264~1920px 전 구간 재게이트 — `scripts/dash-sweep.mjs` 직접 실행으로 orchestrator가 0 failures 확인**(원 실패 구간 12건 전부 해소). 브랜드명은 "Arbiter"→"Calibrate"로 교체(동일 후보로 오인 방지, 재배정 규약 그대로) — 같은 도메인/3-페인 형태/대부분의 파일 구조·상수명은 재배정 규약상 의도적으로 유지됨(judge 렌즈3이 최초 "심각한 수렴"으로 오판했다가, 재배정 맥락을 뒤늦게 전달받고 "제재된 재사용"으로 정정 — 오케스트레이터가 누락한 맥락을 SendMessage로 보강해 같은 에이전트를 이어 돌린 사례, 재디스패치 아님).
- **라운드 결과**: 하드게이트는 전원 생존(a/b/c 모두 1-fix 후 재게이트 클린)했고, 판정은 **2-1 majority**(렌즈1→b, 렌즈2→b, 렌즈3→c)로 **b("Sendrail" Gantt/타임라인 지배형 캠페인 발송 스케줄링 콘솔)가 최종 승자**가 됐다. a(이 재배정 후보)는 사유를 완전히 해소했고(렌즈3 정정 후 2위로 복귀) 어느 렌즈에서도 1위 표를 받지 못했다 — **규칙 위반이 아니라 판정 경쟁에서 진 것**이라 다시 큐에 넣지 않는다.
- 등재: 2026-12-19(`auto-dash-r80`) · 소진: 2026-12-22(`auto-dash-r81`) · 출처(원 등재) `vault/20-generations/2026-12-19-auto-dash-r80/SCORES.md`·`candidates/a.md`·소스 `app/src/app/dash-evolve/r80/a/` · 출처(소진) `vault/20-generations/2026-12-22-auto-dash-r81/DECISION.md`·`SCORES.md`·소스 `app/src/app/dash-evolve/r81/a/`

### 31. `auto-landing-r70/a` — "True Frame" 드래그 비포/애프터 사진 와이프(실시간 신뢰도%·가격·등급 재계산), dark/rose/`--font-display-wide` (target: landing)

- **탈락 사유(원 등재)**: §3 하드게이트 `focus` 1차 실패 12/12(페이지의 거의 모든 인터랙티브 요소가 포커스해도 보이는 변화가 없음). 1-fix에서 공유 `focusRing` 상수(`data.ts`)에 걸려 있던 `transition-[outline-color]`를 제거해 **12건 중 4건**은 해소됐으나, **나머지 8건이 재실패**(`NAV_LINK`·`CTA_PRIMARY`·`CTA_GHOST` 세 상수가 쓰는 요소 전부) — 오케스트레이터가 직접 Tailwind v4를 컴파일해, 이 세 파생 상수가 각자 호버용으로 추가한 `transition-colors`가 `outline-color`를 포함해 같은 결함을 재도입함을 확정했다.
- **배정문에 명시한 지시**: 포커스 링이 걸리는 상수 전체(이 라운드의 `focusRing`뿐 아니라 그걸 이어 붙이는 모든 파생 상수)에서 호버용 색 전환은 `transition-colors` 대신 outline-color를 명시적으로 제외한 속성 목록을 쓴다. 파생 상수가 여럿이면 전부 감사한다 — 하나만 고치고 끝내지 않는다.
- **소진 결과 (2026-12-17, `auto-landing-r71/a`, 동일명 "True Frame")**: 전면 재작성하면서 지시를 처음부터 반영 — `focusRing` 자체뿐 아니라 그것을 이어 붙이는 9개 파생 상수(`TOP_NAV_LINK`/`PRIMARY_BUTTON`/`GHOST_BUTTON`/`FILTER_PILL`/`TOGGLE_TRACK`/`INLINE_LINK`/`TEXT_INPUT`/`DRAG_HANDLE`/`ICON_BUTTON`) 전부를 감사해 `outline-color`를 건드리는 트랜지션이 하나도 없음을 `## Focus-ring audit` 절에 기록하고, 실제 설치된 Tailwind v4를 직접 컴파일해 재확인했다. **재게이트 — `focus` 포함 10/10 클린**(a11y 100). 재배정 사유가 완전히 해소됐다.
- **라운드 결과**: 하드게이트는 전원 생존(a/b/c 모두 재게이트 후 클린)했고, 판정은 **2-1 majority**(렌즈1→b, 렌즈2→a, 렌즈3→b)로 **b("Shortstack" 스와이프 비교 덱)가 최종 승자**가 됐다. a(이 재배정 후보)는 사유를 완전히 해소했고 렌즈1·렌즈2 양쪽에서 2위를 받았지만 1위 표는 받지 못했다 — **규칙 위반이 아니라 판정 경쟁에서 진 것**이라 다시 큐에 넣지 않는다. (같은 라운드의 c는 전혀 다른 사유 — 사전 존재하는 카탈로그 화면(`r51/b`·`r62/a`)과의 **도메인 레벨 중복**이 렌즈3에 의해 확인됨 — 으로 탈락했는데, 이는 게이트-기계적 탈락이 아니라 이 큐의 등재 대상이 아니다. [[questions-queue]] Q87에 교차-타깃 재현으로 기록.)
- 등재: 2026-12-16(`auto-landing-r70`) · 소진: 2026-12-17(`auto-landing-r71`) · 출처(원 등재) `vault/20-generations/2026-12-16-auto-landing-r70/SCORES.md`·`candidates/a.md`·소스 `app/src/app/landing-evolve/r70/a/` · 출처(소진) `vault/20-generations/2026-12-17-auto-landing-r71/DECISION.md`·`SCORES.md`·소스 `app/src/app/landing-evolve/r71/a/`

### 30. `auto-landing-r68/c` — "Fleet Floor" 조건등급 4단 수직 스테퍼 + 2중 레이더차트(현재 등급 vs 전체 함대 베이스라인), dark/emerald/no-display-face (target: landing)

- **탈락 사유(원 등재)**: §3 하드게이트 `sweep` 1차 실패 3건(390px page-overflow 166px · 1264px 42px · 1280px 34px). 1-fix에서 `RadarLegend.tsx`(1fr 안전장치 없는 `grid-cols-[auto_1fr]` + `min-w-0` 누락)와 `Hero.tsx` 패널 그리드(`grid-cols-[128px_1fr]`→`minmax(0,1fr)`)를 고쳐 **1264px·1280px 2건은 해소**됐으나, **390px 1건이 수정 전후 완전히 동일한 수치(166px)로 재실패** — designer의 진단(레전드 내부 줄바꿈)이 실제 390px 오버플로의 원인이 아니었다.
- **배정문에 명시한 지시**: Hero 디바이스 패널 자체(스테퍼|레이더 2열)를 `sm:` 미만에서 `grid-cols-1`(세로 스택)로 바꾸고 `sm:` 이상에서만 2열로 복귀시킨다 — 레전드 내부만 고치지 말고 바깥 패널 그리드 자체를 모바일에서 1열로. 레이더 SVG도 390px에서 실측(고정 `px`면 뷰포트 비례 값으로).
- **소진 결과 (2026-12-15, `auto-landing-r69/c`, "Union Cycles CB-3")**: 지시대로 Hero 패널 그리드를 `grid grid-cols-1 ... sm:grid-cols-2`로 교체 + 레이더 SVG를 `viewBox`+`preserveAspectRatio` 기반으로 재구현(고정 px 제거). **sweep 재검증 — 390/1264/1280/1920px 전수 클린**, 원 실패 폭 전부 해소. 재배정 사유가 완전히 해소됐다.
- **라운드 결과**: 하드게이트는 전원 생존(a/b/c 모두 재게이트 후 클린)했고, 판정은 **3파전 완전 동률**(렌즈1→b, 렌즈2→a, 렌즈3→c)로 갈렸다. tie-break 예외(archetype 렌즈가 brief 렌즈의 1위를 최하위로 명시 판정 — 렌즈3이 b를 3위/최하위에 둠)가 걸려, b를 제외하고 brief 렌즈(렌즈1)의 나머지 선호를 재적용해 **a("Switchback")가 최종 승자**가 됐다. c(이 재배정 후보)는 사유를 완전히 해소하고 렌즈3(차별성)의 1위 표까지 받았지만, 최종 집계에서는 승격되지 않았다 — 이번엔 **새로운, 다른 규칙 위반**(hero-fold: 제품+증명이 히어로 컴포넌트 밖 별도 섹션에 있음, 렌즈1이 적발)이 함께 있었다. 다만 이 새 위반은 하드게이트가 아니라 judge 가 post-gate 로 찾은 것이라 이 큐의 등재 대상이 아니다(큐는 게이트-기계적 탈락만 담는다 — 이 레포의 네이티브 라운드들이 반복 확립한 구분과 동일).
- 등재: 2026-12-13(`auto-landing-r68`) · 소진: 2026-12-15(`auto-landing-r69`) · 출처(원 등재) `vault/20-generations/2026-12-13-auto-landing-r68/SCORES.md`·`candidates/c.md`·소스 `app/src/app/landing-evolve/r68/c/` · 출처(소진) `vault/20-generations/2026-12-15-auto-landing-r69/DECISION.md`·`SCORES.md`·소스 `app/src/app/landing-evolve/r69/c/`

### 29. `auto-dash-r74/c` — "Delta" A/B experiment readout console, split/dual-comparison macro skeleton, light/indigo/no-display-face (target: dash)

- **탈락 사유(원 등재)**: 1차 하드게이트 `a11y` 실패 2건(`button-name` 아이콘 CTA 무이름, `label-content-name-mismatch` 계정메뉴 버튼) — 1-fix에서 `button-name`은 해소됐으나 `label-content-name-mismatch`는 **잘못된 메커니즘으로 "해소"를 시도해 재게이트 동일 실패**: designer가 가시 텍스트 `"MR"`을 `<span aria-hidden="true">MR</span>`으로 감싸 접근성 트리에서 숨기는 방식을 택했으나, axe의 `label-content-name-mismatch`는 **`aria-hidden` 과 무관하게 실제 렌더된(눈에 보이는) 텍스트**를 접근 가능한 이름과 대조한다 — 시각적으로는 여전히 "MR"이 보이므로 숨김 처리는 이 감사를 통과시키지 못한다. 같은 라운드의 자매 후보 2개(`auto-dash-r74/a`·`auto-dash-r74/b`)가 **정확한 반대 방향**(aria-label에 가시 텍스트를 그대로 포함시키는 방식, 예: `"MK account menu"`, `"{initials}, account menu for {name}"`)으로 **독립적으로 같은 1-fix 라운드에서 성공**해 메커니즘이 실증됐다.
- **배정문에 명시한 지시**: 계정메뉴 버튼의 `aria-label`을 `aria-hidden`으로 시각 텍스트를 숨기는 방식이 아니라, **가시 텍스트("MR" 또는 해당 이니셜)를 aria-label 문자열에 그대로 포함**시키는 방식으로 교체한다(예: `aria-label="MR, account menu"`). `aria-hidden`은 제거하거나 유지해도 무방.
- **소진 결과 (2026-12-11, `auto-dash-r75/a`, 동일명 "Delta")**: 지시대로 `aria-label="MR, account menu for Mina Reyes"`로 교체(가시 텍스트 부분 문자열 포함) + `aria-hidden` 제거. **1차 게이트부터 클린 통과**(a11y 100, 1-fix 불요) — 재배정 사유가 완전히 해소됐다. 디자이너가 같은 결함 클래스의 두 번째 인스턴스(실험 로그 테이블의 행-선택 버튼 안에 중첩된 `aria-hidden` 이니셜 배지)도 스스로 찾아 선제 수정했다.
- **라운드 결과**: 하드게이트는 전원 생존(a/b/c 모두 a11y 100)했고, 판정은 **3파전 완전 동률**(렌즈1→c, 렌즈2→b, 렌즈3→a)로 갈렸다. [[curation-criteria]] tie-break 예외(archetype 렌즈가 brief 렌즈의 1위를 최하위로 명시 판정 — 렌즈3이 c를 3위/최하위에 둠)가 걸려, c를 제외하고 brief 렌즈(렌즈1)의 나머지 선호를 재적용해 **b("Harbor")가 최종 승자**가 됐다. a는 재배정 사유를 완전히 해소했고 렌즈1(브리프 준수)의 1위 표까지 받았지만, 최종 집계에서는 승격되지 않았다 — **규칙 위반이 아니라 판정 경쟁에서 진 것**이라 다시 큐에 넣지 않는다(이 큐는 형태가 아니라 규칙 위반으로 탈락한 것만 담는다).
- **형태가 왜 살아 있었나**: split/dual-comparison A/B 리드아웃은 이 레포의 명명된 매크로 버킷(마스터-디테일·3페인 마켓·피드중심·캘린더/보드·히어로+단일시각화) 밖에 있는 형태라고 렌즈3이 확인했다 — 순수 접근성 구현 실수였을 뿐, 폼 자체의 결함이 전혀 아니었다는 판단이 이번에도 확증됐다.
- 등재: 2026-12-10 · 소진: 2026-12-11 · 출처(원 등재) `vault/20-generations/2026-12-10-auto-dash-r74/SCORES.md`(candidate c 절)·`candidates/c.md`·소스 `app/src/app/dash-evolve/r74/c/` · 출처(소진) `vault/20-generations/2026-12-11-auto-dash-r75/DECISION.md`·`SCORES.md`·소스 `app/src/app/dash-evolve/r75/a/`

### 28. `auto-dash-r71/b` — "Pathlight" PLG 전환 퍼널 콘솔, hero+단일 funnel 시각화, dark/amber/grotesk (target: dash)

- **탈락 사유(원 등재)**: 1차 하드게이트 `sweep` 실패 2건(390px: `cell-overlap` 26px "Activated"↔"Paid", `page-overflow` 12px) — 1-fix가 **다른 파일을 고쳐 원인을 해소하지 못함**(수정자가 `funnel.tsx`의 헤더 행 레이아웃을 손봤으나 실제 원인은 `cohort-table.tsx`에 있었음). 재게이트 동일 실패 → §3 재실패 규칙으로 탈락. 정확한 원인(오케스트레이터 직접 특정): `cohort-table.tsx`의 `headerCell()` 호출 목록 중 `verified`·`onboarded`는 `hideMobile=true`로 390px에서 숨지만 `activated`·`paid`는 그 인자가 생략되어 390px에서도 노출, 5개 헤더 버튼이 좁은 폭에 몰려 겹침.
- **배정문에 명시한 지시**: `headerCell("activated"/"paid", "right", true)`로 숨기거나(모바일 3열만 남음), 더 나은 해법으로 **모바일 전용 카드형 대체 뷰**를 추가해 5열 전부를 다른 레이아웃으로 보여주는 것 — 재배정 라운드가 둘 중 하나를 선택.
- **소진 결과 (2026-12-05, `auto-dash-r72/a`, 동일명 "Pathlight")**: **옵션 2(카드형 폴백)**를 선택 — `sm:hidden` 래퍼로 `<table>` 자체를 모바일 렌더 트리에서 제외하고(`hidden sm:block`), 전용 `CohortCardList`가 5개 스테이지 카운트 전부를 `dl > div > (dt,dd)` 그리드 카드로 렌더. 데스크톱 테이블은 `table-fixed` + `<colgroup>` % 폭 + `min-w`를 `<table>` 자체에(개별 셀 아님) 부여. 재배정 사유(쿠호트 테이블 390px `cell-overlap`)는 **1차 시도에서 완전히, 재게이트 10/10 클린으로 해소**됐다. **그리고 이 후보가 라운드 전체의 승자가 됐다**(judge 집계 2:1, 렌즈1·렌즈2가 1위; 렌즈3은 c를 1위로 뒀다) — 27번(`auto-dash-r69/a`)과 같은 "해소+승격 동시" 사례.
- **형태가 왜 살아 있었나**: 5단계 트라페조이드 퍼널(히어로) + 12주 쿠호트 리텐션 테이블(독립 2차 분석 표면, 자체 정렬·필터·핀·모바일 폴백) — 퍼널 전용인 기존 카탈로그 작품 "Chute"(`/dash/d36`)와 명확히 구조적으로 차별화됐다(렌즈1·렌즈3 모두 확인). 순수 구현 실수(모바일 열 숨김 누락) + 1차 수정자의 오진단일 뿐, 폼 자체의 결함 아님 — 이번 라운드가 그 판단을 확증했다.
- 등재: 2026-12-02 · 소진: 2026-12-05 · 출처(원 등재) `vault/20-generations/2026-12-02-auto-dash-r71/SCORES.md`(candidate b 절)·`candidates/b.md`·소스 `app/src/app/dash-evolve/r71/b/` · 출처(소진) `vault/20-generations/2026-12-05-auto-dash-r72/DECISION.md`·`SCORES.md`·소스 `app/src/app/dash-evolve/r72/a/`

### 27. `auto-dash-r68/b` — "Relay" workflow-automation run console, feed-centric (live run feed hero + severity-breakdown panel + workflow table + run-detail inspector), light/blue/`--font-display-wide` (target: dash)

- **탈락 사유(원 등재)**: 1차 하드게이트 `a11y`(`label-content-name-mismatch` 계정메뉴 · `target-size` 테이블 헤더 정렬버튼) + `sweep`(`table-overflow` 1280~1680px 6~19건 · `page-overflow` 390px 8px) + `focus`(커맨드팔레트 6건 미표시) 복합 실패. 1-fix가 a11y·sweep table-overflow·focus는 전부 정확히 해소했으나(AppShell.tsx·CommandPalette.tsx·WorkflowTable.tsx 수정), **`page-overflow` 390px 8px는 잘못 진단**됐다 — 수정자는 WorkflowTable의 좁은 열 bleed가 원인이라 보고 거기만 고쳤지만, 재게이트에서도 동일하게 8px 재실패. 오케스트레이터가 Playwright로 직접 재측정해 **진짜 원인은 헤더(`AppShell.tsx:187-197`)의 검색 버튼**임을 확인했다 — `flex-1`만 걸려 있고 `min-w-0`이 없어, 내용 기반 최소폭이 가용폭보다 넓어 충분히 줄어들지 못하고 우측 아이콘 클러스터(Bell+Account, 96px)를 뷰포트 밖 398px까지 밀어낸다(실측: `.ml-auto` 클러스터 `right:398, width:96`).
- **재배정 시 명시한 지시**: 헤더의 검색 버튼(`<button onClick={onOpenPalette}>` 블록, 390px 기준 햄버거와 우측 아이콘 클러스터 사이의 `flex-1` 아이템)에 **`min-w-0`을 추가**한다(`className`에 `flex-1` 바로 옆). 그 버튼 내부의 `<span className="truncate">`가 실제로 줄어들려면 조상 flex 아이템도 `min-w-0`이어야 한다 — `flex-1`만으로는 content-based intrinsic 최소폭이 유지되어 축소되지 않는다.
- **소진 결과 (2026-11-29, `auto-dash-r69/a` "Patchbay")**: 지시를 그대로 따라 `AppShell.tsx` 헤더 검색 버튼에 `min-w-0`을 추가했고(`flex-1 min-w-0`), designer가 그 외 헤더의 다른 `flex-1` 요소를 전부 선제 점검해 추가 위반 없음을 확인했다. 1차 게이트는 이 재배정 지시와 무관한 다른 세 가지 결함(정적 검사기의 line-comment 미스트립으로 인한 `img-needs-alt` 오탐, 미사용 `FOCUS_RING` import, `WorkflowTable`의 "Last run"/"Success" 컬럼 폭 부족으로 인한 1536·1664px `sweep` `table-overflow`)으로 실패했으나, 재배정 사유(`min-w-0` 누락) 자체는 **1차 시도에서 완전히 해소**됐다 — 재게이트 10/10 클린. **그리고 이 후보가 라운드 전체의 승자가 됐다**(judge 집계 2:1, 렌즈1·렌즈2가 1위; 렌즈3은 c를 1위로 뒀다). 재배정 사유 해소와 라운드 승리가 분리된 선례(24번 — 해소됐으나 3위, 23번 — 해소됐으나 no-winner)와 달리, 이번은 해소와 승격 후보 자격이 함께 왔다.
- **형태가 왜 살아 있었나**: 중앙 라이브 실행 피드(히어로) + 좌측 독립 2위젯(자기 기간토글을 가진 Severity Breakdown, 자기 필터를 가진 Workflow 테이블) + 우측 독립 2상태(ephemeral QuickPeek / 영속 pin 기반 RunDetailInspector) — feed-centric 매크로버킷과 선택-파급 다축 분리는 전부 무위반이었다. 순수 구현 실수(헤더 한 줄) + 1차 수정자의 오진단일 뿐, 폼 자체의 결함 아님 — 이번 라운드가 그 판단을 확증했다.
- 등재: 2026-11-28 · 소진: 2026-11-29 · 출처(원 등재) `vault/20-generations/2026-11-28-auto-dash-r68/SCORES.md`(candidate b 절)·`candidates/b.md`·소스 `app/src/app/dash-evolve/r68/b/` · 출처(소진) `vault/20-generations/2026-11-29-auto-dash-r69/DECISION.md`·`SCORES.md`·소스 `app/src/app/dash-evolve/r69/a/`

### 26. `auto-dash-r67/b` — "Tendril" vendor dependency/concentration-risk network console, 3-ring radial node-link graph + adjacency-table fallback, dark/violet/`--font-display-mono` (target: dash)

- **탈락 사유(원 등재)**: 1차 하드게이트 `types` TS2304(`useEffect` 참조 but 미import) + `lint` `react-hooks/refs` ×2(`GraphView.tsx:67-73`, `ref.current`를 렌더 중 읽고/쓰는 방식으로 `rovingId`를 `pinnedId`에 동기화). 1-fix로 깨진 `useEffect` 참조를 제거하고 **같은 동기화를 `useRef` 기반 렌더-중-비교 패턴으로 재구현**했으나, 그 패턴 자체가 정확히 `react-hooks/refs`가 금지하는 것이었다("Cannot access/update ref value during render") — 재게이트에서 동일 룰로 2차 탈락. a11y 100/perf 88/sweep/static/console은 1·2차 모두 클린 — 순수 구현 실수, 폼 자체의 결함 아님.
- **재배정 시 명시한 지시**: `useRef`가 아니라 **`useState`로 이전 prop 값을 미러링**하고 렌더 중 비교(`app/src/app/dash/d37/CommandPalette.tsx:39-43` 패턴).
- **형태가 왜 살아 있었나**: 3-링 방사형 노드-링크 그래프 + 완전 동등한 adjacency-table 폴백, 38노드, risk 4중 인코딩, 두 독립 스코프 선택은 전부 무위반 — 순수 구현 실수.
- **처리**: 소진 — 2026-11-28 `auto-dash-r68/a`("Tendril", 동일 형태)로 재배정, 처방(useState 미러링)을 그대로 따라 재게이트 10/10 클린. 재배정 처방이 1회 만에 정확히 성공한 사례.
- 등재: 2026-11-26 · 출처 `vault/20-generations/2026-11-26-auto-dash-r67/SCORES.md`(candidate b 절)·`candidates/b.md`·소스 `app/src/app/dash-evolve/r67/b/`

### 25. `auto-dash-r66/b` — "Siteframe" clinical-trial site-visit scheduling console, calendar/board-centric (heatmap calendar + visit board), light/lime/`--font-display-grotesk` (target: dash)

- **탈락 사유(원 등재)**: 1차 하드게이트 복합 실패 — `sweep` `cell-overlap` ×43(1264~1440px + 390px, VisitBoard 테이블 "Time" 열 텍스트가 "Patient" 열로 흘러넘침) + `a11y` 95 `button-name`("New visit" 버튼 라벨이 `hidden sm:inline`이라 그 아래 폭에서 `aria-hidden` 아이콘만 남아 접근 이름이 빔). 1-fix로 (1) `formatRange`에 AM/PM 중복 생략 (2) Time 열 폭 12%→19%로 확대 + 전 셀에 `pr-3` 패딩 추가 (3) 버튼 라벨 `hidden sm:inline`→`sr-only sm:not-sr-only`. 재게이트: a11y 100 클린, `cell-overlap`은 43건→**1건**(AM→PM 크로싱 행)으로 급감했으나 잔여 1건으로 2차 탈락 — 판정 패널 미진입.
- **재배정 결과 (2026-11-26, `auto-dash-r67/a`, 동일명 "Siteframe")**: 배정문의 지시 중 ①(24시간 표기로 전환, AM/PM 비대칭 자체를 제거)을 채택 — `formatClock`/`formatRange`를 12시간+메리디엠 생략 방식에서 고정폭 24시간("HH:MM–HH:MM", 모든 행 정확히 11자)으로 교체해 "두 끝점이 다른 meridiem을 공유하는 행만 넓다"는 실패축 자체를 없앴다. 1차 재게이트에서 **새 변종**(Time 열 폭을 19%→14%로 과도하게 줄여 테이블 `min-w-[600px]`에서 전 행 ×8 `cell-overlap` 재발)이 났으나 이는 이번 라운드 **자체의** 1-fix(660px+18%로 재조정, 레포 기존 패턴과 산술로 검증)로 해소 — **최종 재게이트 10/10 클린, 0 violations.** 판정: 생존 후보 1개뿐이라 단독 심사(§4) 진행. 상세: `vault/20-generations/2026-11-26-auto-dash-r67/SCORES.md`(candidate a 절).
- **처리**: 소진 — 원 재배정 사유(AM/PM 크로싱 `cell-overlap`)는 완전히, 재현 가능하게 해소됐다. 큐에서 제거.
- 등재: 2026-11-25 · 출처 `vault/20-generations/2026-11-25-auto-dash-r66/SCORES.md`(candidate b 절)·`DECISION.md`·`candidates/b.md` · 소진: 2026-11-26 · 출처 `vault/20-generations/2026-11-26-auto-dash-r67/SCORES.md`

### 24. `auto-dash-r63/c` — "Weir" API 게이트웨이 레이트리밋/쿼터 콘솔, 2페인 마스터-디테일 + hour×endpoint 히트맵, light/emerald-700 (target: dash)

- **탈락 사유(원 등재)**: 1차 하드게이트에서 a11y 점수는 100이었으나 승격 감사 `label-content-name-mismatch` 하드페일로 탈락. 오케스트레이터의 1-fix가 **오진단**(`KeyRail.tsx`의 플러서블한 커스텀 `aria-label`을 제거했으나 실제 실패 노드가 아니었음)이라 재게이트에서 같은 감사가 재실패(+ 그 편집이 만든 신규 `lint` 경고까지 추가) — 재실패로 탈락, 판정 패널 미진입.
- **진짜 원인(Lighthouse `--preset=desktop` 감사 상세를 직접 추출해 확증)**: `Heatmap.tsx`의 피크 셀 버튼이 `aria-hidden="true"`로 감싼 `<span>{value}</span>`(원시 미포맷 숫자, 예 "1897")을 시각적으로 렌더하는데, 버튼의 `aria-label`은 `formatNumber(value)`(콤마 포맷, 예 "1,897")+" requests" 접미사를 쓴다 — 시각 텍스트가 접근 가능 이름의 리터럴 부분문자열이 아니라 불일치. `aria-hidden`은 이 감사에서 "시각적으로 보이는 텍스트" 판정을 면제하지 않는다(`page-brief-core` §2의 `color-contrast`+`aria-hidden` 노트와 같은 패턴, 다른 감사·다른 컴포넌트).
- **재배정 결과 (2026-11-21, `auto-dash-r64/a`, 동일명 "Weir")**: 배정문의 지시를 정확히 반영 — 피크 셀의 시각적 숫자를 완전히 없애고(히트맵을 CSS grid→생성형 SVG로 재작성하면서) 값은 호버/포커스 전용 공유 `aria-live` 크로스헤어 캡션 하나로만 노출. 1차 하드게이트는 이 축이 아니라 별개의(이번 라운드 신규) `lint` 미사용 변수 경고로 실패했으나 1-fix로 해소 — 재게이트 **10/10 클린**. **원 재배정 사유였던 `label-content-name-mismatch`는 이번 라운드에서 한 번도 재현되지 않았다.** 판정까지 정상 진입했으나 **3렌즈 중 2렌즈(렌즈1 3위, 렌즈2 3위)가 바로 그 수정 방식 자체를 패배 요인으로 지목** — 피크 셀에 숫자를 전혀 안 그리게 된 것이 이 카탈로그의 "지배 시각화 값은 상시 텍스트로(hover-only 금지)" 원칙과 정면으로 충돌했다(렌즈2: "이 레포 규칙이 결정적이라고 못박은 바로 그 실패 유형"). 렌즈3만 2위(선택 파급 2축 독립 — 코드 추적으로 확인된 최고 티어)로 평가 — 종합 b(Jobline)에 2:1로 패배.
- **처리**: 소진 — 재배정 사유(`label-content-name-mismatch`)는 완전히, 재현 가능하게 해소됐으나, 그 해소 방식이 다른 완성도 원칙을 희생시켜 판정 3위/차하위로 승격 실패했다. 이는 재배정 지시 자체가 "가장 안전한 해법"으로 제시한 두 대안 중 더 위험한 쪽(숫자 전면 삭제)을 designer가 고른 결과다 — 배정문이 제시한 대안 2(aria-label을 시각 텍스트와 동일 포맷터로 생성)를 썼다면 상시노출 원칙을 안 건드렸을 가능성이 있다. 세 번째 재배정을 시도한다면 "피크 셀 숫자를 지우지 말고, 시각 텍스트와 aria-label을 정확히 같은 포맷터로 생성하라"로 좁혀 지시해야 한다. 상세 분석은 [[questions-queue]] Q77.
- 등재: 2026-11-18 · 출처 `vault/20-generations/2026-11-18-auto-dash-r63/SCORES.md`, `DECISION.md`, `candidates/c.md` · 소진: 2026-11-21 · 출처 `vault/20-generations/2026-11-21-auto-dash-r64/SCORES.md`, `DECISION.md`
- (참고: 같은 라운드의 `auto-dash-r63/b` "Vernier"도 동일한 `aria-hidden`/`label-content-name-mismatch` 패턴 + 별개의 미해소 `table-overflow` 잔여로 탈락했으나, 결함이 2종 겹쳐 있어 큐의 "한 라운드 1개" 규약상 더 단일하게 진단되는 c만 등재했었다. b의 소스·컨셉은 `app/src/app/dash-evolve/r63/b/`·`candidates/b.md`에 보존되어 있어 다음에 등재할 수 있다.)

### 23. `auto-dash-r62/a` — "Stagebook" 캘린더/보드 중심(월/주/아젠다 3뷰) 이벤트 베뉴 부킹 콘솔, light/orange/`--font-display-wide` (target: dash)

- **탈락 사유(원 등재)**: 1차 하드게이트 `console` — 서버(Node ICU)와 클라이언트(브라우저 ICU)가 `Intl.NumberFormat({notation:"compact", maximumFractionDigits:1})`의 trailing-zero 표시에 합의하지 못해 하이드레이션 불일치 13건. 1-fix에서 "480이 1000 미만이라 compact 분기가 불필요하다"로 오진단해 `n < 1000 ? 일반포맷 : compact포맷` 래퍼로 수정했으나, 같은 결함군이 1000 이상 값에서 재현 — 재실패로 탈락, 판정 패널 미진입. 진짜 원인(같은 라운드 `auto-dash-r62/c`의 1-fix에서 확증): `trailingZeroDisplay` 기본값이 구현/ICU 버전에 맡겨져 있어 Node와 브라우저가 다르게 판단 — 모든 compact-notation 포매터에 `trailingZeroDisplay: "stripIfInteger"`를 명시하면 해소.
- **재배정 결과 (2026-11-18, `auto-dash-r63/a`, 동일명 "Stagebook")**: 배정문의 지시를 정확히 반영 — `data.ts`의 `usdCompactFmt` 단 하나의 포매터 인스턴스에 `trailingZeroDisplay: "stripIfInteger"`를 추가하고 기존의 `n < 1000` 분기 우회를 완전히 제거(그레핑으로 확인, 잔존 분기 0). 추가로 브리프의 Q76 지시("시각적으로 상호작용 가능해 보이는 모든 컨트롤은 실제로 배선하거나 비-인터랙티브로 스타일링")에 따라 자체 감사로 미배선 상태였던 워크스페이스 스위처·계정 메뉴·알림 벨·"New booking" 버튼 4개를 전부 실제로 배선했다. 1차 하드게이트 **클린**(static/lint/types/sweep/focus/console/a11y100/perf91) — **원 재배정 사유였던 hydration-mismatch `console` 결함은 이번 라운드에서 한 번도 재현되지 않았다.** 판정까지 정상 진입 — 솔로 심사(생존 1후보, 비교 대상 없음) 3렌즈 중 렌즈1=WINNER, 렌즈2=NO-WINNER(1280px 캘린더 셀·DayDetail 배지 말줄임 2건 + `RevenueTrend`의 독립 데모 데이터가 같은 날짜 라벨의 실제 `BOOKINGS` 합계와 8~29% 불일치), 렌즈3=NO-WINNER(선택 파급 축이 단일축 하이라이트뿐이라 같은 캘린더+레일 골격을 쓰는 기존 `auto-dash-r28/a` "Openhour"(5개 독립 축)보다 구조적으로 약함) — **2:1 no-winner로 승격 실패.**
- **처리**: 소진 — 원 재배정 사유(hydration-mismatch `console` 결함)는 완전히, 재현 가능하게 해소됐으나 판정 2:1 no-winner로 승격 실패. 이번 패배 사유(1280px 말줄임 2건, RevenueTrend 데이터 불일치, Openhour보다 약한 선택-파급 티어)는 재배정 지시와 무관한 신규 발견이라 세 번째 재배정 여부는 그 결함들을 고친다는 조건이면 유효할 수 있으나, 다른 미등재 백로그(이번 라운드의 "Vernier")와 경합하므로 판단은 보류한다.
- 등재: 2026-11-15 · 출처 `vault/20-generations/2026-11-15-auto-dash-r62/SCORES.md`·`DECISION.md`·`candidates/a.md` · 소진: 2026-11-18 · 출처 `vault/20-generations/2026-11-18-auto-dash-r63/SCORES.md`·`DECISION.md`

### 21(중복 번호 — 목록상 표기 그대로). `auto-dash-r56/b` — "Ridgehaul" 박스플롯(팀별 티켓 해결시간 분포)+피드중심 티켓스트림, dark/green/`display-grotesk` (target: dash)

- **탈락 사유(원 등재)**: 1차 하드게이트 `lint` `react-hooks/set-state-in-effect` ×2(`CommandPalette.tsx` — palette가 열릴 때 query/highlight를 리셋하는 effect, 그리고 filtered 결과가 줄어들 때 highlight를 clamp하는 effect) + `a11y` `label-content-name-mismatch`(박스플롯 팀 행의 커스텀 aria-label이 `team.name`+가공 전 median 숫자를 썼는데, 행에 실제로 렌더되는 가시 텍스트는 `team.short`+`formatHours()`가 포맷한 문자열이라 서로 안 겹침). 1-fix로 두 `set-state-in-effect`를 "render 중 이전 `open` 값을 ref와 비교해 분기"하는 패턴으로 바꿨으나 **그 수정 자체가 새 위반**(`react-hooks/refs` ×2 — render 중 `ref.current` 읽기/쓰기 금지)을 만들어 재실패.
- **재배정 결과 (2026-11-11, `auto-dash-r57/a`, 동일명 "Ridgehaul")**: 배정문의 세 지시를 정확히 반영 — ① `CommandPalette.tsx`가 `open` 시 내부 state를 리셋하는 effect 대신 `{open && <PaletteBody key="palette-body" .../>}` 마운트/언마운트 패턴으로 재작성(ref-during-render 전혀 없음) ② highlighted-index clamp를 렌더 시점 `Math.min(...)` 인라인 derive + query `onChange` 핸들러 안에서 두 state 동시 설정으로 전환(effect 기반 리셋/clamp 전무) ③ 박스플롯 팀 행에 커스텀 `aria-label`을 전혀 쓰지 않고 행 전체를 단일 `<button>`으로 래핑해 가시 텍스트(팀명+포맷된 통계) 자체가 접근 가능 이름을 공급하도록 재작성. **1차 하드게이트는 이 축이 아니라 별개의 신규 결함**(`TicketTable.tsx` colgroup 열배분이 Status/Priority 배지 실폭보다 좁아 `table-overflow`, 재배분 중 Team 열 truncate span 미블록화로 신규 `cell-overlap` 발견)으로 실패했으나 오케스트레이터가 직접 Playwright 바이너리서치로 근본원인 특정 후 1-fix로 완전 해소 — 재게이트 10/10 클린. **원 재배정 사유였던 lint `react-hooks/refs`·`label-content-name-mismatch` 둘 다 이번 라운드에서 한 번도 재현되지 않았다.** 판정까지 정상 진입 — 3렌즈 블라인드 패널에서 **3위**(렌즈1: avatar 메뉴 부재+slate 팔레트 오용 등 신규 규칙 위반 2건 지적, 순수 판정과 신규 위반 혼합 패배). 승격 실패.
- **처리**: 소진 — 원 재배정 사유(lint 체인 결함)는 완전히, 재현 가능하게 해소됐으나 판정 3위로 승격 실패. 이번 3위 사유는 재배정 지시와 무관한 신규 발견(avatar 메뉴·slate 팔레트)이라 세 번째 재배정 여부는 그 두 결함을 고친다는 조건이면 유효할 수 있으나, 다른 미등재 백로그와 경합하므로 판단은 보류한다.
- 등재: 2026-11-07 · 출처 `vault/20-generations/2026-11-07-auto-dash-r56/SCORES.md`·`DECISION.md` · 소진: 2026-11-11 · 출처 `vault/20-generations/2026-11-11-auto-dash-r57/SCORES.md`·`DECISION.md`

### 20. `auto-dash-r55/c` — "Arbor" 레일없는 티커+전폭 슬로프차트, 다중시설 ESG 스코어카드, light/lime/Pretendard-only (target: dash)

- **탈락 사유(원 등재)**: 1차 하드게이트 a11y 90 (`button-name`+`color-contrast`+`target-size`). 1-fix로 `button-name`·`color-contrast`는 해소됐으나 `target-size`(끝점 두 버튼의 최근접 간격 조항)가 재실패해 탈락.
- **재배정 결과 (2026-11-07, `auto-dash-r56/a`, 동일명 "Arbor")**: 배정문의 지시(끝점을 개별 버튼으로 만들지 말고 행 전체를 단일 클릭/포커스 영역으로)를 정확히 반영 — `SlopeChart.tsx`의 두 점수 dot은 `aria-hidden` 순수 SVG(인터랙션 없음)이고, 행 전체가 단일 `<button>`으로 래핑됐다(렌즈1이 소스로 직접 확인, 우연한 통과가 아니라 구조적 수정임을 명시). 1차 하드게이트에서는 이 축이 아니라 별개의 신규 결함(미사용 import lint 1건 + `label-content-name-mismatch` — 커스텀 aria-label이 행의 가시 텍스트 전부를 포함 못함)으로 실패했으나 1-fix로 둘 다 해소(커스텀 aria-label 제거, 컬럼 헤더가 이미 맥락 제공) — 재게이트 10/10 클린. **원 재배정 사유였던 `target-size`는 이번 라운드에서 한 번도 재현되지 않았다.** 판정까지 정상 진입해 **승격 성공** — 3렌즈 블라인드 패널에서 2:1 다수결(렌즈1·렌즈2=a, 렌즈3=c) — 렌즈1·2 모두 a의 완성도·규칙준수를 1위로, 렌즈3만 네트워크그래프 후보(c)의 차트타입+매크로레이아웃 동시 신규성을 더 높게 평가했으나 완전동률 아니라 2:1 유지.
- **처리**: 소진 — 재배정 사유(`target-size`)는 완전히, 재현 가능하게 해소됐고 판정까지 정상 진입해 승격까지 성공한 보기 드문 사례(대부분의 재배정은 사유 해소 후 판정 패배로 아카이브되는데, 이번엔 승격까지 갔다). 세 번째 재배정은 불필요.
- 등재: 2026-11-04 · 출처 `vault/20-generations/2026-11-04-auto-dash-r55/SCORES.md`·`DECISION.md` · 소진: 2026-11-07 · 출처 `vault/20-generations/2026-11-07-auto-dash-r56/SCORES.md`·`DECISION.md`

### 21. `auto-landing-r47/c` — "Allocation Flow" Sankey식 비례 흐름도(Pass/Refurb/Fail 밴드), strictness 토글, light/rose/`--font-display-wide` (target: landing)

- **탈락 사유(원 등재)**: 1차 하드게이트 sweep `page-overflow`(390px, 127px). 1-fix로 sweep은 완전히 해소됐으나 그 수정의 부작용으로 신규 a11y `target-size` 위반(밴드 히트박스 높이 9px) 발생 — 2차 탈락.
- **재배정 결과 (2026-11-05, `auto-landing-r48/a`, "Sorting Yield")**: 배정문의 지시(히트박스를 다이어그램의 유동 세로 스케일과 무관한 별도 오버레이 + 고정 `min-h-6`로)를 정확히 반영 — 시각 리본은 그대로 유동적이되, 히트박스만 `absolute` + `min-h-6 min-w-6`로 노드 중심에 앵커, `-translate-y-1/2`로 재중심화. **1차 하드게이트부터 10/10 클린 통과**(1-fix 불요) — 원 재배정 사유(`target-size` 회귀) 재발 없음. 모든 코드/데이터/카피를 처음부터 재작성(파일 재사용 아님), 반응형 헤드라인 전략도 개선(고정폭 vs 유동 `clamp()` 분리).
  3렌즈 블라인드 판정에서 **승격하지 못했다** — 3렌즈 전원 3위(언제나 c에 완패). 렌즈1: 히어로 안에 디바이스 자체의 증명은 있으나 실제 제품 프리뷰 카드(4배지)가 히어로 다음 섹션으로 밀려 스크롤 35%까지 안 보임 — 브리프가 명시한 반패턴에 가장 가깝다. 렌즈2: 390px에서 밴드 라벨이 고정 12px HTML을 뷰박스 퍼센트로 배치해 겹침/잘림 발생(기본 로드 상태에서부터 보임), 경미한 문법 오타("a 89%"→"an 89%"). 렌즈3: 원작 r47/c와 비교해 재사용이 정당함을 확인(실제 a11y 수정 + 데이터/카피 재저작 + 반응형 전략 변경) — 승격 실패와 무관하게 재배정 자체는 성공.
- **처리**: 소진 — 재배정 사유(`target-size` 회귀)는 완전히, 재현 가능하게 해소됐고(1차 클린) 판정까지 정상 진입했으므로 게이트 탈락이 아니라 순수 judge 다수결 패배다(히어로-폴드 완결성 + 390px 라벨 겹침). 세 번째 재배정 여부는 향후 판단에 맡긴다.
- 등재: 2026-11-04 · 출처 `vault/20-generations/2026-11-04-auto-landing-r47/SCORES.md`·`DECISION.md` · 소진: 2026-11-05 · 출처 `vault/20-generations/2026-11-05-auto-landing-r48/SCORES.md`·`DECISION.md`

### 19. `auto-dash-r53/c` — "Firebreak" 히어로+인라인스탯(단일 지배 시각화 없음), SRE 신뢰성 콘솔, light/orange/Pretendard-only (target: dash)

- **탈락 사유(원 등재)**: 1차 하드게이트 복합 실패 — ① lint `react-hooks/set-state-in-effect`(CommandPalette.tsx 2건) ② sweep `cell-overlap`(1280~1680px, IncidentsTable 헤더 "Severity"↔"Owner" + 전 데이터행 "INC-XXXX"↔description, `table-fixed`+`colgroup%` 열배분이 ID/Severity 열에 비해 너무 좁음) ③ sweep `page-overflow`(390px, +44px, 셀렉터 미특정) ④ focus `focus-invisible`(검색 트리거 버튼, 1440px). 1-fix로 ①·②는 완전 해소했으나 ③·④가 수치까지 완전히 동일하게 재발 — 2차 탈락. **판정 패널 미진입.**
- **재배정 결과 (2026-11-01, `auto-dash-r54/a`, 동일명 "Firebreak")**: 배정문의 두 지시(CommandPalette에 `wasOpenRef` 기반 마운트/전환 구분 패턴 적용, 390px에서 모든 flex/grid 아이템에 `min-w-0`+`break-words`/`truncate` 방어적 적용)를 정확히 반영 — 1차 하드게이트는 **다른**(이번 라운드 신규) `sweep` `table-overflow`(1280~1440px, 데스크톱 테이블 래퍼의 `min-w-[640px]` 강제 플로어가 `xl:col-span-3` 파인의 실제 가용폭보다 넓었던 문제)로 실패했으나 1-fix(그 플로어 제거, `table-fixed`+`colgroup%`만으로 유동화)로 완전 해소 — **원 재배정 사유였던 두 버그(포커스 탈취·390px +44px 오버플로)는 재게이트에서 한 번도 재현되지 않았다.** 판정까지 정상 진입했으나 **3렌즈 전원 3위**(3:0) — 렌즈3이(사전 고지 없이, 블라인드로) `diff -rq`로 `r53/c`와 **파일 구성이 완전히 동일**함을 직접 확인하고 "이번 라운드의 신규 구조 기여는 0"이라고 판정(`FirebreakClient.tsx` 전체 diff 결과 화장 수준 변경만 확인); 렌즈1·2는 그 사실을 모른 채로도 각각 다른 후보를 1위로 평가.
- **처리**: 소진 — 재배정 사유였던 두 버그는 완전히, 재현 가능하게 해소됐다(1차 클린 수준으로, 신규 1-fix 1건을 거쳐). 다만 **재배정의 "그대로 배정" 지시를 너무 문자 그대로 따른 결과, 사실상 r53/c 자신의 재제출**이 되어 차별성 렌즈에서 구조적으로 이길 수 없는 처지가 됐다 — 두 버그 수정 성공과 판정 패배가 같은 라운드에서 공존하는 새로운 패턴이다. 세 번째 재배정 여부는 향후 판단에 맡기되, 시도한다면 "두 버그를 고치되 구현을 처음부터 다시 작성하라(파일 재사용 금지)"를 배정문에 명시해야 한다 — 이번 건은 그 지시가 없어 디자이너가 line-by-line 보존 쪽을 선택했다.
- 등재: 2026-10-31 · 출처 `vault/20-generations/2026-10-31-auto-dash-r53/SCORES.md`·`DECISION.md` · 소진: 2026-11-01 · 출처 `vault/20-generations/2026-11-01-auto-dash-r54/SCORES.md`·`DECISION.md`

### 18. `auto-landing-r43/c` — "Verification Timeline" 다크/sky, 4단계 클릭형 스테퍼 → 신뢰도%+배지수+도착일수 동기 갱신 (target: landing)

- **탈락 사유(원 등재)**: 1차 하드게이트 `sweep` `page-overflow` 390px +14px — 스테퍼 행을 감싸는 grid-item 래퍼 `<div>` 자체가 아니라 그 안쪽 `<li>`·`<button>`·라벨에만 `min-w-0`을 줘 1-fix가 재발.
- **재배정 결과 (2026-10-30, `auto-landing-r44/a`, 동일명 "Verification Timeline")**: 배정문의 지시(grid-item 래퍼 자체에 `min-w-0`)를 정확히 반영해 재구현 — 1차 하드게이트에서는 이 축이 아니라 별개의 `lint`(`react-hooks/set-state-in-effect`) 위반으로 실패했으나(동일 라운드의 다른 신규 결함, 원 탈락 사유와 무관), 오케스트레이터가 이 레포 자체의 기존 관용구(`landing-evolve/r34/a/useMounted.ts`의 `useSyncExternalStore`)로 치환해 해소. 재게이트 10/10 클린 — **원 탈락 사유였던 `page-overflow`는 이번 라운드에서 한 번도 재현되지 않았다**(그리드 래퍼 자체에 `min-w-0`을 주는 배정문의 처방이 정확했다는 뜻). 승격까지는 실패 — 3렌즈 블라인드 패널에서 렌즈1·렌즈3이 최하위로 판정(에디토리얼 밀도 장치 대부분 결여, 가치 3분할 섹션 부재, 모바일 스크롤 0에서 제품 카드 자체가 안 보임 — 형태 자체의 완성도 문제, 규칙 위반 아님). 2:1로 c("Sell-Through Simulator")에 패배.
- **처리**: 소진 — 재배정 사유(`page-overflow`)는 재발하지 않았고 하드게이트를 클린 통과해 판정에 정상 진입했으므로 게이트 탈락이 아니라 judge 다수결 패배다. 이 형태를 세 번째로 재배정할지는 향후 판단에 맡기고 지금은 아카이브에 둔다.
- 등재: 2026-10-29 · 출처 `vault/20-generations/2026-10-29-auto-landing-r43/DECISION.md` · 소진: 2026-10-30 · 출처 `vault/20-generations/2026-10-30-auto-landing-r44/DECISION.md`

### 17. `auto-dash-r50/b` — "Inboxline" 다크 히어로+단일 스트림그래프, 이메일 전달성/발신 평판 콘솔 (target: dash)

- **탈락 사유(원 등재)**: 1차 하드게이트 `sweep` `table-overflow` (1264/1280/1350/1366px, selector `div#0`, 30~98px — "Daily placement ledger" 카드의 데스크톱 테이블 래퍼가 그 폭 구간에서만 페이지를 넘긴다). 1-fix 로 `DataTable.tsx` 의 두 조상에 `min-w-0` 을 추가했으나 **네 위반 전부 수정 전과 소수점까지 동일한 수치로 재발**. [[questions-queue]] Q71 참조.
- **재배정 결과 (2026-10-28, `auto-dash-r51/a`, 동일명 "Inboxline")**: 배정문의 지시(실측 가능한 환경에서 바이너리 서치로 진짜 원인 요소를 먼저 특정)를 정확히 반영 — 오케스트레이터가 직접 dev 서버 + Playwright로 1264~1366px 구간을 바이너리 서치해 `dash-sweep.mjs`의 정확한 지표(`el.scrollWidth > el.clientWidth`)로 재측정한 결과, `overflow-x-auto` 래퍼의 `clientWidth`는 처음부터 정상(622px→690px)이었고 **원인은 그 안의 `<table>` 자신의 `min-w-[720px]`**였다 — 조상과 완전히 무관했기 때문에 예전 `min-w-0` 처방이 수치를 1px도 못 움직인 것이다. `table-fixed`+`colgroup %`로 교체(배정문이 의심한 그대로)해 9/9 클린. **승격까지 성공** — 3렌즈 블라인드 패널에서 렌즈2(상용 완성도) 1위(가장 정교한 지배 시각화로 평가), 다만 종합 2:1에서 c(Siftline)에 패배(렌즈1·렌즈3은 c 1위 — 렌즈3은 특히 a가 `r50/b`와 바이트 단위로 동일하다는 점을 `diff`로 직접 확인해 "이번 라운드의 신규 구조 기여는 0"이라고 명시 판정).
- **처리**: 소진 — 재배정 사유(`table-overflow`)는 재발하지 않았고 하드게이트·판정 모두 정상 진입해 2위로 패배했으므로 형태 판정 탈락이 아니다(게이트 탈락이 아니라 judge 다수결 패배). 이 형태를 세 번째로 재배정할지는 향후 판단에 맡기고 지금은 아카이브에 둔다. **일반화 — 재배정 처방이 처음으로 "조상 대신 자기 자신"을 정확히 지목하고 맞았다**: 두 번째 재배정 시도(`min-w` 조상 체인이 아니라 `<table>` 자체를 의심하라는 1차 등재문의 명시 지시)가 실측으로 확인됐다 — 처방이 정확하면 재배정은 1회 만에 성공한다는 것을 보여준 사례.
- 등재: 2026-10-27 · 출처 `vault/20-generations/2026-10-27-auto-dash-r50/DECISION.md` · 소진: 2026-10-28 · 출처 `vault/20-generations/2026-10-28-auto-dash-r51/DECISION.md`

### 16. `auto-landing-r40/c` — "Twelve Cells" 3×4 single-cell-select Grade Matrix (target: landing)

- **탈락 사유(원 등재)**: 1차 하드게이트 a11y 96 (`color-contrast` — 선택 상태의 "Top pick" 배지가 `bg-white/20`(반투명) over `bg-sky-700`로 합성돼 `#3387b9` 백그라운드에 흰 글자 3.95:1, 4.5:1 미달 / `label-content-name-mismatch` — 12개 그리드 셀 버튼 전부가 보이는 텍스트("{count}"+"Top pick")를 그대로 담지 않는 커스텀 `aria-label`을 썼다). 1-fix로 두 감사 모두 해소(배지를 `bg-sky-900` 단색으로 교체, 9.46:1; 경쟁 `aria-label` 제거 + 보이는 텍스트 뒤에 narration을 잇는 trailing `sr-only` span 추가)해 a11y 100 확인했으나, **그 `sr-only` span이 `overflow-x-auto` 테이블 래퍼 안에 있고 그 사이 어떤 조상에도 `position:relative`가 없어** [[page-brief-core]] §2 "sr-only 앵커" 버그가 발동해 **새로운** `sweep` `page-overflow`(390px, +79px)가 발생 — 원인은 정확히 진단됐으나 스킬 §3 "1회 수정 기회" 규칙상 두 번째 수정 없이 재실패로 처리, 2차 탈락.
- **형태가 왜 살아 있었나**: 12칸(3등급×4카테고리) 단일-셀-클릭 선택 입력이 동일 셀 키로 "최고매치 카드 + 2개 비교 대안"을 동시 갱신하는 구조는 이 카탈로그에 없던 조합이다(렌즈3 미평가 — 판정 패널 진입 전 탈락). 디폴트 상태(최다 수요 셀 사전선택)도 공백이 아니라 완전히 채워진 결과였다.
- **재배정 결과 (2026-10-25, `auto-landing-r41/a`, 동일명 "Twelve Cells")**: 배정문의 지시를 정확히 반영 — 하드게이트 수정 내역(경쟁 `aria-label` 제거 + trailing `sr-only` + `bg-sky-900` 배지)은 그대로 유지하고, **그리드 셀 `<button>` 자신**(sr-only span의 직계 부모)에 `relative`를 추가해 containing block을 `overflow-x-auto` 래퍼 안으로 anchoring했다. **1차 하드게이트부터 10/10 클린 통과**(1-fix 불요) — 원 재배정 사유(390px `page-overflow`) 재발 없음, a11y 100 확인.
  3렌즈 판정(이 라운드는 `self_judged: true` — 서브에이전트 스폰 불가, [[questions-queue]] Q47 disposition)에서 **승격하지 못했다** — 2:1(렌즈1·렌즈3 vs 렌즈2)로 `auto-landing-r41/b`("Point by Point")에 패배, 2위. 규칙 위반 지적 없음 — 순수 경합 패배. 렌즈2(패배시킨 쪽은 오히려 a를 1위로 평가 — 즉 a는 유일하게 1표를 받은 후보)는 a의 "학습곡선 없는 즉시가독성"을 강점으로 꼽았으나, 다수결 집계에서는 렌즈1·렌즈3이 b를 1위로 평가해 종합 2위.
- **일반화**: 원 재배정 사유(`sr-only` 앵커 버그)는 **완전히, 재현 가능하게 해소됐다**(1차 클린). 이번 탈락은 **게이트 위반이 아니라 순수 판정 패배** — 재배정 큐의 목적(형태를 하드게이트 너머 판정까지 보내는 것)은 완수됐다.
- **처리**: 소진 — 판정 패배(2위, 규칙위반 지적 없음)이므로 `auto-dash-r35/c`("Quadrant") 선례와 동일 원칙 적용: 기본값은 재배정하지 않음, 세 번째 시도 여부는 향후 판단에 맡긴다.
- 등재: 2026-10-24 · 출처 `vault/20-generations/2026-10-24-auto-landing-r40/SCORES.md`·`DECISION.md` · 소진: 2026-10-25 · 출처 `vault/20-generations/2026-10-25-auto-landing-r41/SCORES.md`·`DECISION.md`

### 15. `auto-dash-r41/a` — "Fathom" OHLC 캔들스틱 트레이딩 콘솔 (target: dash)

- **탈락 사유(원 등재)**: 1차 하드게이트 복합 실패 — ① lint `prefer-const`(`candlestick-chart.tsx:86`) ② sweep `cell-overlap`(1264/1280px, 차트 가격라벨 `fontSize` 가 CSS 스타일 속성이라 SVG viewBox 스케일을 안 따라가며 겹침) ③ sweep `table-overflow`(`table#1`, 전 데스크톱 폭 5~26px). 1-fix에서 ①·②는 완전 해소했으나, ③은 오케스트레이터가 `table#1`을 `ohlc-table.tsx`로 오진단(실제로는 미렌더 파일) — designer가 지시받은 대로 (렌더되지 않는) 파일을 고쳐 재게이트 수치가 1차와 완전히 동일하게 재현, 스킬 §3 "재실패 시 탈락" 적용.
- **재배정 결과 (2026-10-17, `auto-dash-r42/a`, 동일명 "Fathom")**: 배정문의 두 지시를 정확히 반영 — ① SVG `<text>`에 `fontSize`를 CSS `style`이 아니라 SVG 프레젠테이션 속성으로 설정(viewBox 스케일을 따라가도록) ② `page.tsx`가 실제로 어떤 `<table>`을 렌더하는지 먼저 확인한 뒤(유일한 `<table>` = `trades-table.tsx`) 그 colgroup을 실콘텐츠 기준으로 재배분(1264px 가용폭 대비 넉넉한 여유 확보), 더미 "ohlc-table" 컴포넌트는 애초에 만들지 않음. **1차 하드게이트부터 10/10 클린 통과**(1-fix 불요) — 원 재배정 사유 세 건 전부 재발 없음.
  3렌즈 블라인드 판정에서 **승격하지 못했다** — 3렌즈 전원 3위(3:0 완패). 렌즈1·2 공통 사유: 데스크톱 1440·1920 양 프레임에서 워치리스트 가격열이 사이드바 경계에서 잘림(고정 `w-20` span) + 워크스페이스 스위처가 사이드바 우측 경계를 넘어 삐져나옴. 렌즈2 추가 사유: "Latest 1D candle · 23:00" 라벨이 실제로는 시간별 바인데 1D로 표기해 불일치, 헤더 "+1.53% 24h"가 선택된 캔들의 시가→종가 변화(+1.14%)와 어긋남. 렌즈3 사유: 레일+차트+피드(트레이딩 터미널) 셸이 카탈로그에 이미 여러 차례 등장한 아키타입을 그대로 재현하고, OHLC 캔들스틱 차트 타입도 evolve 역사에서 이미 3회 이상 등장(처음은 아님).
- **일반화**: 원 재배정 사유(하드게이트 3건)는 **완전히, 재현 가능하게 해소됐다**(1차 클린). 이번 탈락은 **게이트 위반이 아니라 순수 판정 패배**(가독성 외 완성도 결함 2건 + 셸/차트타입 재탕 판정 — 전부 형태/완성도 판정, 규칙 위반 아님). 재배정 큐의 목적(형태를 하드게이트 너머 판정까지 보내는 것)은 완수됐다.
- **처리**: 소진 — 판정 패배(3:0 완패)이므로 기본값은 **재배정하지 않음**. 세 번째 시도 여부는 향후 판단에 맡긴다. 재시도한다면: 워치리스트 가격열 폭 확보(고정 `w-20`→유동 또는 축약 포맷) + 워크스페이스 스위처 박스를 사이드바 내부 패딩에 맞게 재조정 + "1D" 라벨과 실제 바 간격 표기 일치 + 헤더 변화율과 선택 캔들 변화율의 계산 기준 통일을 명시해야 한다.
- 등재: 2026-10-15 · 출처 `vault/20-generations/2026-10-15-auto-dash-r41/SCORES.md` · 소진: 2026-10-17 · 출처 `vault/20-generations/2026-10-17-auto-dash-r42/SCORES.md`·`DECISION.md`

### 12. `auto-landing-r34/c` — "Seller Payout Simulator" 셀러向 스테퍼-카운터 정산 시뮬레이터 (target: landing)

- **탈락 사유(원 등재)**: 1차 하드게이트 복합 실패 — ① lint `react-hooks/set-state-in-effect`(`Reveal.tsx:29`, `useEffect(() => setMounted(true))`) ② sweep `page-overflow` 148px@390px. 1-fix 후 재실패(sweep 만 148px→127px 로 줄었을 뿐 미해소) — 근본 원인은 `overflow-x-auto` 래퍼 혼자서는 넓은 자손이 `document.scrollWidth` 에 기여하는 것을 못 막는 Chromium 동작, 검증된 해법은 `[contain:layout]`.
- **재배정 결과 (2026-10-16, `auto-landing-r35/c`, 동일명)**: 배정문의 두 지시를 정확히 반영 — ① `useSyncExternalStore` 기반 `useMounted()`(원 r34/c 가 이미 1-fix로 적용해 둔 버전을 그대로 계승, 재발 없음) ② 표를 `overflow-x-auto`+`min-w-[480px]` 대신 `table-fixed`+`<colgroup>` 퍼센트 열배분(27/9/19/16/19/10%)으로 교체 + 벨트앤서스펜더스로 래핑 섹션에 `[contain:layout]` 도 유지. **1차 하드게이트부터 10/10 클린 통과(1-fix 불요)** — 원 재배정 사유 두 건 전부 재발 없음, `sweep` 전 폭 오버플로 0 확인.
  3렌즈 블라인드 판정에서 **승격하지 못했다** — 2:1(렌즈2+렌즈3 vs 렌즈1)로 `auto-landing-r35/b`("The Duel")에 패배. 렌즈1(브리프준수)은 c를 3위에 둔 사유로 "히어로 증명카드가 4개 필드 중 2개(매치%·할인%)를 의도적으로 생략한 1개 카드뿐"이라는 **의도된 설계 선택**(셀러向 오디언스 재구성 — 매치%·할인은 셀러 어휘에 자연대응 없음)을 지목했을 뿐, 하드게이트 위반은 없었다.
- **일반화**: 원 재배정 사유(하드게이트 2건)는 **완전히, 재현 가능하게 해소됐다**(1차 클린). 이번 탈락은 **게이트 위반이 아니라 순수 판정 패배**(판정단계 진입 성공, 승격은 다른 두 후보와의 상대 경쟁에서 실패) — 재배정 큐의 목적(형태를 하드게이트 너머 판정까지 보내는 것)은 완수됐다.
- **처리**: 소진 — 판정 패배이므로 `auto-dash-r38/c`("Isobar") 선례와 동일 원칙 적용(기본값은 재배정하지 않음, 세 번째 시도 여부는 향후 판단에 맡긴다).
- 등재: 2026-10-14 · 출처 `vault/20-generations/2026-10-14-auto-landing-r34/SCORES.md` · 소진: 2026-10-16 · 출처 `vault/20-generations/2026-10-16-auto-landing-r35/SCORES.md`·`DECISION.md`

### 14. `auto-dash-r38/c` — "Isobar" 지리적 코로플레스(Geographic Choropleth) 엣지 인프라 콘솔 (target: dash)

- **탈락 사유(원 등재)**: 1차 하드게이트 복합 실패 — ① lint `set-state-in-effect` + 미사용 변수 1건 ② sweep `cell-overlap`(390px, 테이블 헤더 "Incidents"↔"Uptime" 27px 겹침) ③ a11y 92점(`button-name`·`color-contrast`·`target-size` 복합). 1-fix 후에도 `color-contrast` 미해소 + 신규 `label-content-name-mismatch` 발생 — 2차 탈락, 판정까지 못 도달.
- **재배정 결과 (2026-10-15, `auto-dash-r40/a`, 동일명 "Isobar")**: 배정문의 세 지시를 정확히 반영 — ① `color-contrast`를 자가 손계산 대신 실제 raw SSR HTML(`curl`)·Lighthouse 직접 재실행으로 검증 ② 새 `aria-label` 추가 없이(가시 텍스트 자체가 접근 가능 이름) 아바타 메뉴만 명시 라벨 ③ 축약 헤더 라벨("Up"/"Inc.") 재사용 + 390px 겹침 직접 확인. **1차 하드게이트부터 10/10 클린 통과**(1-fix 불요) — 원 재배정 사유 세 건 전부 재발 없음. **판정까지 정상 진입했다.**
  3렌즈 블라인드 판정에서 **승격하지 못했다** — 렌즈1·2 공통 사유: 헥스타일 텍스트가 8~9px로 사실상 불가독, KPI(`text-2xl`=24px)가 지도 수치(9px)보다 커서 **KPI 종속 규칙 위반**. 렌즈3 사유: `pinnedRegionId`가 헤더카피·피드·지도·테이블 4곳에 균일 threading(지양 패턴) + 네비레일 포함 시 "rail+chart+feed" 버킷(이미 3회 사용·과다사용 flag)에 근접 — 3렌즈 전원 3위(c에 3:0 완패, a·b 사이 순위는 렌즈1·2=a>b vs 렌즈3=b>a로 갈렸으나 a는 어느 렌즈에서도 1위 없음).
- **일반화**: 원 재배정 사유(하드게이트 3건)는 **완전히, 재현 가능하게 해소됐다**(1차 클린). 이번 탈락은 **게이트 위반이 아니라 순수 판정 패배**(가독성·KPI종속·선택파급 티어 — 전부 형태/완성도 판정, 규칙 위반 아님). 재배정 큐의 목적(형태를 하드게이트 너머 판정까지 보내는 것)은 완수됐다.
- **처리**: 소진 — 판정 패배이므로 세 번째 재배정 자격은 있다(게이트 탈락이 아니라 형태 판정이므로 "게이트 탈락은 재배정 대상, 판정 패배는 재배정 대상 아님" 원칙상 애매 — 이 라운드는 이미 재배정을 1회 소진했고 결과가 판정 패배이므로 기본값은 **재배정하지 않음**, 세 번째 시도 여부는 향후 판단에 맡긴다). 재시도한다면 다음을 명시: 헥스타일 텍스트 크기 상향(9px→11px 이상) + KPI 폰트를 지도 수치보다 작게 강제 + `pinnedRegionId` 파급을 2곳 이하로 좁히거나 독립 스코프 2개로 분리.
- 등재: 2026-10-08 · 출처 `vault/20-generations/2026-10-08-auto-dash-r38/SCORES.md`·`DECISION.md` · 소진: 2026-10-15 · 출처 `vault/20-generations/2026-10-15-auto-dash-r40/SCORES.md`·`DECISION.md`

### 13. `auto-dash-r38/b` — "Ledgerline" RevOps 분해트리(Decomposition Tree) 콘솔 (target: dash)

- **탈락 사유(원 등재)**: 1차 하드게이트 복합 실패 — ① lint `react-hooks/set-state-in-effect`(command-palette) ② a11y `label-content-name-mismatch`(분해트리 노드 버튼, 가시 텍스트 "N% of parent"의 리터럴 단어 "parent"가 서술형 `aria-label`에 부분문자열로 안 들어감). 1-fix 후에도 동일 감사 재실패, 원인 미규명.
- **재배정 결과 (2026-10-09, `auto-dash-r39/a`, 동일명 "Ledgerline")**: 배정문의 세 지시를 정확히 반영 — ① command-palette의 `open` 변화 리셋을 `useEffect` 대신 렌더 중 `wasOpen` state 비교로 전환(재발 없음) ② 분해트리 노드 버튼에 커스텀 `aria-label`을 전혀 안 달고 가시 텍스트 자체가 접근 가능 이름이 되게 재작성("content+parent name match" 원리는 유지, 구현은 처음부터 다시 작성) ③ 코드 복붙 없이 신규 작성. **원 재배정 사유(분해트리 노드 a11y)는 완전히 해소됐다** — 재게이트에서 트리 관련 a11y 위반 0건.
  1차 하드게이트에서는 **다른**(이 라운드 3후보 공통) `button-name`(`hidden sm:inline` 라벨 숨김) 결함으로 실패, 1-fix로 해소. 그런데 같은 1-fix 라운드에서 **무관한 위치**(아바타 메뉴 버튼, 가시 텍스트 "MC" + `aria-label="Account menu for Maya Chen"`)의 `label-content-name-mismatch`가 드러났다 — 1-fix(이니셜 텍스트를 `aria-hidden`으로 감쌈)를 시도했으나 axe 의 이 감사는 **시각적 가시성**을 기준으로 하지 AT 노출 여부가 아니라서 재실패. 스킬 §3 "재실패 시 탈락" 적용 — **2차 탈락**.
- **일반화**: 이 경로의 원 결함(재귀 컴포넌트 전체에 적용되는 분해트리 노드 명칭 패턴)은 두 번의 재배정 시도(`r38`→`r39`) 끝에 **완전히, 재현 가능하게 해소됐다** — "content IS the accessible name, no competing custom aria-label" 원칙이 유효함을 확인. 이번 탈락은 **같은 결함 클래스(가시 텍스트 ≠ aria-label)가 전혀 다른 무관한 컴포넌트에서 독립 재발**한 것으로, 분해트리 형태 자체의 결함이 아니다.
- **처리**: 소진(큐 규약상 재배정 1회 후 결과 무관 아카이브). 세 번째 재배정 여부는 향후 판단에 맡긴다 — 재배정한다면 "아바타/계정 메뉴 버튼은 커스텀 텍스트(이니셜 등)에 설명적 `aria-label`을 병기하지 말고, `aria-label`을 이니셜 문자열을 포함하는 형태로 쓰거나 아예 커스텀 라벨 없이 `sr-only` 설명 span을 추가로 두는 패턴을 쓸 것"을 명시해야 한다.
- 등재: 2026-10-08 · 출처 `vault/20-generations/2026-10-08-auto-dash-r38/SCORES.md`·`DECISION.md` · 소진: 2026-10-09 · 출처 `vault/20-generations/2026-10-09-auto-dash-r39/SCORES.md`

### 10. `auto-dash-r37/b` — "Baseline" 벤더 품질 박스플롯 스코어카드 (target: dash)

- **탈락 사유(원 등재)**: 1차 하드게이트 복합 실패(`sweep` `table-overflow` 6px@1264px + a11y `label-content-name-mismatch`), 1-fix 후 재실패(원 `table-overflow` 미해소 + 신규 390px `page-overflow` 520px). 스킬 §3 적용.
- **재배정 결과 (2026-10-08, `auto-dash-r38/a`, "Portcall")**: 배정문의 세 지시(① 박스플롯 스트립의 `overflow-x-auto` 모든 조상에 `min-w-0` 명시 ② 벤더 테이블 `table-fixed`+`<colgroup>` 퍼센트 합 100 직접 검산, `min-w`는 테이블에만/셀엔 금지 ③ 다중 텍스트 담는 컨트롤은 커스텀 `aria-label` 대신 콘텐츠기반 명칭+`sr-only` 보강)을 정확히 반영 — 1차에서 **다른** 결함(lint `set-state-in-effect` — 이 라운드 3후보 공통 + sweep `table-overflow` 1264~1366px, 박스 아이템 폭이 좁은 데스크톱 컨테이너에 안 맞음)으로 실패했으나, 1-fix(아이템 폭 w-16→w-12 축소 등)로 **재배정 사유였던 결함은 재발 없이** 완전 해소하고 **10/10 클린 재게이트**. 생존 후보가 1개뿐이라 단독 심사 — **WINNER** 판정(상세: `DECISION.md`).
- **처리**: 소진 — 재배정이 완전히 성공(세 번째 시도만에 승격 후보 확보). 최종 카탈로그 등재 여부는 `/dash-falsify apply`의 킵 결정에 달려 있다.
- 등재: 2026-10-07 · 출처 `vault/20-generations/2026-10-07-auto-dash-r37/SCORES.md`·`DECISION.md` · 소진: 2026-10-08 · 출처 `vault/20-generations/2026-10-08-auto-dash-r38/DECISION.md`

### 9. `auto-dash-r36/b` — "Meshwire" 서비스 디펜던시 그래프 콘솔 (target: dash)

- **탈락 사유(원 등재)**: 1차 하드게이트 복합 실패(lint `set-state-in-effect` + `cell-overlap`), 1-fix 후 재실패(잔여 `cell-overlap` 2px + 신규 `target-size`). 스킬 §3 적용.
- **재배정 결과 (2026-10-07, `auto-dash-r37/c`, "Fluxgraph")**: 배정문의 두 지시(노드를 포인터전용 `aria-hidden`으로 설계+모든 키보드조작을 필수 인접테이블로 이전, colgroup 재분배 시 셀 패딩 포함 실측)를 정확히 반영 — **1차부터 클린 재게이트**(재배정 사유 재발 없음). **승격 후보로 승리했다** — 3렌즈 2:1 다수결(렌즈1 브리프준수+렌즈3 차별성 vs 렌즈2 상용완성도)에서 1위. 렌즈3은 네트워크/디펜던시 그래프가 "이 카탈로그 역사상 처음으로 judge 까지 도달한" 차트타입이라는 점을 결정적 근거로 들었고, 렌즈1은 노드-테이블 키보드도달성 100%를 엣지리스트 대조로 직접 검증했다. 렌즈2(패배 측)는 그래프 노드라벨 트렁케이션+혼잡한 엣지교차+사이드바 4/5 항목 영구 "Soon" 태그+모바일 "마우스로 호버" 카피 등 완성도 결함을 지적(규칙위반 아님). 규칙위반 지적 없어 §3-1 불요.
- **처리**: 소진 — 재배정이 완전히 성공(판정 승리)했다. 최종 카탈로그 등재 여부는 `/dash-falsify apply`의 킵 결정에 달려 있다.
- 등재: 2026-10-07 · 출처 `vault/20-generations/2026-10-07-auto-dash-r36/SCORES.md`·`DECISION.md` · 소진: 2026-10-07 · 출처 `vault/20-generations/2026-10-07-auto-dash-r37/DECISION.md`

### 8. `auto-dash-r35/c` — "Quadrant" 캠페인 스펜드×전환율 산점도 (target: dash)

- **탈락 사유(원 등재)**: 1차 하드게이트 복합 실패(lint 아포스트로피 + 하이드레이션 불일치 + a11y `target-size`), 1-fix 후 재실패(신규 `cell-overlap` + 다른 원인의 `target-size` 재발). 스킬 §3 적용.
- **재배정 결과 (2026-10-07, `auto-dash-r36/c`, 동일명 "Quadrant")**: 배정문의 4개 지시(compact-notation 0 특수처리, 산점도 점 포인터전용화+핀을 테이블 Pin열로, 정렬헤더버튼 명시높이, colgroup 재분배 시 여유열에서만 차감)를 전부 정확히 반영 — **1차부터 클린 재게이트**(재배정 사유 전원 재발 없음). **승격하지 못했다** — 3렌즈 3:0(렌즈1 근소) 다수결에서 승자 a("Setpoint" 불릿그리드)에 패배, 2위. 렌즈2·렌즈3 모두 c의 코드자인 헤드라인 수치(상관계수)가 1440px 스크롤0과 모바일 양 프레임 모두에서 폴드아래/부재라는 점을 결정적 패인으로 지적 — 순수 판정 패배(규칙위반 아님).
- **처리**: 소진 — 재배정이 완전히 성공(하드게이트 클린+판정까지 도달)했으나 순수 경합 패배. 세 번째 재배정 여부는 향후 판단에 맡긴다.
- 등재: 2026-10-04 · 출처 `vault/20-generations/2026-10-04-auto-dash-r35/SCORES.md`·`DECISION.md` · 소진: 2026-10-07 · 출처 `vault/20-generations/2026-10-07-auto-dash-r36/DECISION.md`

### 7. `auto-dash-r33/c` — "Arcway" 5단계 컨버전 퍼널 콘솔 (target: dash)

- **탈락 사유(원 등재)**: 하드게이트 `lint` `react-hooks/refs`(`ui.tsx:350`, `Popover`의 render-prop 호출 `{children({ close })}`)가 1-fix 후에도 동일하게 재실패. `close()`가 부모의 렌더 패스 도중 ref(`triggerRef.current`)로 이어지는 호출이라 `useCallback`으로는 근본 원인을 건드리지 못했다.
- **재배정 결과 (2026-10-02, `auto-dash-r34/a`, "Portway")**: 배정문의 지시를 정확히 반영 — `menu.tsx`가 render-prop 패턴(`{children({close})}`) 자체를 쓰지 않고 `trigger`/`panel` ReactNode props로 바꿔 원 재배정 사유를 완전히 회피했다. 1차 하드게이트에서 **다른** 위반(`cohort-table.tsx`의 `react-hooks/static-components`, `command-palette.tsx`·`funnel-console.tsx`의 `react-hooks/set-state-in-effect`)으로 실패했으나 1-fix로 전부 해소, 재게이트 클린. 판정까지 도달해 **3위로 탈락** — 3렌즈 중 2렌즈(브리프준수·상용완성도)가 구체적 결함을 지목했다: 모바일(390px)에서 KPI 타일 값이 "18,...","22...." 식으로 잘려 판독 불가(고정폭 스파크라인이 좁은 그리드 셀에서 값을 밀어냄), KPI 값 글자크기(`text-xl`/20px)가 자신의 지배 시각화(퍼널 단계별 수치, `text-lg`/18px)보다 큰 역전. 렌즈3(차별성)은 규칙 위반이 아니라 "퍼널은 이미 카탈로그에 있는 차트 타입이고, 핀→전용 상세패널 구조가 세로로 쌓였을 뿐인 master-detail의 변형으로 읽힌다"는 형태 판정으로 3위를 줬다.
- **처리**: 소진 — 원 재배정 사유(Popover render-prop)는 완전히 해소됐으나 순수 판정 패배(혼합: 구체 결함 2건 + 차별성 판정 1건)로 3위 탈락. `dash r28/b` 선례(아카이브 #5)와 같은 혼합 사례다. 세 번째 재배정 여부는 보류 — 이번 결함(모바일 KPI 잘림, KPI 글자크기 역전)은 둘 다 구체적이고 고치기 쉬워 보이지만, 차별성 판정(master-detail 변형으로 읽힘)은 형태 자체의 한계일 수 있어 판단을 유보한다.
- 등재: 2026-10-01 · 출처 `vault/20-generations/2026-10-01-auto-dash-r33/SCORES.md`·`DECISION.md` · 소진: 2026-10-02 · 출처 `vault/20-generations/2026-10-02-auto-dash-r34/SCORES.md`·`DECISION.md`

### 6. `auto-dash-r32/b` — "Census" 10×10 와플그리드 + 온디맨드 슬라이드오버 (target: dash)

- **탈락 사유(원 등재)**: 하드게이트 `sweep` `table-overflow`(154px)가 1-fix 후에도 재실패 — `ticket-table.tsx`의 `min-w-[520px]`가 슬라이드오버 드로어의 실사용폭을 초과.
- **재배정 결과 (2026-10-01, `auto-dash-r33/a`)**: 배정문의 지시를 정확히 반영 — 드로어 테이블에 `min-width`를 전혀 주지 않고 `table-fixed` + `<colgroup>` 퍼센트 폭으로 완전히 유동화해 재발 없음. **승격 후보로 승리했다** — 3렌즈 2:1 다수결(렌즈1 브리프준수+렌즈3 아키타입차별성 vs 렌즈2 상용완성도)에서 1위. 규칙 위반 지적 없어 §3-1 정제조치 불요. 상세: `vault/20-generations/2026-10-01-auto-dash-r33/DECISION.md`.
- **처리**: 소진 — 승격 후보(판정 승리)로 전환, 재배정 큐의 목적(형태 구제)을 완수했다. 최종 카탈로그 등재 여부는 `/dash-falsify apply`의 킵 결정에 달려 있다.
- 등재: 2026-09-29 · 출처 `vault/20-generations/2026-09-29-auto-dash-r32/SCORES.md`·`DECISION.md` · 소진: 2026-10-01 · 출처 `vault/20-generations/2026-10-01-auto-dash-r33/DECISION.md`

### 5. `auto-dash-r28/b` — "Ridgeline" 히어로+ARR 워터폴 브리지 (target: dash)

- **탈락 사유(원 등재)**: 포커스 가시성 하드게이트가 1-fix 로도 재실패. `outline-none` 이 뒤따르는 `focus-visible:outline` 을 `--tw-outline-style` 변수를 통해 스스로 취소하거나, `ring`+`ring-offset` 만으로는 이 Tailwind v4 세팅에서 완전 투명하게 칠해지는 죽은 관용구가 원인으로 추정됨.
- **형태가 왜 살아 있었나**: 히어로 숫자+인라인 통계 셸(4카드 KPI 행이 아님) 위에, 손으로 만든 SVG ARR 브리지/워터폴(7단계, 서명된 델타가 하나의 함수로 계산돼 러닝토탈이 절대 손으로 타이핑되지 않음, 막대마다 델타+러닝토탈이 항상 텍스트로 병기)이 이 카탈로그에 없던 신규 시각화였고, 핀(persistent)과 호버(ephemeral) 분리 + 핀의 두 소비자(계정 테이블 필터 시드 / 카테고리 스포트라이트의 독립 무버 커서)가 판정 이력상 검증된 좋은 패턴이었음.
- **재배정 결과 (2026-09-26, `auto-dash-r30/a`)**: 배정문의 지시(`focus-visible:outline-2 outline-offset-2` 안전 패턴, `outline-none`/`ring`+`ring-offset` 전면 금지)를 정확히 반영 — grep 검증으로 className 문자열에 `outline-none`·`ring`·`ring-offset` 0건 확인, 재배정 사유였던 포커스 결함 재발 없이 하드게이트 전 항목(1-fix 없이) 통과. **승격하지 못했다** — 3렌즈 중 2렌즈(브리프준수·상용완성도)에서 3위, 1렌즈(차별성)에서 2위로 종합 최하위. 이번엔 순수 판정 패배가 아니다: 렌즈1(브리프준수)이 **새로운 규칙 위반**을 지목했다 — 워터폴 차트 래퍼(`overflow-x-auto`)와 계정 테이블 래퍼(`overflow-x-auto`)가 같은 페이지에 동시에 존재하는, `auto-dash-r20/a` 가 문서화한 "넓은 overflow-x-auto 컨테이너 2개 금지" 위반. 이번 라운드의 sweep 게이트(전 폭 0 오버플로)는 이를 잡지 못했다 — r20 델타 자체가 "근본원인 미특정, 모든 조합이 재현하지는 않는다"고 적어 둔 그대로 이번 조합은 측정된 오버플로로 이어지지 않았을 뿐, 정적 규칙 위반은 실재한다. 렌즈2(상용완성도)는 별개로 "Category Spotlight" 패널이 핀 전까지 완전히 빈 플레이스홀더인 점을 페이지에서 가장 심각한 미완성 신호로 지적했고, 렌즈3(차별성)은 매크로 골격이 기존 "히어로+인라인통계 ARR"·"master-detail+테이블" 두 아키타입에 동시에 가깝다고 지적했다.
- **처리**: 소진 — 단, 순수 형태판정 패배가 아니라 **규칙위반(다중 overflow-x-auto)이 판정 손실에 실제로 기여한 혼합 사례**다. 세 번째 재배정 여부는 향후 판단에 맡기되, 다음에 시도한다면 배정문에 "겹치는 overflow-x-auto 컨테이너를 1개로 통합하거나 표 스크롤러를 table-fixed+colgroup% 무스크롤 패턴으로 교체할 것"과 "Category Spotlight 패널에 기본 선택값(예: 최대 무버)을 채워 빈 상태로 시작하지 말 것"을 함께 명시해야 한다 — 이번 라운드가 그 두 사유를 정확히 기록해 뒀다.
- 등재: 2026-09-21(소급) · 출처 `vault/20-generations/2026-09-21-auto-dash-r28/DECISION.md` · 소진: 2026-09-26 · 출처 `vault/20-generations/2026-09-26-auto-dash-r30/DECISION.md`

### 4. `auto-landing-r18/a` — "Grading Timeline" 파이프라인 스크럽 (target: landing)

- **탈락 사유(원 등재)**: 죽은 포커스 관용구(`outline-none` + `ring-2`)가 1-fix 로도, `box-shadow` 대체로도 재실패. judge 패널 미진입.
- **형태가 왜 살아 있었나**: 5단계 그레이딩 파이프라인을 **스크럽**하면 증거 다이어그램·결함 마커·인증 체크리스트·신뢰도/매칭/가격이 함께 움직이고, 그 상태가 가치 3분할 섹션과 클로징 CTA 까지 이어진다. **시간축 스크럽**은 등재 시점(2026-09-12)엔 카탈로그에 없는 입력축이라고 판단됐었다.
- **재배정 결과 (2026-09-16, `auto-landing-r23/a`)**: 배정문의 지시(포커스는 `focus-visible:outline-2`+`outline-offset`, `outline-none`·`ring`+`ring-offset` 금지)를 정확히 반영해 하드게이트 전 항목 1-fix 없이 통과(재배정 사유였던 포커스 결함 재발 없음). **승격하지 못했다** — 규칙 위반은 0건이었으나 3렌즈 전원 3위. 렌즈2(상용완성도)는 리세일 상품(코트) 랜딩에 실물 사진이 0장인 점을 신뢰 공백으로 지적했고, 렌즈3(형태차별성)은 **등재 시점 이후 같은 축을 이미 두 번 시도한 라운드가 나왔다는 사실**을 지적했다 — `r20/b`(고정4단계 이력 드래그스크러버)·`r21/a`(5단계 실코트 스크러버)가 둘 다 판정에서 패배했고, 이번 재배정본은 스테이지 수(5)·아이템 도메인(코트)·조작방식(드래그스크러버+탭)까지 그 시도작들과 표면적으로 겹쳐 "사실상 재현"으로 판정돼 신규 근거로 불인정됐다. 즉 이 형태가 등재된 2026-09-12 시점엔 "카탈로그에 없는 입력축"이었지만, 그 사이 독립적으로 두 라운드가 같은 축을 먼저 소진시켜 재배정 시점엔 이미 재탕이 되어 있었다.
- **처리**: 소진 — 규칙 위반 없이 떨어졌으므로 형태 판정 탈락이 아니다(judge 다수결 패배). 이 형태를 세 번째로 재배정할지는 향후 판단에 맡기고 지금은 아카이브에 둔다. **일반화**: 재배정 큐에 등재된 형태도 대기 기간 동안 다른 라운드가 같은 입력축을 먼저 소진시킬 수 있다 — 큐를 읽을 때 "등재 이후 나온 라운드들이 같은 축을 이미 시도했는지"를 함께 확인하는 편이 좋다(이번엔 확인 없이 배정해 판정에서야 드러났다).
- 등재: 2026-09-12(소급) · 출처 `vault/20-generations/2026-08-30-auto-landing-r18/DECISION.md` · 소진: 2026-09-16 · 출처 `vault/20-generations/2026-09-16-auto-landing-r23/DECISION.md`


> **2026-09-01 기록은 틀렸다 — 2026-09-12 정정.**
> 그날 *"판정 전에 탈락한 후보는 `candidates/<v>.md` 가 비어 있어 등재할 수 없다"* 고 적고, 그 위에 (가)/(나)/(다) 세 선택지짜리 "구조적 간극" 까지 세웠다. **전제가 사실이 아니었다.** 실측하면 탈락 후보의 파일도 전부 내용이 있다 — 8월 탈락분 6~14KB, 9월 탈락분 3.5~18KB 이고, `auto-landing-r19/a` 는 **그 라운드에서 가장 큰 18,833B** 다.
> **왜 틀렸나**: 확인 명령이 `for x in "<dir> <v>"; do set -- $x; head -3 .../$2.md` 형태였는데 이 셸에서 `set --` 이 의도대로 안 잡혀 **없는 경로를 읽고 빈 출력을 냈다.** 빈 출력을 "파일이 비어 있다"로 읽었다. 스킬은 애초에 §2(게이트 **전**)에서 쓰라고 하고 있었고 실제로 그렇게 돌고 있었다 — **고칠 것이 없었다.**
> **교훈**: 이 루프가 이번 주에만 세 번째로 겪는 것이다 — 계측이 조용히 틀리고 그 출력이 그럴듯했다([[curation-criteria]] "계측을 만들 때는 계측 자신을 반증해야 한다"). **"없다"는 관측은 특히 의심한다**: 진짜 없는 것과 **내가 못 읽은 것**이 같은 값으로 나온다.

## 아카이브

### 3. `auto-landing-r19/a` — "The Case File" 이중 세그먼트 증거 카드 (target: landing)

- **탈락 사유(원 등재)**: `table-overflow` 를 고치려 `table-fixed` 로 전환했더니 **390px 에서 `cell-overlap` 이 새로 생겨** 1-fix 재실패. judge 패널 미진입.
- **재배정 결과 (2026-09-13, `auto-landing-r22/a`)**: 배정문의 지시(`min-w` 를 `<table>` 자체에 걸고, 열 많은 표는 모바일 전용 `overflow-x-auto` 래퍼)를 정확히 반영해 하드게이트 전 항목 1-fix 없이 통과(재배정 사유였던 `cell-overlap` 재발 없음). **승격하지 못했다** — 규칙 위반은 0건이었으나 렌즈1(브리프준수)이 이번엔 **다른 결함**을 새로 지목했다: 매물 카드(매칭%·등급·인증)가 히어로 초기 프레임에서 사진 상단 가장자리만 걸쳐 사실상 안 보이고, "증명"으로 보이는 것은 AI 자체 산출값(Exhibit A confidence/price/days)뿐이라 design-principles §Landing구조 1번("증명만 두고 제품 카드를 아래로 미루면 부족")에 걸려 렌즈1 최하위(3위) 판정. 렌즈2·3에서도 2위에 그쳐 종합 3위, 2:1 다수결에서 b(Exploded Inspection Stack)에 패배.
- **처리**: 소진 — 재배정 사유(`cell-overlap`)는 재발하지 않았고 판정까지 정상 진입해 패배했으므로 형태 판정 탈락이 아니다(게이트 탈락이 아니라 judge 다수결 패배). 이 형태를 세 번째로 재배정할지는 향후 판단에 맡기고 지금은 아카이브에 둔다. 새로 드러난 결함(매물 카드가 히어로에서 실질적으로 안 보임)은 `landing-deltas-provisional.jsonl`(위키 노트가 아니라 원장 파일이라 위키 링크 대상이 아니다) 축적 대상이 아니라 이번 라운드 DECISION에만 기록 — 재현 시 별도 재배정 사유로 다시 적재한다.
- 등재: 2026-09-12(소급) · 출처 `vault/20-generations/2026-09-01-auto-landing-r19/DECISION.md` · 소진: 2026-09-13 · 출처 `vault/20-generations/2026-09-13-auto-landing-r22/DECISION.md`

### 2. `auto-landing-r14/c` — 분기 감사 보고서형 "오답 공개" 랜딩 (target: landing)

- **탈락 사유(원 등재)**: 승격 감사 `label-content-name-mismatch` **1건**. `aria-label` 과 버튼 안에 보이는 숫자 열이 불일치했다. **a11y 점수는 100 을 유지한 채** 떨어졌다 — 가중치 0 감사가 만든 첫 실제 탈락이다.
- **형태가 왜 살아 있었나**: 카탈로그에 없는 형태이고 실현이 정교했다. 가장 나쁜 사례(위조품 배송)를 건수가 가장 적은데도 맨 위에 두고 **정렬 근거를 지면에 적었고**, 이번 분기에 **악화된 유형을 숨기지 않았으며**, *"정정하지 않고 그냥 떠난 사람 수는 정직하게 추정할 수 없다"* 는 **측정 실패의 자백**까지 실었다. 실패에 빨강을 0회 쓰고 accent 를 "우리가 한 조치" 축에만 배정했다.
- **재배정 결과 (2026-08-28, `auto-landing-r16/a`)**: 배정문의 `aria-label` 수정 사항을 정확히 반영해 하드게이트 전 항목 통과(재배정 사유였던 결함 재발 없음). **승격하지 못했다** — 규칙 위반은 0건이었으나 렌즈1·렌즈2가 독립적으로 "히어로 첫 폴드에 매물+증명이 없다"([[design-principles]] §Landing구조 1번 위반, 제품 카드가 `VerifiedNow`라는 별도 섹션으로 스크롤해야 등장)를 지적해 2위 판정, 2:1 다수결에서 c(AI Redline)에 패배.
- **처리**: 소진 — 규칙 위반 없이(재배정 사유였던 aria-label 결함도 재발 없이) 떨어졌으므로 형태 판정 탈락이 아니다. 이 형태를 세 번째로 재배정할지는 향후 판단에 맡기고 지금은 아카이브에 둔다.
- 등재: 2026-08-24 · 출처 [[curation-criteria]] "게이트 탈락은 형태 판정이 아니다" · 소진: 2026-08-28 · 출처 `vault/20-generations/2026-08-28-auto-landing-r16/DECISION.md`

### 1. `auto-dash-r18/c` — 코호트 삼각행렬 + 기준행 고정 (target: dash)

- **탈락 사유(원 등재)**: **카피 전량 한글**(폴더 기준 1754자, 9파일 187줄). [[page-brief-repo]] §1 "영문 전용" 위반이고 세 후보가 나란히 위반했다. 원인은 후보가 아니라 오케스트레이션이었다 — `dash-evolve` 가 그 정본을 안 읽었다(2026-08-26 수정 완료, `r19` 에서 3후보 0자로 반증됨).
- **형태가 왜 살아 있었나**: 기준행 고정(pin)이 **격자 자신의 인코딩**(색 램프 절대↔발산 · 라벨 단위 · 행렬 마진 · 축 도메인)을 통째로 재작성한다. `r17` delta 가 지목한 "selectedId 형제 threading 수렴 함정"을 정면으로 회피한 유일한 사례이고, 렌즈2·3 이 1위 근거로 인용했다.
- **함께 남았던 것**: 웨이트 4종(SCORES: a 4종 · b 3종 · c 4종).
- **재배정 결과 (2026-08-27, `auto-dash-r20/a` "Ridge")**: 영문 카피 + 웨이트 3종으로 재구현, 배정문의 탈락 사유를 그대로 반영. **승격하지 못했다** — 규칙 위반은 0건(하드게이트 전 항목 통과)이었으나 2:1 다수결에서 c(Lockstep)에 순수 경합으로 패배(렌즈1·2 모두 2위, 렌즈3 3위). [[questions-queue]] Q46("선택→다중위젯 동기화" 문구 해석 충돌)에 결과를 되먹였다 — 이번 회차는 렌즈1이 그 축에서 감점하지 않아 충돌 자체가 재현되지 않음.
- **처리**: 소진 — 규칙 위반 없이 떨어졌으므로 재배정 대상(형태 판정 아닌 게이트 탈락)이 아니다. 이 형태를 세 번째로 재배정할지는 향후 판단에 맡기고 지금은 아카이브에 둔다.
- 등재: 2026-08-24 · 출처 `vault/20-generations/2026-08-24-auto-dash-r18/DECISION.md` · 소진: 2026-08-27 · 출처 `vault/20-generations/2026-08-27-auto-dash-r20/DECISION.md`
