import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

// ログイン済みのユーザーだけが見られる画面を守るコンポーネント
export function ProtectedRoute() {
  const { session, loading } = useAuth()

  // ログイン状態を確認中は何も表示しない(一瞬ログイン画面に飛ぶのを防ぐ)
  if (loading) return <p className="center-message">読み込み中...</p>

  // 未ログインならログイン画面へリダイレクト
  if (!session) return <Navigate to="/login" replace />

  return <Outlet />
}

// ログイン済みのユーザーがログイン・会員登録画面を開いたときは物件一覧へ移動させる
export function GuestRoute() {
  const { session, loading } = useAuth()

  if (loading) return <p className="center-message">読み込み中...</p>
  if (session) return <Navigate to="/properties" replace />

  return <Outlet />
}
