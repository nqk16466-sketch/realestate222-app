import { supabase } from './supabaseClient'

// 物件テーブル(properties)を操作する関数をまとめたファイル
// ※ 誰の物件を操作できるかは Supabase 側の RLS ポリシーで制限されている

// 取得する列(必要な列だけを指定する)
const COLUMNS = 'id, name, rent, area, layout, created_at, updated_at'

// エラーがあれば例外にして呼び出し元へ伝える
function unwrap({ data, error }) {
  if (error) throw error
  return data
}

// 一覧取得(SELECT):新しく登録した順に並べる
export async function fetchProperties() {
  return unwrap(
    await supabase.from('properties').select(COLUMNS).order('created_at', { ascending: false })
  )
}

// 新規登録(INSERT):user_id は DB 側で自動的にログイン中のユーザーになる
export async function createProperty(property) {
  return unwrap(await supabase.from('properties').insert(property).select(COLUMNS).single())
}

// 編集(UPDATE):指定した ID の物件を更新する
export async function updateProperty(id, property) {
  return unwrap(
    await supabase.from('properties').update(property).eq('id', id).select(COLUMNS).single()
  )
}

// 削除(DELETE):指定した ID の物件を削除する
export async function deleteProperty(id) {
  unwrap(await supabase.from('properties').delete().eq('id', id))
}
