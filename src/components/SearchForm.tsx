import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { METHOD_LABEL, STATUS_LABEL } from '@/lib/format'
import styles from './SearchForm.module.css'

// 조회 조건 검사 규칙: 시작일 ≤ 종료일, 최대 31일
const schema = z
  .object({
    from: z.string().min(1, '시작일을 선택하세요.'),
    to: z.string().min(1, '종료일을 선택하세요.'),
    method: z.enum(['', 'CARD', 'CASH', 'QR', 'NFC']),
    status: z.enum(['', 'APPROVED', 'CANCELED', 'PARTIAL_REFUND']),
    keyword: z.string().trim().max(30, '30자 이내로 입력하세요.'),
  })
  .refine((v) => v.from <= v.to, { message: '시작일이 종료일보다 늦습니다.', path: ['to'] })
  .refine((v) => (new Date(v.to).getTime() - new Date(v.from).getTime()) / 86_400_000 <= 31, {
    message: '조회 기간은 최대 31일입니다.',
    path: ['to'],
  })

export type SearchValues = z.infer<typeof schema>

interface Props {
  values: SearchValues // 현재 URL 의 조건 (초기값 / 뒤로가기 시 동기화용)
  onSearch: (v: SearchValues) => void
  onReset: () => void
}

/**
 * 3일차: 조회 조건 폼. 업무 화면의 "조회 조건 → 검색 → 표" 흐름의 첫 단계입니다.
 * 폼은 입력값만 관리하고, 검색 실행은 부모(onSearch)에게 맡깁니다.
 */
export function SearchForm({ values, onSearch, onReset }: Props) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SearchValues>({ resolver: zodResolver(schema), defaultValues: values })

  // 브라우저 뒤로가기/앞으로가기로 URL 이 바뀌면 폼 값도 맞춰 줌
  useEffect(() => reset(values), [values, reset])

  return (
    <form className={`card ${styles.form}`} onSubmit={handleSubmit(onSearch)} noValidate>
      <div className={styles.field}>
        <label htmlFor="from">기간</label>
        <div className={styles.range}>
          <input id="from" className="input" type="date" {...register('from')} />
          <span>~</span>
          <input className="input" type="date" aria-label="종료일" {...register('to')} />
        </div>
        {(errors.from || errors.to) && <span className="field-error">{errors.from?.message ?? errors.to?.message}</span>}
      </div>

      <div className={styles.field}>
        <label htmlFor="method">결제수단</label>
        <select id="method" className="select" {...register('method')}>
          <option value="">전체</option>
          {Object.entries(METHOD_LABEL).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.field}>
        <label htmlFor="status">상태</label>
        <select id="status" className="select" {...register('status')}>
          <option value="">전체</option>
          {Object.entries(STATUS_LABEL).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.field}>
        <label htmlFor="keyword">검색어</label>
        <input id="keyword" className="input" placeholder="승인번호·거래번호·매장" {...register('keyword')} />
        {errors.keyword && <span className="field-error">{errors.keyword.message}</span>}
      </div>

      <div className={styles.actions}>
        <button type="button" className="btn" onClick={onReset}>
          초기화
        </button>
        <button type="submit" className="btn btn-primary">
          조회
        </button>
      </div>
    </form>
  )
}
