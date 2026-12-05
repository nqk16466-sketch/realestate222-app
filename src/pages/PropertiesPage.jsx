import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import PropertyForm from '../components/PropertyForm'
import {
  createProperty,
  deleteProperty,
  fetchProperties,
  updateProperty,
} from '../lib/propertiesApi'

// 家賃を「¥128,000」の形式に整える
const formatRent = (rent) =>
  new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }).format(rent)

// 物件一覧画面(ログイン必須)
export default function PropertiesPage() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  // 物件一覧のデータ
  const [properties, setProperties] = useState([])
  // 読み込み中かどうか
  const [loading, setLoading] = useState(true)
  // 一覧の取得・削除で発生したエラー
  const [error, setError] = useState('')
  // 新規登録フォームを表示しているか
  const [showCreateForm, setShowCreateForm] = useState(false)
  // 編集中の物件ID(編集していなければ null)
  const [editingId, setEditingId] = useState(null)

  // 画面を開いたときに物件一覧を取得する(SELECT)
  useEffect(() => {
    let ignore = false
    fetchProperties()
      .then((data) => {
        if (!ignore) setProperties(data)
      })
      .catch((err) => {
        if (!ignore) setError(`物件一覧の取得に失敗しました:${err.message}`)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    // 画面を離れた後に結果が返ってきても反映しないようにする
    return () => {
      ignore = true
    }
  }, [])

  // 新規登録(INSERT):登録した物件を一覧の先頭に追加する
  const handleCreate = async (values) => {
    const created = await createProperty(values)
    setProperties((prev) => [created, ...prev])
    setShowCreateForm(false)
  }

  // 編集(UPDATE):更新した物件で一覧を置き換える
  const handleUpdate = async (id, values) => {
    const updated = await updateProperty(id, values)
    setProperties((prev) => prev.map((p) => (p.id === id ? updated : p)))
    setEditingId(null)
  }

  // 削除(DELETE):確認ダイアログで OK のときだけ削除する
  const handleDelete = async (property) => {
    if (!window.confirm(`「${property.name}」を削除しますか?`)) return
    setError('')
    try {
      await deleteProperty(property.id)
      setProperties((prev) => prev.filter((p) => p.id !== property.id))
    } catch (err) {
      setError(`削除に失敗しました:${err.message}`)
    }
  }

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
        <div className="content-header">
          <h2>物件一覧</h2>
          {!showCreateForm && (
            <button
              type="button"
              className="primary-button"
              onClick={() => setShowCreateForm(true)}
            >
              + 物件を登録
            </button>
          )}
        </div>

        {/* 新規登録フォーム */}
        {showCreateForm && (
          <section className="card form-card">
            <h3 className="card-title">新しい物件を登録</h3>
            <PropertyForm
              submitLabel="登録する"
              onSubmit={handleCreate}
              onCancel={() => setShowCreateForm(false)}
            />
          </section>
        )}

        {error && <p className="error">{error}</p>}

        {loading ? (
          <p className="muted">読み込み中...</p>
        ) : properties.length === 0 ? (
          <p className="muted">
            登録された物件はまだありません。「+ 物件を登録」から追加してください。
          </p>
        ) : (
          <div className="card-grid">
            {properties.map((property) =>
              editingId === property.id ? (
                // 編集中の物件はフォームを表示する
                <article key={property.id} className="card">
                  <h3 className="card-title">物件を編集</h3>
                  <PropertyForm
                    initialValues={property}
                    submitLabel="更新する"
                    onSubmit={(values) => handleUpdate(property.id, values)}
                    onCancel={() => setEditingId(null)}
                  />
                </article>
              ) : (
                // 通常はカードで表示する
                <article key={property.id} className="card">
                  <h3 className="card-title">{property.name}</h3>
                  <p className="card-rent">
                    {formatRent(property.rent)}
                    <span className="per-month"> / 月</span>
                  </p>
                  <p className="card-area">
                    {property.area}・{property.layout}
                  </p>
                  <div className="card-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => setEditingId(property.id)}
                    >
                      編集
                    </button>
                    <button
                      type="button"
                      className="danger-button"
                      onClick={() => handleDelete(property)}
                    >
                      削除
                    </button>
                  </div>
                </article>
              )
            )}
          </div>
        )}
      </main>
    </div>
  )
}
