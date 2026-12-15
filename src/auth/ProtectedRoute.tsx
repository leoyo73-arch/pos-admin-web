import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './context'

/**
 * 로그인 가드. 로그인하지 않았으면 /login 으로 보내고, 로그인 후 원래 가려던 주소로 돌아오게 합니다.
 * RN 에서는 "로그인 스택 / 메인 스택"을 바꿔 끼웠다면, 웹은 URL 단위로 막는다는 점이 다릅니다.
 * (사용자가 주소창에 /sales 를 직접 칠 수 있기 때문)
 */
export function ProtectedRoute() {
  const { isLoggedIn } = useAuth()
  const location = useLocation()

  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }
  return <Outlet />
}
