# SCORES — auto-landing-r81

freeze hash (post 1-fix, pre-judge): `12f35a9202c48ddb71b07300d78ca6a89791ca82`

| candidate | route | static | lint | types | weights | sweep | focus | console | a11y | perf |
|---|---|---|---|---|---|---|---|---|---|---|
| a — "repick: The Diff Ledger" (comparison/diff) | OK | 0 (1-fix) | 0 (1-fix) | 0 | 3종 | 0 (1-fix) | 0 누락 | 0 | 100 | 95 |
| b — "repick: The Valuation Memo" (document/report) | OK | 0 | 0 | 0 | 3종 | 0 | 0 누락 | 0 | 100 | 97 |
| c — "repick Coverage Radar" (spatial/network) | OK | 0 | 0 | 0 | 3종 | 0 | 0 누락 | 0 | 100 | 95 |

## 1-fix log — candidate a
1차 실패:
- static `no-unlisted-font` ×5 (ClosingCTA.tsx:57, Hero.tsx:47, ProductPreview.tsx:104, SocialProof.tsx:46, ValueSection.tsx:59) — `style={{ fontFamily: DISPLAY_FONT }}`로 JS 변수를 참조해 정적 검사가 값을 확인할 수 없었음(변수가 실제로는 허용된 `var(--font-display-grotesk)`를 담고 있었음에도).
- lint `react/no-unescaped-entities` (Hero.tsx:65) — JSX 텍스트 노드의 리터럴 `'`.
- lint `@typescript-eslint/no-unused-vars` (SocialProof.tsx:3) — `EYEBROW` import 미사용.
- sweep `cell-overlap` 390px 7px — ValueSection 표의 `th[scope=row]`(Detail 열, 18%)에 `break-words`가 없어 "Authenticity" 같은 단일 단어가 줄바꿈 못 하고 인접 `td`로 흘러넘침(옆 `td`는 이미 `break-words` 보유).

수정: 5곳 모두 인라인 `style` 제거 → 허용 목록의 CSS 변수를 문자 그대로 적은 Tailwind 임의값 클래스(`[font-family:var(--font-display-grotesk)]`)로 교체(정적 검사가 리터럴 소스 텍스트만 보므로 이제 검증 가능) + 각 파일에서 불필요해진 `DISPLAY_FONT` import 제거. `it's` → `it&apos;s`. 미사용 `EYEBROW` import 제거. `th[scope=row]`에 `break-words` 추가(인접 `td`와 동일 패턴으로 통일).

재게이트: 10/10 클린, 위 4개 결함 전부 재발 없음.
