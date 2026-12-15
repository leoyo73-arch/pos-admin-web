import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router-dom'
import { AuthProvider } from '@/auth/AuthProvider'
import { router } from '@/router'
import './index.css'

/**
 * 앱 진입점. IBK BOX 의 src/main/App.js 에서
 *   <Provider store={store}><PersistGate>…</PersistGate></Provider>
 * 로 감싸던 것처럼, 여기서는 Provider 들로 앱 전체를 감쌉니다.
 *   QueryClientProvider → 서버 데이터 캐시
 *   AuthProvider        → 로그인 세션
 *   RouterProvider      → URL 에 맞는 화면
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000, // 30초 동안은 같은 조회를 다시 요청하지 않음
      retry: 1,
      refetchOnWindowFocus: false, // 업무 화면에서는 탭 전환 시 자동 재조회를 끄는 경우가 많음
    },
  },
})

// react-dom 의 createRoot: 브라우저 DOM 의 #root 에 React 를 그림 (RN 의 AppRegistry.registerComponent 자리)
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
)
