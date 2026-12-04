import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { GuestRoute, ProtectedRoute } from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import SignUpPage from './pages/SignUpPage'
import PropertiesPage from './pages/PropertiesPage'

// 画面の切り替え(ルーティング)を定義する
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* 未ログインのユーザー向けの画面 */}
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />
          </Route>

          {/* ログインが必要な画面 */}
          <Route element={<ProtectedRoute />}>
            <Route path="/properties" element={<PropertiesPage />} />
          </Route>

          {/* それ以外の URL は物件一覧へ(未ログインならさらにログイン画面へ) */}
          <Route path="*" element={<Navigate to="/properties" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
