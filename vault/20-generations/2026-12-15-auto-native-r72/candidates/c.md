# r72/c — Review and Accept Updated Seller Terms

`SellerTermsUpdateScreen` is a compliance-gate screen for sellers facing an
updated Seller Terms of Service. Instead of a single accept/reject toggle, it
renders a `FlatList` of five distinct changed clauses (commission tiers,
prohibited items, payout schedule, return window, suspension appeals), each
with its own one-line old-vs-new summary and its own checkbox-style
`Pressable` acknowledgement control. A bottom strip is visually collapsed
(zero height, but permanently mounted as the single `accessibilityLiveRegion
="polite"` container) until the seller acknowledges at least one clause, then
shows the running tally and an "Accept and Continue" button that only enables
once every clause has been acknowledged — stating the real remaining-count
reason while disabled rather than just graying out. Tapping Accept snapshots
the tally into a frozen `acceptanceRecord` and locks every row, so the
confirmation banner can never drift from what was actually acknowledged.

## Check heading

Exact string rendered via `accessibilityRole="header"`:

**"Review Updated Seller Terms"**

## 브리프에 없던 것

1. **무엇**: 변경된 조항의 정확한 개수와 내용 (commission tiers / prohibited
   items / payout schedule / return window / suspension appeals, 5개).
   **결정**: 브리프가 예시로 든 "new commission tiers, new prohibited-items
   rules"를 포함해 5개의 구체적 조항과 각각의 old/new 한 줄 요약을 지어냈다.
   **이유**: FlatList로 보여줄 실제 콘텐츠가 있어야 밴드 메커니즘(개수 파생)을
   검증할 수 있고, 결정론적 더미 데이터가 필요했다.
2. **무엇**: 수락 후 "freeze" 시 보여줄 확정 문구와 효력 발생일.
   **결정**: `TERMS_EFFECTIVE_DATE = "Jan 15, 2027"`라는 고정 날짜를 데이터
   파일에 상수로 박아두고, 실제 수락 "시각"은 전혀 기록하지 않는다(= Date.now()
   금지 규칙과 충돌하지 않도록 "언제 눌렀는지"가 아니라 "몇 개 중 몇 개를
   확인했는지 + 효력일"만 동결 스냅샷에 담았다). **이유**: 결정론 규칙(§5)과
   "종결 결과 동결"(교훈 1) 둘 다를 만족시키려면 런타임 타임스탬프를 아예
   만들지 않는 것이 가장 안전했다.
3. **무엇**: 라이브 리전 안에서 "진행 중 개수 알림"과 "전환 알림"을 어떻게
   나눌지의 정확한 경계. **결정**: 개수 텍스트(`gateTallyLine`)는 role 없이
   평문으로 두고, `accessibilityRole="alert"`는 `allClausesAcknowledged`가
   참이 되는 바로 그 문장(`gateReadyLine`)에만, 그리고 수락 후 동결 배너
   문장에만 걸었다 — 한 컨테이너 안에서 두 알림이 동시에 울리지 않게. **이유**:
   교훈 4가 "두 영역이 동시에 낭독되면 안 된다"고 명시했고, 기존 카탈로그의
   `r60/c`가 매 토글마다 alert를 쏘는 반례였기 때문에 의도적으로 피했다.

## 중복 확인 (grep)

- `native/src/evolve/r60/c/DisputeEvidenceChecklistScreen.tsx` — 동일한
  "선택 개수 파생 하단 바" 형태의 가장 가까운 선례. 다른 점을 확인·회피함:
  - 스타일 키: 그쪽은 `band`/`bandTextBlock`/`bandCount`/`submitButton*`/
    `checkboxBox`/`checkboxBoxChecked`/`headerBlock`/`sectionHeading`/
    `rowSeparator`를 쓴다 — 전부 피하고 `gateStrip`/`gateTallyLine`/
    `gateReadyLine`/`acceptTermsControl*`/`ackControl*`/`introBlock`/
    `sectionLabel`/`listDivider`로 새로 지었다.
  - 변수/콜백: `attachedCount`/`bandVisible`/`canSubmit`/`bandSentence`/
    `toggleItem`/`EvidenceRow`/`onToggle` 대신 `acknowledgedTally`/
    `hasAnyAcknowledged`/`allClausesAcknowledged`/`handleAcknowledgeClause`/
    `ClauseChangeRow`/`onAcknowledge`를 썼다.
  - 구조적 결함 회피: 그쪽은 `{bandVisible ? (<View accessibilityLiveRegion=
    "polite">...) : null}`로 **라이브 리전 컨테이너 자체를 언마운트**한다
    (교훈 5 위반 소지). 이 화면은 컨테이너를 항상 마운트하고 `height:0 +
    overflow:hidden`으로만 접는다.
  - alert 배치 차이: 그쪽은 매 토글마다 `bandCount` 텍스트에 `alert`를 건다.
    이 화면은 진행 중 개수는 role 없이 두고, "모두 확인됨" 전환 시점에만
    `alert`를 건다.
- `native/src/evolve/r58/b/MisdescriptionReviewQueueScreen.tsx` — 같은
  도메인군(체크리스트 검토)이지만 **상단 고정 진행률, 하단 밴드 없음** 형태라
  이 화면의 밴드 형태와는 다르다. 다만 변수명 `reviewedCount`/`allReviewed`를
  그대로 쓰지 않도록 `acknowledgedTally`/`allClausesAcknowledged`로 다르게
  지었다.
- `actionBar`/`bottomBar`/`stickyBar`류 키는 카탈로그 전역에서 이미 12회 이상
  재사용된 가장 흔한 이름이라 애초에 후보에서 제외하고 `gateStrip`을 썼다.
