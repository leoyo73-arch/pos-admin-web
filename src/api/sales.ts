import { api, delay, USE_MOCK } from './client'
import { MOCK_SALES } from './mock/data'
import { calcSupply, calcVat } from '@/lib/vat'
import type { ApiError, PageResult, PaymentMethod, Sale, SalesQuery, SalesSummary } from '@/types/sales'

/**
 * API 레이어: "무엇을 어디서 가져오는지"만 압니다. 화면(React)과 분리되어 있어
 * 웹/앱 공용 패키지로 옮기기 쉬운 부분입니다.
 * USE_MOCK=true 면 가짜 데이터, false 면 실제 서버를 호출합니다.
 */

export async function fetchSales(q: SalesQuery): Promise<PageResult<Sale>> {
  if (!USE_MOCK) {
    const { data } = await api.get<PageResult<Sale>>('/sales', { params: q })
    return data
  }

  await delay()
  const keyword = q.keyword?.trim()
  const filtered = MOCK_SALES.filter((s) => {
    const day = s.approvedAt.slice(0, 10)
    if (day < q.from || day > q.to) return false
    if (q.method && s.method !== q.method) return false
    if (q.status && s.status !== q.status) return false
    if (keyword && !(s.approvalNo.includes(keyword) || s.id.includes(keyword) || s.storeName.includes(keyword)))
      return false
    return true
  })
  const start = (q.page - 1) * q.size
  return {
    items: filtered.slice(start, start + q.size),
    page: q.page,
    size: q.size,
    totalCount: filtered.length,
    totalPages: Math.max(1, Math.ceil(filtered.length / q.size)),
  }
}

export async function fetchSale(id: string): Promise<Sale> {
  if (!USE_MOCK) {
    const { data } = await api.get<Sale>(`/sales/${id}`)
    return data
  }

  await delay(250)
  const found = MOCK_SALES.find((s) => s.id === id)
  if (!found) throw { status: 404, message: '거래를 찾을 수 없습니다.' } satisfies ApiError
  return found
}

export async function fetchSummary(date: string): Promise<SalesSummary> {
  if (!USE_MOCK) {
    const { data } = await api.get<SalesSummary>('/sales/summary', { params: { date } })
    return data
  }

  await delay(300)
  const day = MOCK_SALES.filter((s) => s.approvedAt.startsWith(date))
  const approved = day.filter((s) => s.status !== 'CANCELED')
  const totalAmount = approved.reduce((sum, s) => sum + s.amount, 0)
  const byMethod: Record<PaymentMethod, number> = { CARD: 0, CASH: 0, QR: 0, NFC: 0 }
  approved.forEach((s) => (byMethod[s.method] += s.amount))

  return {
    date,
    totalAmount,
    supplyAmount: calcSupply(totalAmount),
    vatAmount: calcVat(totalAmount),
    count: approved.length,
    canceledCount: day.length - approved.length,
    byMethod,
  }
}

/** 로그인. mock 에서는 아이디 admin / 비밀번호 1234 */
export async function login(userId: string, password: string): Promise<{ token: string; name: string }> {
  if (!USE_MOCK) {
    const { data } = await api.post<{ token: string; name: string }>('/auth/login', { userId, password })
    return data
  }

  await delay(500)
  if (userId === 'admin' && password === '1234') return { token: 'mock-token', name: '관리자' }
  throw { status: 401, message: '아이디 또는 비밀번호가 올바르지 않습니다.' } satisfies ApiError
}
