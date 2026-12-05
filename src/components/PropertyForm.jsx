import { useState } from 'react'

// 入力欄の初期値(新規登録時は空)
const EMPTY = { name: '', rent: '', area: '', layout: '' }

// 物件の登録・編集で共通して使うフォーム
// - initialValues があれば編集モード、なければ新規登録モード
// - onSubmit には入力値を渡す(保存処理は呼び出し元で行う)
export default function PropertyForm({ initialValues, onSubmit, onCancel, submitLabel }) {
  const [values, setValues] = useState(
    initialValues
      ? {
          name: initialValues.name,
          rent: String(initialValues.rent),
          area: initialValues.area,
          layout: initialValues.layout,
        }
      : EMPTY
  )
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // 入力値を更新する
  const handleChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value })
  }

  // 送信時の処理
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // 家賃は 0 以上の整数のみ受け付ける
    const rent = Number(values.rent)
    if (!Number.isInteger(rent) || rent < 0) {
      setError('家賃は 0 以上の整数(円)で入力してください。')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        name: values.name.trim(),
        rent,
        area: values.area.trim(),
        layout: values.layout.trim(),
      })
      // 新規登録の場合は、保存後にフォームを空に戻す
      if (!initialValues) setValues(EMPTY)
    } catch (err) {
      setError(`保存に失敗しました:${err.message}`)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="property-form" onSubmit={handleSubmit}>
      <label>
        物件名
        <input name="name" value={values.name} onChange={handleChange} maxLength={100} required />
      </label>
      <label>
        家賃(円)
        <input
          name="rent"
          type="number"
          min="0"
          step="1"
          inputMode="numeric"
          value={values.rent}
          onChange={handleChange}
          required
        />
      </label>
      <label>
        エリア名
        <input name="area" value={values.area} onChange={handleChange} maxLength={100} required />
      </label>
      <label>
        間取り
        <input
          name="layout"
          value={values.layout}
          onChange={handleChange}
          placeholder="例:1LDK"
          maxLength={20}
          required
        />
      </label>

      {error && <p className="error">{error}</p>}

      <div className="form-actions">
        <button type="submit" className="primary-button" disabled={submitting}>
          {submitting ? '保存中...' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="secondary-button" onClick={onCancel} disabled={submitting}>
            キャンセル
          </button>
        )}
      </div>
    </form>
  )
}
