# 오송이

송이버섯 공판장 시세 대시보드 SPA. React 19 + MUI v7 + D3.js, Vite, Vercel 배포.

1. 송이 공판 현황을 쉽고 빠르게 파악하는 대시보드를 제공한다.
2. 시즌(9~11월) 중 수매 가격을 빠르게 확인하도록 알림을 제공한다.
3. 필터와 비교로 심층 분석을 지원한다.

## 응답 방식

- 결론부터 짧게 답한다. 과정 설명과 반복은 빼되, 판단에 필요한 근거와 실패한 검증은 남긴다.
- 독립적으로 떼어낼 수 있는 큰 구현이나 원인 조사는 토큰을 아끼기 위해 Codex(`codex:rescue`)에 맡긴다. 작은 수정은 직접 하고, Codex를 쓸 수 없으면 직접 진행한 뒤 그 사실을 알린다.

## 명령어

```bash
npm run dev          # 개발 서버
npm run type-check   # 타입 검사
npm run test         # 단위 테스트 (Vitest)
npx vitest run --project unit <경로>   # 관련 테스트만 실행
npm run lint         # ESLint
npm run test:e2e     # E2E 테스트 (Playwright)
npm run build        # 통계·사이트맵 생성 + 타입 검사 + 빌드 + 프리렌더
npm run storybook    # Storybook (포트 6006)
```

`npm run build`는 git이 추적하는 `region-manifest.json`과 `sitemap.xml`을 다시 만든다. 타입만 확인할 때는 `type-check`를 쓴다.

## 구조

- `src/pages` 라우트 화면, `src/components/<화면>` 화면별 컴포넌트, `src/components/common` 공용 컴포넌트
- `src/hooks` 훅, `src/stores` Zustand, `src/workers` 분석 워커, `src/utils` 순수 로직, `src/const` 상수, `src/types` 공용 타입
- 테스트는 대상과 같은 폴더의 `__tests__`, E2E는 `tests/e2e`
- `scripts` 수집·통계 생성, `docs/planning` 기획과 결정 기록

새 파일은 이 구조에 맞춰 둔다. 맞는 위치가 없으면 대안을 제시한다.

## 데이터

- `public/auction-data`, `public/auction-stats`, `public/weather`, `public/wildfire`는 스크립트 산출물이다. 직접 고치지 말고 `scripts`의 생성 로직을 고친 뒤 다시 만든다.
- 공판·기상 데이터는 GitHub Actions가 수집해 커밋한다. `collect-*` 스크립트는 외부 공공 서버를 호출하므로 사용자가 요청할 때만 실행한다.
- 수집은 새 구간만 이어받는다. 기상 수집에 재시도를 넣지 않는다. 둘 다 서버 부담을 줄이기 위한 의도적인 결정이다.
- `data/legacy-auction/raw`는 권리가 확정되지 않은 원본이므로 커밋하지 않는다.

## UI와 차트

- UI 미적 완성도가 최우선이다. 동작만 하는 기본형에서 멈추지 말고 여백, 정렬, 타이포그래피, 빈 상태, 호버·포커스 상태까지 다듬는다.
- 색과 표면은 `src/theme.ts`의 토큰을 쓴다. 배경은 `docs/design/design-system-2026-08.md`에 있다.
- 화면을 바꾸면 라이트·다크 모드와 모바일·PC 폭에서 직접 확인한다. 분석 페이지는 PC 전용이다.
- 차트는 D3.js로 직접 구현한다. Recharts, Chart.js 같은 래핑 라이브러리로의 전환은 제안하지 않는다.
- 차트의 그리기 로직은 기존처럼 `useDraw*` 훅으로 분리하고, 공용 로직은 `src/utils/d3`를 재사용한다.

## React

- React 컴포넌트를 작성하거나 리팩터링할 때 `vercel-react-best-practices` 스킬을 쓴다. Vite SPA이므로 `server-*`와 Next.js 전용 규칙은 적용하지 않는다.
- React Compiler가 켜져 있어 `useMemo`/`useCallback`은 추가하지 않는다. 의존성 오류를 고치는 데 필요한 경우만 예외다.

## 코딩 컨벤션

- 컴포넌트는 화살표 함수로 선언하고, `export default`는 파일 끝에 둔다.
- 타입은 `interface` 대신 `type`으로 정의한다. 외부 타입을 선언 병합할 때만 예외다.
- `useEffect`에는 기명 함수를 넘긴다. (`useEffect(function syncTheme() { ... }, [])`)
- 의미 있는 이름과 단일 책임의 작은 함수를 쓰고, 컴포넌트 파일은 300줄 이하로 유지한다.
- 매직 넘버는 `src/const`에 상수로 둔다.
- 주석은 한국어 JSDoc(`/** ... */`)으로 쓴다. `// ===== ... =====` 같은 구분선은 쓰지 않는다.
- 기존 코드가 이 규칙과 다르면 지금 고치는 부분만 맞춘다. 무관한 파일까지 정리하지 않는다.

## 검증

- 로직이나 동작을 바꾸면 테스트를 함께 작성한다. (Vitest + React Testing Library)
- 작업 중에는 관련 테스트만 돌리고, 마칠 때 `lint`, `type-check`, 전체 단위 테스트를 한 번씩 돌린다.
- pre-push 훅(Husky)이 `npm test`를 실행한다. 실패하면 원인을 고치고, 훅을 우회하지 않는다.
