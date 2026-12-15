import axios, { AxiosError } from 'axios'
import type { ApiError } from '@/types/sales'

export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

export const TOKEN_KEY = 'pos-admin.token'

/**
 * 공통 axios 인스턴스.
 * IBK BOX 의 Axios(url, params) 함수와 같은 역할을 인스턴스 + 인터셉터로 나눈 형태입니다.
 *  - 요청 인터셉터: 토큰 헤더 자동 첨부 (RN에서는 Redux에 둔 토큰을 매번 넘겼다면, 웹은 보통 여기서 처리)
 *  - 응답 인터셉터: 에러를 { status, message } 하나의 모양으로 통일
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  // 웹은 AsyncStorage 대신 localStorage(동기 API) 를 씁니다
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (error: AxiosError<{ message?: string }>) => {
    const normalized: ApiError = error.response
      ? { status: error.response.status, message: error.response.data?.message ?? '서버 오류가 발생했습니다.' }
      : { status: 0, message: error.message || '네트워크 오류가 발생했습니다.' }

    if (normalized.status === 401) {
      // 인증 만료: AuthContext 가 이 이벤트를 듣고 로그아웃 처리
      window.dispatchEvent(new Event('auth:expired'))
    }
    // 운영 빌드에서는 응답 전체를 콘솔에 남기지 않습니다 (금융 서비스 기본)
    if (import.meta.env.DEV) console.warn('[api]', normalized)
    return Promise.reject(normalized)
  },
)

/** mock 응답에 네트워크 지연을 흉내 냄 → 로딩 UI 확인용 */
export const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms))
