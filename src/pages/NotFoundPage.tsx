import { Link } from 'react-router-dom'

/** 없는 주소로 들어왔을 때 (웹은 사용자가 주소를 직접 입력할 수 있으므로 필요) */
export function NotFoundPage() {
  return (
    <div className="state-box">
      <h1 className="page-title">페이지를 찾을 수 없습니다</h1>
      <Link to="/dashboard">대시보드로 이동</Link>
    </div>
  )
}
