import type { PaymentMethod, SaleStatus } from '@/types/sales'

const won = new Intl.NumberFormat('ko-KR')

export const formatWon = (n: number) => `${won.format(n)}원`

export const formatDateTime = (iso: string) => iso.replace('T', ' ').slice(0, 16)

/** Date → yyyy-MM-dd (input[type=date] 값 형식) */
export function toDateInput(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export const METHOD_LABEL: Record<PaymentMethod, string> = {
  CARD: '카드',
  CASH: '현금',
  QR: 'QR',
  NFC: 'NFC',
}

export const STATUS_LABEL: Record<SaleStatus, string> = {
  APPROVED: '승인',
  CANCELED: '취소',
  PARTIAL_REFUND: '부분환불',
}
