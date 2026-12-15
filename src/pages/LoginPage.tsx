import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { login } from '@/api/sales'
import { useAuth } from '@/auth/context'
import type { ApiError } from '@/types/sales'
import styles from './LoginPage.module.css'

// 입력 규칙을 스키마로 선언 → 검사 로직과 화면 분리
const schema = z.object({
  userId: z.string().trim().min(1, '아이디를 입력하세요.'),
  password: z.string().min(4, '비밀번호는 4자 이상입니다.'),
})
type LoginForm = z.infer<typeof schema>

/**
 * 2일차: 로그인 화면.
 * - react-hook-form: <input> 값과 검증 상태를 관리 (RN 의 TextInput + useState 를 여러 개 두던 것을 한 번에)
 * - useMutation: "서버에 무언가를 보내는" 요청 (조회는 useQuery, 변경은 useMutation)
 */
export function LoginPage() {
  const { isLoggedIn, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard'

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({ resolver: zodResolver(schema), defaultValues: { userId: 'admin', password: '' } })

  const mutation = useMutation<{ token: string; name: string }, ApiError, LoginForm>({
    mutationFn: ({ userId, password }) => login(userId, password),
    onSuccess: ({ token, name }) => {
      signIn(token, name)
      navigate(from, { replace: true }) // 로그인 전에 가려던 주소로 복귀 (예: /sales?page=3)
    },
  })

  // 이미 로그인 상태면 (로그인 직후 포함) 원래 가려던 주소로
  if (isLoggedIn) return <Navigate to={from} replace />

  return (
    <div className={styles.wrap}>
      {/* <form> + onSubmit: 엔터 키 제출이 자동으로 됨 (RN 에는 없는 웹 기본 동작) */}
      <form className={`card ${styles.box}`} onSubmit={handleSubmit((v) => mutation.mutate(v))} noValidate>
        <h1 className={styles.title}>POS 매출 관리자</h1>
        <p className="muted">테스트 계정: admin / 1234</p>

        <label className={styles.field}>
          <span>아이디</span>
          <input className="input" autoComplete="username" {...register('userId')} />
          {errors.userId && <span className="field-error">{errors.userId.message}</span>}
        </label>

        <label className={styles.field}>
          <span>비밀번호</span>
          <input className="input" type="password" autoComplete="current-password" {...register('password')} />
          {errors.password && <span className="field-error">{errors.password.message}</span>}
        </label>

        {mutation.isError && <p className="field-error">{mutation.error.message}</p>}

        <button className="btn btn-primary" type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? '로그인 중…' : '로그인'}
        </button>
      </form>
    </div>
  )
}
