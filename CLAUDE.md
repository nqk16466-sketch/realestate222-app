# CLAUDE.md

このファイルは、このリポジトリで作業する Claude Code 向けのガイドです。

## プロジェクト概要

- プロジェクト名: realestate222-app
- 内容: 不動産関連アプリケーション
- 技術スタック:
  - バックエンド / DB: Supabase(PostgreSQL)
  - フロントエンド: React + Vite(JavaScript)、ルーティングは react-router-dom
- 構成:
  - `src/lib/supabaseClient.js` … Supabase クライアント(接続情報は `.env` から読む)
  - `src/contexts/AuthContext.jsx` … ログイン状態の共有(`useAuth()`)
  - `src/components/ProtectedRoute.jsx` … 未ログイン時のリダイレクト制御
  - `src/pages/` … 画面(ログイン / 会員登録 / 物件一覧)
  - `src/lib/propertiesApi.js` … 物件テーブルの CRUD 関数
  - `src/components/PropertyForm.jsx` … 物件の登録・編集フォーム(共通)
  - `supabase/migrations/` … DB のテーブル定義・RLS ポリシー(SQL)。DB を変更するときは新しい SQL ファイルを追加し、Supabase の SQL Editor で実行する
- コード内のコメントは日本語で書く。
- GitHub: https://github.com/nqk16466-sketch/realestate222-app (public)

## Supabase

- プロジェクト名: realestate222-app(組織「私のプロジェクト」、無料プラン)
- プロジェクトURL: `https://tbotyhfixhoxywlcekyu.supabase.co`
- プロジェクト ref: `tbotyhfixhoxywlcekyu`
- 新しいテーブルは RLS(行レベルセキュリティ)が自動で有効になる設定。テーブルを作るときは必ず RLS ポリシーも定義する。
- 認証: メールプロバイダー(メールアドレス + パスワード)と GitHub プロバイダーを有効化済み。
  - GitHub ログインは GitHub の OAuth App「realestate222-app」を使用(コールバック: `https://tbotyhfixhoxywlcekyu.supabase.co/auth/v1/callback`)。Client secret は Supabase にのみ保存し、リポジトリには置かない。
  - URL Configuration: Site URL = `https://realestate222-app.vercel.app`、Redirect URLs = `https://realestate222-app.vercel.app/**` と `http://localhost:5176/**`。ローカルのポートや公開URLが変わったら Redirect URLs も追加すること。
  - 「メールアドレスの確認(Confirm email)」はオン(2026-12-05〜06 の開発中のみ一時オフにしていたが、2026-12-06 にオンへ戻し済み)。
    メールで会員登録したユーザーは、確認メールのリンクを開くまでログインできない。テスト時は Gmail の `+` 付きアドレスなど、受信できるアドレスを使う。
- キーの扱い:
  - 公開キー(publishable / anon)はフロントエンドで使ってよいが、`.env` に置きコードに直書きしない。
  - **secret / service_role キーとDBパスワードは絶対にコミットしない・フロントエンドで使わない。**

## デプロイ(Vercel)

- 公開URL: https://realestate222-app.vercel.app (Vercel チーム「nagaken」、Hobby プラン)
- GitHub と連携済み。**`main` にプッシュすると自動で本番デプロイされる。**
- 環境変数 `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` を Vercel 側に「設定(Config)」として登録済み。変更したら再デプロイが必要。
- `vercel.json` で全パスを `index.html` に rewrite している(SPA のため。消すと再読み込みで 404 になる)。

## 開発コマンド

```
npm install       # 依存関係のインストール
npm run dev       # 開発サーバー起動(通常 http://localhost:5173。使用中なら 5174 以降。現在の環境では 5176)
npm run build     # 本番用ビルド(dist/ に出力)
npm run preview   # ビルド結果の確認
```

- 初回は `.env.example` をコピーして `.env` を作り、Supabase の URL と Publishable key を設定する。
- テスト・Lint はまだ未導入。

## Git 運用ルール

### 基本方針

- **コードを変更するたびに、コミットして GitHub にプッシュすること。**
  - 1つのまとまった変更(機能追加・バグ修正・リファクタリングなど)が完了したら、その都度 `git add` → `git commit` → `git push` を行う。
  - 変更をローカルに溜め込まず、常にリモートと同期した状態を保つ。
- プッシュ前に、テスト・Lint が用意されている場合は実行し、通ることを確認する。失敗した場合はプッシュせず、ユーザーに報告する。

### コミット

- コミットは小さく、1コミット1目的にする。
- コミットメッセージは日本語で、変更内容が分かるように書く。
  - 例: `物件一覧画面に価格フィルターを追加`
  - 必要に応じて先頭にプレフィックスを付ける: `feat:` / `fix:` / `refactor:` / `docs:` / `style:` / `test:` / `chore:`
- 以下のファイルはコミットしない(`.gitignore` に追加する):
  - `.env` などの秘密情報・APIキーを含むファイル
  - `node_modules/` などの依存パッケージ
  - ビルド成果物、ログ、OS/エディタ固有ファイル
  - `.claude/settings.local.json`

### ブランチ

- `main` ブランチは常に動作する状態を保つ。
- 大きな変更はブランチを切って作業する(例: `feature/xxx`, `fix/xxx`)。
- 強制プッシュ(`git push --force`)や履歴の書き換えは、ユーザーの明示的な指示がない限り行わない。

## コーディング規約

- 既存コードのスタイル・命名規則に合わせる。
- 不要なコメントアウトやデバッグ用コードは残さない。
- 秘密情報はコードに直接書かず、環境変数で扱う。
