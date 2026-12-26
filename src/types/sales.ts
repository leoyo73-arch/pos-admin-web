// 서버 응답 타입. 웹과 앱(RN)이 같은 API를 쓴다면 이 파일이 모노레포의 packages/types 로 빠지는 대상입니다.

export type PaymentMethod = 'CARD' | 'CASH' | 'QR' | 'NFC'
export type SaleStatus = 'APPROVED' | 'CANCELED' | 'PARTIAL_REFUND'

export interface Sale {
  id: string
  approvedAt: string // ISO 문자열 (예: 2026-12-14T13:05:00)
  storeName: string
  method: PaymentMethod
  status: SaleStatus
  amount: number // 부가세 포함 결제 금액(원)
  cardCompany?: string
  approvalNo: string
  items: SaleItem[]
}

export interface SaleItem {
  name: string
  qty: number
  unitPrice: number
}

export interface SalesQuery {
  from: string // yyyy-MM-dd
  to: string // yyyy-MM-dd
  method?: PaymentMethod | ''
  status?: SaleStatus | ''
  keyword?: string
  page: number // 1부터 시작
  size: number
}

export interface PageResult<T> {
  items: T[]
  page: number
  size: number
  totalCount: number
  totalPages: number
}

export interface SalesSummary {
  date: string
  totalAmount: number
  supplyAmount: number
  vatAmount: number
  count: number
  canceledCount: number
  byMethod: Record<PaymentMethod, number>
}

// 서버·네트워크 에러를 한 가지 모양으로 통일 (화면에서는 status, message 만 보면 됨)
export interface ApiError {
  status: number
  message: string
}
