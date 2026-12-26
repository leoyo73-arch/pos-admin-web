import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { TOKEN_KEY } from '@/api/client'
import { AuthContext, type AuthState } from './context'

const NAME_KEY = 'pos-admin.userName'

/**
 * 로그인 세션 상태. 전역 상태가 토큰과 사용자 이름뿐이라 Redux 대신 Context + localStorage 로 가볍게 처리합니다.
 * (서버 데이터는 React Query 가 맡으므로 전역 상태가 작음. 규모가 커지면 Redux Toolkit 이나 Zustand 로 교체)
 * 웹은 새로고침하면 메모리 상태가 모두 사라지므로, 토큰을 localStorage 에서 다시 읽어 복원합니다.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [userName, setUserName] = useState<string | null>(() => localStorage.getItem(NAME_KEY))

  const signIn = useCallback((newToken: string, name: string) => {
    localStorage.setItem(TOKEN_KEY, newToken)
    localStorage.setItem(NAME_KEY, name)
    setToken(newToken)
    setUserName(name)
  }, [])

  const signOut = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(NAME_KEY)
    setToken(null)
    setUserName(null)
    queryClient.clear() // 다른 계정으로 로그인할 때 이전 조회 결과가 보이지 않도록
  }, [queryClient])

  // api/client.ts 가 401 을 받으면 보내는 이벤트
  useEffect(() => {
    window.addEventListener('auth:expired', signOut)
    return () => window.removeEventListener('auth:expired', signOut)
  }, [signOut])

  const value = useMemo<AuthState>(
    () => ({ token, userName, isLoggedIn: !!token, signIn, signOut }),
    [token, userName, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
