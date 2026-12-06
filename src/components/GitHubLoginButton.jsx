import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

// 「GitHubでログイン」ボタン(ログイン画面・会員登録画面で共通利用)
// GitHub で初めてログインした場合は、そのまま会員登録も行われる
export default function GitHubLoginButton() {
  const { signInWithGitHub } = useAuth()
  const [error, setError] = useState('')
  const [redirecting, setRedirecting] = useState(false)

  const handleClick = async () => {
    setError('')
    setRedirecting(true)
    // 成功すると GitHub の認証画面へ移動するため、この後の処理は失敗時のみ実行される
    const { error } = await signInWithGitHub()
    if (error) {
      setError(`GitHub ログインを開始できませんでした:${error.message}`)
      setRedirecting(false)
    }
  }

  return (
    <>
      <div className="divider">または</div>
      <button
        type="button"
        className="github-button"
        onClick={handleClick}
        disabled={redirecting}
      >
        {redirecting ? 'GitHub へ移動中...' : 'GitHub でログイン'}
      </button>
      {error && <p className="error">{error}</p>}
    </>
  )
}
