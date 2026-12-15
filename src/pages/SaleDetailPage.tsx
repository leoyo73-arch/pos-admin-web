import { useNavigate, useParams } from 'react-router-dom'
import { useSale } from '@/hooks/useSales'
import { formatDateTime, formatWon, METHOD_LABEL, STATUS_LABEL } from '@/lib/format'
import { calcSupply, calcVat } from '@/lib/vat'
import styles from './SaleDetailPage.module.css'

/**
 * 2일차: URL 파라미터(/sales/:id) 로 상세 조회.
 * RN 의 navigation.navigate('Detail', { id }) → route.params.id 와 같은 역할을 useParams 가 합니다.
 */
export function SaleDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: sale, isPending, isError, error } = useSale(id)

  return (
    <>
      <div className={styles.head}>
        {/* navigate(-1): 브라우저 뒤로가기와 같음 → 목록의 조회 조건·페이지가 그대로 복원됨 */}
        <button className="btn" onClick={() => navigate(-1)}>
          ← 목록
        </button>
        <h1 className="page-title" style={{ margin: 0 }}>
          거래 상세
        </h1>
      </div>

      {isPending && <div className="state-box">불러오는 중…</div>}
      {isError && <div className="state-box">{error.message}</div>}

      {sale && (
        <div className={styles.grid}>
          <section className="card">
            <h2 className={styles.sectionTitle}>결제 정보</h2>
            <dl className={styles.dl}>
              <dt>거래번호</dt>
              <dd>{sale.id}</dd>
              <dt>승인일시</dt>
              <dd>{formatDateTime(sale.approvedAt)}</dd>
              <dt>승인번호</dt>
              <dd>{sale.approvalNo}</dd>
              <dt>매장</dt>
              <dd>{sale.storeName}</dd>
              <dt>결제수단</dt>
              <dd>
                {METHOD_LABEL[sale.method]}
                {sale.cardCompany && ` · ${sale.cardCompany}`}
              </dd>
              <dt>상태</dt>
              <dd>
                <span className={`badge badge-${sale.status}`}>{STATUS_LABEL[sale.status]}</span>
              </dd>
            </dl>
          </section>

          <section className="card">
            <h2 className={styles.sectionTitle}>품목</h2>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>품목</th>
                    <th className="num">수량</th>
                    <th className="num">단가</th>
                    <th className="num">금액</th>
                  </tr>
                </thead>
                <tbody>
                  {sale.items.map((it, i) => (
                    <tr key={i}>
                      <td>{it.name}</td>
                      <td className="num">{it.qty}</td>
                      <td className="num">{formatWon(it.unitPrice)}</td>
                      <td className="num">{formatWon(it.unitPrice * it.qty)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <dl className={`${styles.dl} ${styles.totals}`}>
              <dt>공급가액</dt>
              <dd>{formatWon(calcSupply(sale.amount))}</dd>
              <dt>부가세</dt>
              <dd>{formatWon(calcVat(sale.amount))}</dd>
              <dt>합계</dt>
              <dd>
                <strong>{formatWon(sale.amount)}</strong>
              </dd>
            </dl>
          </section>
        </div>
      )}
    </>
  )
}
