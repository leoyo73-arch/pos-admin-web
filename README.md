# POS 매출 관리자 웹 (React.js 연습용 스타터)

React Native(IBK BOX) 경험을 바탕으로 **React.js 웹 화면 개발**을 빠르게 익히기 위한 연습 프로젝트입니다.
Vite + React + TypeScript + React Router + TanStack Query(React Query) + React Hook Form + Zod 로 구성했고,
백엔드 없이 **가짜 데이터(mock)** 로 바로 실행됩니다.

## 실행

```bash
# Node.js 20.19 이상 (22 LTS 권장)
npm install
npm run dev          # http://localhost:5173
```

- 테스트 계정: **admin / 1234**
- `npm run build` : 타입 검사 + 운영 빌드 (`dist/`)
- `npm run preview` : 빌드 결과 미리보기
- `npm run lint` : oxlint 검사

## 화면

| 주소 | 화면 | 연습 포인트 |
|---|---|---|
| `/login` | 로그인 | React Hook Form + Zod 검증, `useMutation`, 로그인 후 원래 주소로 복귀 |
| `/dashboard` | 대시보드 | 날짜별 요약 카드, 결제수단별 막대(라이브러리 없이 CSS), 최근 거래 |
| `/sales` | 거래 목록 | 조회 조건 폼 → 표 → 10개 단위 페이징, **조회 조건을 URL 에 저장** |
| `/sales/:id` | 거래 상세 | `useParams`, 품목 표, 공급가액·부가세 계산 |

## 폴더 구조

```
src/
├── main.tsx              # 진입점: QueryClient · Auth · Router Provider
├── router.tsx            # 라우팅 표 (로그인 가드 + 공통 레이아웃 중첩)
├── index.css             # 전역 스타일, 공통 클래스(.btn .card .table …)
├── api/
│   ├── client.ts         # axios 인스턴스 + 인터셉터 (토큰 첨부, 에러 통일, 401 처리)
│   ├── sales.ts          # API 함수 (mock / 실제 서버 분기)
│   └── mock/data.ts      # 최근 30일 가짜 거래 데이터
├── hooks/useSales.ts     # React Query 훅 (조회 캐싱·로딩·에러)
├── auth/                 # 로그인 세션 Context, ProtectedRoute(로그인 가드)
├── layouts/AppLayout.*   # 헤더 + 사이드바 + 본문 (CSS Grid, 모바일 서랍 메뉴)
├── pages/                # 화면 단위 컴포넌트
├── components/           # 재사용 컴포넌트 (SearchForm, SalesTable, Pagination, StatCard)
├── lib/                  # 순수 로직 (부가세 계산, 포맷) ← React/RN 어디서든 재사용 가능
└── types/sales.ts        # API 응답 타입
```

`api/`, `hooks/`, `lib/`, `types/` 는 DOM 을 쓰지 않는 코드라 **RN 앱과 그대로 공유할 수 있는 층**입니다.
`pages/`, `components/`, `layouts/` 만 웹 전용입니다.

## 3일 학습 순서

**1일차: 레이아웃 (HTML/CSS)**
- `layouts/AppLayout.module.css`: CSS Grid 로 헤더·사이드바·본문, `@media` 로 모바일 대응
- `index.css`: `box-sizing`, flex 기본 방향(row), 공통 클래스
- 연습: 사이드바에 메뉴 하나 추가, 헤더 높이·색 바꾸기, 브라우저 폭을 줄여 반응형 확인

**2일차: 라우팅과 로그인 가드**
- `router.tsx`, `auth/ProtectedRoute.tsx`, `pages/SaleDetailPage.tsx`
- 연습: 로그아웃 상태로 `/sales?page=3` 을 직접 입력 → 로그인 후 그 주소로 돌아오는지 확인
- 연습: `/settings` 페이지를 새로 만들어 메뉴와 라우트에 연결

**3일차: API · React Query · 폼 · 표**
- `api/client.ts` → `api/sales.ts` → `hooks/useSales.ts` → `pages/SalesListPage.tsx` 순서로 읽기
- 연습: 조회 조건에 "매장" 선택 추가 (types → mock 필터 → 폼 → URL 순서로 수정)
- 연습: 표 머리글을 눌러 금액 정렬, 엑셀(CSV) 다운로드 버튼 추가

**이후 (4~5일차 과제)**
- 로그인 세션을 Context → **Redux Toolkit** 또는 **Zustand** 로 바꿔 보기
- 공통 모달·알럿 컴포넌트 만들기
- 프로젝트에서 쓰는 UI·그리드 라이브러리(MUI, Ant Design, AG Grid 등)로 거래 목록 다시 만들기
- `React.lazy` 로 페이지별 코드 분할

## RN → 웹 대응표

| React Native (IBK BOX) | 이 프로젝트 (React.js) |
|---|---|
| `<View>`, `<Text>`, `<TextInput>` | `<div>`, `<span>`/`<p>`, `<input>` |
| `StyleSheet.create` | CSS Modules (`*.module.css`), 전역 CSS |
| flex 기본 `column` | flex 기본 **`row`** |
| `FlatList` | `<table>` + 페이징 |
| React Navigation (`navigate('Detail', {id})`) | React Router (`/sales/:id`, `useParams`) |
| 로그인/메인 스택 교체 | `ProtectedRoute` 로 URL 단위 가드 |
| Redux + redux-persist(AsyncStorage) | Context + localStorage (서버 데이터는 React Query) |
| `Axios(url, params)` 공통 함수 | axios 인스턴스 + 인터셉터 |
| `AppRegistry.registerComponent` | `createRoot(...).render()` (react-dom) |
| 앱 재시작 시 상태 복원 | 새로고침 시 상태 사라짐 → URL·localStorage 로 복원 |
| 네이티브 화면이라 CORS 없음 | 브라우저 CORS → `vite.config.ts` proxy |

## 실제 API 연결

1. `.env.example` 을 `.env.local` 로 복사하고 `VITE_USE_MOCK=false` 로 변경
2. `vite.config.ts` 의 `proxy.target` 을 백엔드 주소로 변경
3. `api/sales.ts` 의 경로(`/sales`, `/sales/:id`, `/sales/summary`, `/auth/login`)를 실제 API 에 맞게 수정
