import type { PaymentMethod, Sale, SaleItem, SaleStatus } from '@/types/sales'
import { toDateInput } from '@/lib/format'

// 매번 같은 데이터가 나오도록 시드 고정 난수
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

const MENU: Array<[string, number]> = [
  ['아메리카노', 4500],
  ['카페라떼', 5000],
  ['바닐라라떼', 5500],
  ['자몽에이드', 6000],
  ['치즈케이크', 6500],
  ['크로와상', 4000],
  ['샌드위치', 7500],
]
const STORES = ['강남점', '판교점', '여의도점']
const CARDS = ['IBK기업', '신한', '국민', '삼성', '현대', '롯데']
const METHODS: PaymentMethod[] = ['CARD', 'CARD', 'CARD', 'CARD', 'QR', 'NFC', 'CASH']

function makeSales(days = 30): Sale[] {
  const rand = seeded(20261214)
  const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)]
  const today = new Date()
  const list: Sale[] = []

  for (let d = 0; d < days; d++) {
    const date = new Date(today)
    date.setDate(today.getDate() - d)
    const count = 25 + Math.floor(rand() * 20)

    for (let i = 0; i < count; i++) {
      const hour = 8 + Math.floor(rand() * 13)
      const minute = Math.floor(rand() * 60)
      // 같은 메뉴가 두 번 뽑히면 수량을 합침
      const items: SaleItem[] = []
      for (let k = 0, n = 1 + Math.floor(rand() * 3); k < n; k++) {
        const [name, unitPrice] = pick(MENU)
        const qty = 1 + Math.floor(rand() * 2)
        const same = items.find((it) => it.name === name)
        if (same) same.qty += qty
        else items.push({ name, unitPrice, qty })
      }
      const amount = items.reduce((sum, it) => sum + it.unitPrice * it.qty, 0)
      const method = pick(METHODS)
      const r = rand()
      const status: SaleStatus = r < 0.06 ? 'CANCELED' : r < 0.08 ? 'PARTIAL_REFUND' : 'APPROVED'

      list.push({
        id: `S${toDateInput(date).replaceAll('-', '')}${String(i + 1).padStart(4, '0')}`,
        approvedAt: `${toDateInput(date)}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00`,
        storeName: pick(STORES),
        method,
        status,
        amount,
        cardCompany: method === 'CARD' ? pick(CARDS) : undefined,
        approvalNo: String(10000000 + Math.floor(rand() * 89999999)),
        items,
      })
    }
  }
  return list.sort((a, b) => b.approvedAt.localeCompare(a.approvedAt))
}

export const MOCK_SALES = makeSales()
