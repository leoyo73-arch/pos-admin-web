import { createContext, useContext } from 'react'

export interface AuthState {
  token: string | null
  userName: string | null
  isLoggedIn: boolean
  signIn: (token: string, userName: string) => void
  signOut: () => void
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth 는 <AuthProvider> 안에서만 사용할 수 있습니다.')
  return ctx
}
