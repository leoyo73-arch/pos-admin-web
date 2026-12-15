import styles from './StatCard.module.css'

interface Props {
  label: string
  value: string
  sub?: string
}

/** props 만 받아 그리는 "표현용" 컴포넌트: RN 에서 만들던 공통 컴포넌트와 같은 개념 */
export function StatCard({ label, value, sub }: Props) {
  return (
    <div className={`card ${styles.card}`}>
      <span className={styles.label}>{label}</span>
      <strong className={styles.value}>{value}</strong>
      {sub && <span className="muted">{sub}</span>}
    </div>
  )
}
