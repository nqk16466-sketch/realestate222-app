import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { properties } from '../data/properties'

// 家賃を「¥128,000」の形式に整える
const formatRent = (rent) =>
  new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }).format(rent)

// 物件一覧画面(ログイン必須)
export default function PropertiesPage() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  // ログアウトしてログイン画面へ戻る
  const handleLogout = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="properties-page">
      <header className="header">
        <h1>不動産管理222</h1>
        <div className="header-right">
          <span className="user-email">{user?.email}</span>
          <button type="button" className="logout-button" onClick={handleLogout}>
            ログアウト
          </button>
        </div>
      </header>

      <main className="content">
        <h2>物件一覧</h2>
        <div className="card-grid">
          {properties.map((property) => (
            <article key={property.id} className="card">
              <h3 className="card-title">{property.name}</h3>
              <p className="card-rent">
                {formatRent(property.rent)}
                <span className="per-month"> / 月</span>
              </p>
              <p className="card-area">{property.area}</p>
            </article>
          ))}
        </div>
      </main>
    </div>
  )
}
