import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '@/auth/context'
import styles from './AppLayout.module.css'

const MENUS = [
  { to: '/dashboard', label: '대시보드' },
  { to: '/sales', label: '거래 내역' },
]

/**
 * 1일차: 헤더 + 사이드 메뉴 + 본문 레이아웃.
 * <Outlet /> 자리에 현재 URL 에 맞는 페이지가 들어갑니다 (React Navigation 의 화면 영역과 비슷).
 */
export function AppLayout() {
  const { userName, signOut } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className={styles.shell}>
      <aside className={`${styles.side} ${menuOpen ? styles.sideOpen : ''}`}>
        <div className={styles.logo}>POS 매출 관리</div>
        <nav className={styles.nav}>
          {MENUS.map((m) => (
            <NavLink
              key={m.to}
              to={m.to}
              onClick={() => setMenuOpen(false)} // 모바일: 메뉴를 누르면 서랍 닫기
              className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}
            >
              {m.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      {menuOpen && <div className={styles.backdrop} onClick={() => setMenuOpen(false)} />}

      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <button className={styles.menuButton} aria-label="메뉴 열기" onClick={() => setMenuOpen(true)}>
            ☰
          </button>
          <strong>가맹점 관리자</strong>
        </div>
        <div className={styles.user}>
          <span className={`${styles.userName} muted`}>{userName}님</span>
          <button className="btn" onClick={handleLogout}>
            로그아웃
          </button>
        </div>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
