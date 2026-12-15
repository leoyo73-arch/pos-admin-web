import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ProtectedRoute } from '@/auth/ProtectedRoute'
import { AppLayout } from '@/layouts/AppLayout'
import { LoginPage } from '@/pages/LoginPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { SalesListPage } from '@/pages/SalesListPage'
import { SaleDetailPage } from '@/pages/SaleDetailPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

/**
 * 2일차: 라우팅 표.
 *   /login                  로그인 (공개)
 *   /dashboard              대시보드   ┐
 *   /sales                  거래 목록  ├ ProtectedRoute(로그인 가드) → AppLayout(헤더·사이드바) 안에 표시
 *   /sales/:id              거래 상세  ┘
 *
 * RN 의 Stack.Navigator 와 달리 "URL 이 곧 화면 주소"이고, 중첩 라우트로 레이아웃을 공유합니다.
 */
export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: '/', element: <Navigate to="/dashboard" replace /> },
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/sales', element: <SalesListPage /> },
          { path: '/sales/:id', element: <SaleDetailPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
