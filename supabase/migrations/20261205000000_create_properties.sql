-- =====================================================================
-- 不動産管理222:物件テーブル(properties)の作成
-- Supabase ダッシュボードの「SQL Editor」に貼り付けて実行してください。
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. テーブル作成
-- ---------------------------------------------------------------------
create table if not exists public.properties (
  -- 物件ID(自動採番される UUID)
  id uuid primary key default gen_random_uuid(),
  -- 登録したユーザーのID(未指定ならログイン中のユーザーが自動で入る)
  -- ユーザーが削除されたら、そのユーザーの物件も一緒に削除する
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- 物件名
  name text not null check (char_length(name) between 1 and 100),
  -- 家賃(円)。0 以上の整数
  rent integer not null check (rent >= 0),
  -- エリア名
  area text not null check (char_length(area) between 1 and 100),
  -- 間取り(例:1LDK)
  layout text not null check (char_length(layout) between 1 and 20),
  -- 作成日時・更新日時
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.properties is '物件情報(不動産管理222)';
comment on column public.properties.user_id is '登録したユーザー';
comment on column public.properties.name is '物件名';
comment on column public.properties.rent is '家賃(円)';
comment on column public.properties.area is 'エリア名';
comment on column public.properties.layout is '間取り(例:1LDK)';

-- ユーザーごとの一覧取得を速くするためのインデックス
create index if not exists properties_user_id_idx on public.properties (user_id);

-- ---------------------------------------------------------------------
-- 2. 更新日時(updated_at)を自動で更新するトリガー
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists properties_set_updated_at on public.properties;
create trigger properties_set_updated_at
  before update on public.properties
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 3. 行レベルセキュリティ(RLS)を有効化
--    これにより、下のポリシーで許可した操作以外はすべて拒否される
-- ---------------------------------------------------------------------
alter table public.properties enable row level security;

-- ---------------------------------------------------------------------
-- 4. ポリシー:自分が登録した物件のみ 表示・登録・編集・削除できる
--    (auth.uid() を select で囲むと、行ごとに再計算されず高速になる)
-- ---------------------------------------------------------------------

-- 表示(SELECT):自分の物件だけ
drop policy if exists "自分の物件のみ表示できる" on public.properties;
create policy "自分の物件のみ表示できる"
  on public.properties for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- 登録(INSERT):自分のユーザーIDでのみ登録できる(他人になりすまして登録できない)
drop policy if exists "自分の物件のみ登録できる" on public.properties;
create policy "自分の物件のみ登録できる"
  on public.properties for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- 編集(UPDATE):自分の物件だけ。持ち主を他人に書き換えることもできない
drop policy if exists "自分の物件のみ編集できる" on public.properties;
create policy "自分の物件のみ編集できる"
  on public.properties for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 削除(DELETE):自分の物件だけ
drop policy if exists "自分の物件のみ削除できる" on public.properties;
create policy "自分の物件のみ削除できる"
  on public.properties for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------
-- 5. API(アプリ)からのアクセス権限
--    ログイン済みユーザーにだけ操作を許可し、未ログイン(anon)には何も許可しない
-- ---------------------------------------------------------------------
revoke all on public.properties from anon;
grant select, insert, update, delete on public.properties to authenticated;
