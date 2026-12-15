import styles from './Pagination.module.css'

interface Props {
  page: number
  totalPages: number
  onChange: (page: number) => void
}

/** 페이지 번호 10개 단위 묶음 페이징 (국내 업무 화면에서 흔한 형태) */
export function Pagination({ page, totalPages, onChange }: Props) {
  const groupSize = 10
  const start = Math.floor((page - 1) / groupSize) * groupSize + 1
  const end = Math.min(start + groupSize - 1, totalPages)
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i)

  return (
    <nav className={styles.pager} aria-label="페이지 이동">
      <button className="btn" disabled={page === 1} onClick={() => onChange(1)} aria-label="첫 페이지">
        «
      </button>
      <button className="btn" disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="이전 페이지">
        ‹
      </button>
      {pages.map((p) => (
        <button
          key={p}
          className={`btn ${p === page ? 'btn-primary' : ''}`}
          aria-current={p === page ? 'page' : undefined}
          onClick={() => onChange(p)}
        >
          {p}
        </button>
      ))}
      <button className="btn" disabled={page >= totalPages} onClick={() => onChange(page + 1)} aria-label="다음 페이지">
        ›
      </button>
      <button className="btn" disabled={page >= totalPages} onClick={() => onChange(totalPages)} aria-label="마지막 페이지">
        »
      </button>
    </nav>
  )
}
