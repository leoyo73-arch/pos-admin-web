# POS 매출 관리자 웹

[![CI](https://github.com/leoyo73-arch/pos-admin-web/actions/workflows/ci.yml/badge.svg)](https://github.com/leoyo73-arch/pos-admin-web/actions/workflows/ci.yml)

가맹점 관리자가 매출 요약, 거래 내역, 거래 상세를 조회하는 **React 19 + TypeScript 기반 관리자 웹(SPA)** 입니다.
React Native 앱 개발 경험을 웹으로 확장하려고 직접 설계, 개발, 배포했습니다.

- 데모: **https://pos.emacsoft.com** (테스트 계정 `admin` / `1234`, mock 데이터)

## 기술 스택

| 구분 | 기술 |
|---|---|
| 프레임워크 | React 19, TypeScript (strict) |
| 빌드 | Vite 8 (경로 별칭 `@`, 개발 서버 proxy, 환경변수) |
| 라우팅 | React Router 7 (중첩 라우트, 로그인 가드) |
| 서버 상태 | TanStack Query (React Query) 5 |
| 클라이언트 상태 | Context API (로그인 세션) |
| 폼, 검증 | React Hook Form + Zod |
| 통신 | axios (인스턴스 + 요청/응답 인터셉터) |
| 스타일 | CSS Modules + 전역 CSS 변수, CSS Grid, Flexbox, 반응형 |
| 품질 | oxlint, TypeScript 타입 검사, GitHub Actions CI |
| 배포 | Cloudflare Workers 정적 자산, 커스텀 도메인 `pos.emacsoft.com` (같은 도메인의 AI API `api.emacsoft.com`은 Oracle Cloud에서 Docker Compose + Cloudflare Tunnel로 운영: [pos-ai-server](https://github.com/leoyo73-arch/pos-ai-server)) |

## 화면

| 주소 | 화면 | 구현 내용 |
|---|---|---|
| `/login` | 로그인 | Zod 입력 검증, `useMutation` 로그인 요청, 요청 중 버튼 비활성화, 로그인 후 원래 보던 주소로 복귀 |
| `/dashboard` | 대시보드 | 날짜별 매출 합계, 공급가액, 부가세, 취소 건수 카드, 결제수단별(카드, 현금, QR, NFC) 매출 막대 그래프(라이브러리 없이 CSS), 최근 거래 5건 |
| `/sales` | 거래 내역 | 기간, 결제수단, 상태, 검색어 조회 폼(기간 최대 31일 검증), 표 + 10개 단위 서버 페이징, **조회 조건을 URL 쿼리스트링에 저장**해 새로고침, 뒤로가기, 주소 공유 시에도 유지 |
| `/sales/:id` | 거래 상세 | URL 파라미터로 단독 조회, 품목 목록, 공급가액과 부가세 계산 |

768px 이하에서는 사이드바가 서랍 메뉴로 바뀌고, 표는 가로 스크롤됩니다.

## 설계 포인트

- **계층 분리**: `types` → `api` → `hooks`(React Query) → `pages`. 부가세 계산 같은 순수 로직(`lib/vat.ts`)은 React와 분리해 웹과 앱에서 함께 쓸 수 있는 구조입니다.
- **인증 흐름**: 토큰을 Context + localStorage로 관리하고, axios 요청 인터셉터가 `Authorization: Bearer` 헤더를 자동으로 붙입니다. 응답이 401이면 자동 로그아웃하고, 로그아웃 시 React Query 캐시를 비웁니다.
- **에러 통일**: 서버 에러와 네트워크 에러를 `{ status, message }` 한 가지 형태로 정리합니다. 운영 빌드에서는 콘솔 로그를 남기지 않습니다.
- **mock과 실제 API 전환**: `VITE_USE_MOCK` 환경변수 하나로 가짜 데이터(최근 30일 거래 자동 생성)와 실제 서버를 바꿉니다. 백엔드 없이 화면을 먼저 개발하고, API가 생기면 경로만 맞추면 됩니다.
- **React Query 활용**: 조회 조건을 `queryKey`에 넣어 조건이 바뀌면 자동으로 다시 조회합니다. `staleTime` 30초로 중복 호출을 줄이고, `keepPreviousData`로 페이지 이동 중 표가 깜빡이지 않게 했습니다.
- **공통 컴포넌트**: `SearchForm`, `SalesTable`, `Pagination`, `StatCard`를 재사용 컴포넌트로 분리하고, props를 TypeScript로 정의했습니다. 페이징에는 `aria-label`, `aria-current`로 스크린리더 대응을 넣었습니다.
- **SPA 배포 대응**: `wrangler.jsonc`의 `not_found_handling: "single-page-application"` 설정으로 없는 경로도 `index.html`로 응답해, 상세 화면에서 새로고침해도 404가 나지 않습니다.

## 폴더 구조

```
src/
├── main.tsx              # 진입점: QueryClient, Auth, Router Provider
├── router.tsx            # 라우팅 표 (로그인 가드 + 공통 레이아웃 중첩)
├── index.css             # 전역 스타일, 공통 클래스(.btn .card .table …)
├── api/
│   ├── client.ts         # axios 인스턴스 + 인터셉터 (토큰 첨부, 에러 통일, 401 처리)
│   ├── sales.ts          # API 함수 (mock / 실제 서버 분기)
│   └── mock/data.ts      # 최근 30일 가짜 거래 데이터
├── hooks/useSales.ts     # React Query 훅 (조회 캐싱, 로딩, 에러)
├── auth/                 # 로그인 세션 Context, ProtectedRoute(로그인 가드)
├── layouts/AppLayout.*   # 헤더 + 사이드바 + 본문 (CSS Grid, 모바일 서랍 메뉴)
├── pages/                # 화면 단위 컴포넌트
├── components/           # 재사용 컴포넌트 (SearchForm, SalesTable, Pagination, StatCard)
├── lib/                  # 순수 로직 (부가세 계산, 포맷)
└── types/sales.ts        # API 응답 타입
```

`api/`, `hooks/`, `lib/`, `types/`는 DOM을 쓰지 않는 코드라 React Native 앱과 그대로 공유할 수 있는 계층입니다. `pages/`, `components/`, `layouts/`만 웹 전용입니다.

## 실행

```bash
# Node.js 20.19 이상 (22 LTS 권장)
npm install
npm run dev          # http://localhost:5173
```

| 명령 | 내용 |
|---|---|
| `npm run build` | 타입 검사 + 운영 빌드 (`dist/`) |
| `npm run preview` | 빌드 결과 미리보기 |
| `npm run lint` | oxlint 검사 |
| `npm run deploy` | 빌드 후 Cloudflare Workers 배포 |

### 실제 API 연결

1. `.env.example`을 `.env.local`로 복사하고 `VITE_USE_MOCK=false`로 변경
2. `vite.config.ts`의 `proxy.target`을 백엔드 주소로 변경
3. `api/sales.ts`의 경로(`/sales`, `/sales/:id`, `/sales/summary`, `/auth/login`)를 실제 API에 맞게 수정

## React Native와 웹 대응

| React Native | 이 프로젝트 (React 웹) |
|---|---|
| `<View>`, `<Text>`, `<TextInput>` | `<div>`, `<span>`/`<p>`, `<input>` |
| `StyleSheet.create` | CSS Modules (`*.module.css`), 전역 CSS |
| flex 기본 `column` | flex 기본 **`row`** |
| `FlatList` | `<table>` + 페이징 |
| 화면 스택 전환 | React Router (`/sales/:id`, `useParams`) |
| 로그인, 메인 화면 교체 | `ProtectedRoute`로 URL 단위 가드 |
| Redux + redux-persist(AsyncStorage) | Context + localStorage (서버 데이터는 React Query) |
| 공통 API 함수 | axios 인스턴스 + 인터셉터 |
| `AppRegistry.registerComponent` | `createRoot(...).render()` (react-dom) |
| 앱 재시작 시 상태 복원 | 새로고침 시 상태 사라짐 → URL, localStorage로 복원 |
| 네이티브 화면이라 CORS 없음 | 브라우저 CORS → `vite.config.ts` proxy |

## 현재 한계와 개선 방향

- 데모라 서버는 mock이고, 테스트 계정이 화면에 표시됩니다.
- 토큰을 localStorage에 저장합니다. 실서비스라면 refresh token은 HttpOnly 쿠키에, access token은 메모리에 두고 재발급 흐름을 추가합니다.
- 그리드와 차트는 라이브러리 없이 직접 구현했습니다. 대용량 데이터나 엑셀 다운로드가 필요하면 AG Grid 등으로 교체합니다.
