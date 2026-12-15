import { useNavigate } from 'react-router-dom'
import { formatDateTime, formatWon, METHOD_LABEL, STATUS_LABEL } from '@/lib/format'
import { calcVat } from '@/lib/vat'
import type { Sale } from '@/types/sales'

/**
 * 3일차: 거래 목록 표. 웹은 <table> 로 그립니다 (RN 의 FlatList 대신).
 * 실무에서는 정렬·고정 열·엑셀 다운로드가 필요해지면 AG Grid / RealGrid / IBSheet / TanStack Table 로 바꿉니다.
 */
export function SalesTable({ rows }: { rows: Sale[] }) {
  const navigate = useNavigate()

  if (rows.length === 0) return <div className="state-box">조회된 거래가 없습니다.</div>

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>승인일시</th>
            <th>거래번호</th>
            <th>매장</th>
            <th>결제수단</th>
            <th>상태</th>
            <th className="num">결제금액</th>
            <th className="num">부가세</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((s) => (
            <tr key={s.id} onClick={() => navigate(`/sales/${s.id}`)}>
              <td>{formatDateTime(s.approvedAt)}</td>
              <td>{s.id}</td>
              <td>{s.storeName}</td>
              <td>
                {METHOD_LABEL[s.method]}
                {s.cardCompany && <span className="muted"> · {s.cardCompany}</span>}
              </td>
              <td>
                <span className={`badge badge-${s.status}`}>{STATUS_LABEL[s.status]}</span>
              </td>
              <td className="num">{formatWon(s.amount)}</td>
              <td className="num muted">{formatWon(calcVat(s.amount))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
