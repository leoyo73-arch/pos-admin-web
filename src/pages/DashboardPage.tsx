import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSalesList, useSalesSummary } from '@/hooks/useSales'
import { StatCard } from '@/components/StatCard'
import { formatDateTime, formatWon, METHOD_LABEL, STATUS_LABEL, toDateInput } from '@/lib/format'
import type { PaymentMethod } from '@/types/sales'
import styles from './DashboardPage.module.css'

/**
 * 3일차: React Query 로 요약·최근 거래를 조회하는 대시보드.
 * 날짜를 바꾸면 queryKey 가 바뀌어 자동 재조회되고, 이미 본 날짜는 캐시에서 바로 보여줍니다.
 */
export function DashboardPage() {
  const [today] = useState(() => toDateInput(new Date()))
  const [date, setDate] = useState(today)
  const summary = useSalesSummary(date)
  const recent = useSalesList({ from: date, to: date, page: 1, size: 5 })

  return (
    <>
      <div className={styles.head}>
        <h1 className="page-title">대시보드</h1>
        <input
          className="input"
          type="date"
          value={date}
          max={today}
          onChange={(e) => e.target.value && setDate(e.target.value)}
        />
      </div>

      {summary.isPending && <div className="state-box">불러오는 중…</div>}
      {summary.isError && <div className="state-box">{summary.error.message}</div>}

      {summary.data && (
        <>
          {/* CSS Grid: 화면 너비에 맞춰 카드 개수가 자동으로 줄바꿈 */}
          <section className={styles.stats}>
            <StatCard label="매출 합계" value={formatWon(summary.data.totalAmount)} sub={`승인 ${summary.data.count}건`} />
            <StatCard label="공급가액" value={formatWon(summary.data.supplyAmount)} />
            <StatCard label="부가세" value={formatWon(summary.data.vatAmount)} sub="합계 ÷ 11, 원 미만 절사" />
            <StatCard label="취소" value={`${summary.data.canceledCount}건`} />
          </section>

          <section className={styles.row}>
            <div className="card">
              <h2 className={styles.sectionTitle}>결제수단별 매출</h2>
              <MethodBars byMethod={summary.data.byMethod} total={summary.data.totalAmount} />
            </div>

            <div className="card">
              <div className={styles.sectionHead}>
                <h2 className={styles.sectionTitle}>최근 거래</h2>
                <Link to={`/sales?from=${date}&to=${date}`}>전체 보기 →</Link>
              </div>
              {recent.data?.items.length === 0 && <div className="state-box">거래가 없습니다.</div>}
              <ul className={styles.recent}>
                {recent.data?.items.map((s) => (
                  <li key={s.id}>
                    <Link to={`/sales/${s.id}`} className={styles.recentItem}>
                      <span>
                        {formatDateTime(s.approvedAt).slice(11)} · {METHOD_LABEL[s.method]}
                        <span className={`badge badge-${s.status} ${styles.badge}`}>{STATUS_LABEL[s.status]}</span>
                      </span>
                      <strong>{formatWon(s.amount)}</strong>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </>
      )}
    </>
  )
}

/** 차트 라이브러리 없이 div 너비(%)로 그린 막대 그래프 */
function MethodBars({ byMethod, total }: { byMethod: Record<PaymentMethod, number>; total: number }) {
  return (
    <ul className={styles.bars}>
      {(Object.keys(byMethod) as PaymentMethod[]).map((m) => {
        const pct = total ? Math.round((byMethod[m] / total) * 100) : 0
        return (
          <li key={m}>
            <div className={styles.barLabel}>
              <span>{METHOD_LABEL[m]}</span>
              <span className="muted">
                {formatWon(byMethod[m])} ({pct}%)
              </span>
            </div>
            <div className={styles.track}>
              <div className={styles.fill} style={{ width: `${pct}%` }} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
