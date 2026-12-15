import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { fetchSale, fetchSales, fetchSummary } from '@/api/sales'
import type { SalesQuery } from '@/types/sales'

/**
 * React Query 훅: 서버 상태(조회 결과)의 캐싱·로딩·에러·재조회를 맡습니다.
 * Redux 에 서버 데이터를 직접 넣던 방식 대신, 서버 데이터는 여기, UI/세션 상태는 Context·Redux 로 나눕니다.
 * queryKey 에 조회 조건을 넣으면 조건이 바뀔 때마다 자동으로 다시 조회합니다.
 */

export function useSalesList(q: SalesQuery) {
  return useQuery({
    queryKey: ['sales', q],
    queryFn: () => fetchSales(q),
    placeholderData: keepPreviousData, // 페이지 이동 중 이전 목록을 유지 → 표가 깜빡이지 않음
  })
}

export function useSale(id: string | undefined) {
  return useQuery({
    queryKey: ['sale', id],
    queryFn: () => fetchSale(id!),
    enabled: !!id,
  })
}

export function useSalesSummary(date: string) {
  return useQuery({
    queryKey: ['summary', date],
    queryFn: () => fetchSummary(date),
  })
}
