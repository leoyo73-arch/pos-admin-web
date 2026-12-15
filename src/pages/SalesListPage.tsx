import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSalesList } from '@/hooks/useSales'
import { SearchForm, type SearchValues } from '@/components/SearchForm'
import { SalesTable } from '@/components/SalesTable'
import { Pagination } from '@/components/Pagination'
import { formatWon, toDateInput } from '@/lib/format'
import type { PaymentMethod, SaleStatus, SalesQuery } from '@/types/sales'

const PAGE_SIZE = 15

function defaultRange() {
  const to = new Date()
  const from = new Date()
  from.setDate(to.getDate() - 6)
  return { from: toDateInput(from), to: toDateInput(to) }
}

/**
 * 3일차: 거래 목록 = 조회 조건 폼 + 표 + 페이징.
 *
 * 핵심 포인트: 조회 조건을 useState 가 아니라 "URL 쿼리스트링"에 둡니다.
 *   /sales?from=2026-12-08&to=2026-12-14&method=CARD&page=2
 * → 새로고침해도 유지, 주소를 복사해 동료에게 보내면 같은 화면, 뒤로가기로 이전 조건 복귀.
 * RN 앱에는 없는, 웹에서 가장 중요한 차이 중 하나입니다.
 */
export function SalesListPage() {
  const [params, setParams] = useSearchParams()
  const key = params.toString()

  // URL → 조회 조건 (key 가 같으면 같은 객체를 재사용해 불필요한 재렌더/폼 리셋 방지)
  const query = useMemo<SalesQuery>(() => {
    const params = new URLSearchParams(key)
    const d = defaultRange()
    return {
      from: params.get('from') ?? d.from,
      to: params.get('to') ?? d.to,
      method: (params.get('method') ?? '') as PaymentMethod | '',
      status: (params.get('status') ?? '') as SaleStatus | '',
      keyword: params.get('keyword') ?? '',
      page: Math.max(1, Number(params.get('page')) || 1),
      size: PAGE_SIZE,
    }
  }, [key])

  const formValues = useMemo<SearchValues>(
    () => ({
      from: query.from,
      to: query.to,
      method: query.method ?? '',
      status: query.status ?? '',
      keyword: query.keyword ?? '',
    }),
    [query],
  )

  const { data, isPending, isError, error, isFetching } = useSalesList(query)

  // 조회 조건 → URL (빈 값은 주소에서 생략)
  const handleSearch = (v: SearchValues) => {
    const next = new URLSearchParams()
    Object.entries(v).forEach(([k, val]) => val && next.set(k, String(val)))
    next.set('page', '1')
    setParams(next)
  }

  const handlePage = (page: number) => {
    const next = new URLSearchParams(params)
    next.set('page', String(page))
    setParams(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const pageTotal = data?.items.reduce((sum, s) => sum + (s.status === 'CANCELED' ? 0 : s.amount), 0) ?? 0

  return (
    <>
      <h1 className="page-title">거래 내역</h1>
      <SearchForm values={formValues} onSearch={handleSearch} onReset={() => setParams({})} />

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, gap: 8, flexWrap: 'wrap' }}>
          <span>
            총 <strong>{data?.totalCount.toLocaleString() ?? '-'}</strong>건
            {isFetching && !isPending && <span className="muted"> · 갱신 중…</span>}
          </span>
          <span className="muted">이 페이지 승인 합계 {formatWon(pageTotal)}</span>
        </div>

        {isPending && <div className="state-box">불러오는 중…</div>}
        {isError && <div className="state-box">{error.message}</div>}
        {data && (
          <>
            <SalesTable rows={data.items} />
            {data.totalCount > 0 && (
              <Pagination page={data.page} totalPages={data.totalPages} onChange={handlePage} />
            )}
          </>
        )}
      </div>
    </>
  )
}
