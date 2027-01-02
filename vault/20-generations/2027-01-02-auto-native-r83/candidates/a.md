# Candidate A — Shop Pause Scheduler

One-line concept: a seller settings screen that pauses a whole shop either right now (destructive, confirmed via an inline Cancel/Confirm row) or on a future date picked with a custom dual-tap calendar grid, with an always-visible buyer-facing preview of the paused listing state.

File: `native/src/evolve/r83/a/ShopPauseSchedulerScreen.tsx` (+ `native/src/evolve/r83/a/data.ts`)

## 브리프에 없던 것

1. ① "Pause immediately" 칩을 고르지 않고 Custom dates 그리드에서 직접 오늘(index 0)을 시작일로 찍었을 때도 destructive 취급할지 결정해야 했다. ② 칩 종류가 아니라 "실제 계산된 시작일이 오늘인가"(`isImmediateEffective = startIndex === TODAY_INDEX`)로 destructive 여부를 판정하도록 했다. ③ r82 delta #7("표시되는 카운트가 실제 가드 로직과 어긋나면 안 된다")과 같은 결의 문제라서, 진입 경로가 아니라 결과 상태로 위험도를 판정하는 쪽을 택함 — 같은 칩에서 "Custom dates"로 오늘을 고르는 우회로 즉시-파기(destructive) 확인을 건너뛰게 두지 않기 위함.

2. ① 날짜를 실제 `Date`/달력 라이브러리 없이 어떻게 표현할지 정해야 했다. ② 21일(3주) 고정 리터럴 배열(`CALENDAR_DAYS`)에 요일+월일 문자열을 직접 써넣고, index만으로 시작일/재개일을 가리키게 했다. ③ `native/src/evolve/r39/b/VacationModeScreen.tsx`의 `AWAY_DATE_PRESETS` 리터럴 배열 관행을 그대로 따르되, 그 화면은 1줄짜리 프리셋 목록이었던 것과 달리 이번엔 "듀얼 탭 캘린더 그리드" 인터랙션이 과제로 지정되어 있어 7열×3행 그리드로 확장함.

3. ① "재개일(resume date)"을 프리셋 칩(예: "1 week"/"2 weeks")으로 줄지, 그리드 탭만으로 고를지 결정해야 했다. ② 그리드 탭 단일 경로로만 고르게 했고, 별도 숫자/기간 프리셋 칩은 넣지 않았다. ③ r83 오픈 델타 #10(분모/프리셋이 같은 값으로 충돌할 수 있다는 경고)을 피하려고 숫자 프리셋 자체를 아예 도입하지 않는 쪽을 택함 — 시작일 칩(immediate/tomorrow/custom)은 문자열 라벨이라 충돌 위험이 없지만, 기간 프리셋은 시작일에 따라 같은 재개일로 수렴할 수 있어 구조적으로 위험하다고 판단.

4. ① 일시정지가 "완료된" 이후에도 화면에 뭘 보여줄지(브리프는 밴드 형태만 지정, 커밋 후 화면은 미지정)가 빠져 있었다. ② 확정/예약 후에는 폼(칩+그리드+주 버튼)을 숨기고 정적 요약 패널("Shop paused"/"Pause scheduled") + "Resume shop now"/"Cancel scheduled pause" 보조 버튼으로 교체했다. ③ `native/src/evolve/r64/a/AccountDeletionRequestScreen.tsx`가 `stage === "submitted"`일 때 폼을 걷어내고 정적 배지로 바꾸는 관행을 참고했고, 이 화면은 요청 후 사라지는 계정삭제와 달리 계속 화면에 머무르므로 "되돌리기" 보조 액션을 추가로 덧붙임 — 임의 선택.
