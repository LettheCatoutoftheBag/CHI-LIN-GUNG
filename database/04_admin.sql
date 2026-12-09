-- ============================================================
-- 齊麟宮官網｜04_admin.sql
-- 後台系統用的資料庫設定：人員名單、寫入權限、異動紀錄、上傳權限。
--
-- 用法：Supabase 後台 → SQL Editor → 整段貼上 → Run。
--       必須先執行過 01_tables.sql。重複執行不會出錯，也不會動到資料。
--
-- 注意：之後如果又重新執行 01_tables.sql，請接著再執行一次本檔。
--       01 會把權限收回成「只能讀取」，本檔負責把後台的寫入權限加回去。
--
-- 角色只有兩種：
--   editor（編輯者）：歲時盛事、明心講堂、奉祀神尊可新增、修改、發布、下架；可上傳照片
--   admin （管理員）：以上全部，加上善款收支、芳名錄、永久刪除、查看異動紀錄
--
-- 帳號由你在 Supabase 後台的 Authentication 建立，
-- 再用 05_add_staff.sql 把帳號加進人員名單並指定角色。
-- 不在名單上的帳號，就算登入成功也讀不到草稿、寫不進任何資料。
-- ============================================================


-- ------------------------------------------------------------
-- 1. 私有結構描述（schema）
--    放權限判斷與觸發程序用的函式。Data API 不會對外公開這個結構描述，
--    外部無法直接呼叫裡面的函式。
-- ------------------------------------------------------------
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;


-- ------------------------------------------------------------
-- 2. 人員名單
-- ------------------------------------------------------------
create table if not exists public.site_staff (
  user_id       uuid        primary key references auth.users (id) on delete cascade,  -- 對應 Authentication 裡的帳號
  display_name  text        not null,                 -- 顯示名稱，會出現在後台右上角與異動紀錄
  role          text        not null default 'editor' check (role in ('admin', 'editor')),
  is_active     boolean     not null default true,    -- 取消勾選，這個人就失去後台權限（帳號本身還在）
  created_at    timestamptz not null default now()
);

alter table public.site_staff enable row level security;

-- 登入的人只能讀到自己那一列（後台用來判斷角色）；名單只能由你在 Supabase 後台修改
drop policy if exists site_staff_read_self on public.site_staff;
create policy site_staff_read_self on public.site_staff
  for select to authenticated using (user_id = (select auth.uid()));

revoke all on public.site_staff from anon, authenticated;
grant select on public.site_staff to authenticated;


-- ------------------------------------------------------------
-- 3. 取得目前登入者的角色
--    回傳 'admin'、'editor'；不在名單上或已停用則回傳 null。
--    下面所有寫入政策都靠這個函式判斷。
-- ------------------------------------------------------------
create or replace function private.staff_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select s.role
  from public.site_staff s
  where s.user_id = (select auth.uid())
    and s.is_active
$$;

revoke all on function private.staff_role() from public;
grant execute on function private.staff_role() to authenticated;


-- ------------------------------------------------------------
-- 4. 異動紀錄
--    由觸發程序自動寫入，任何人（包含管理員）都不能從網站修改或刪除。
-- ------------------------------------------------------------
create table if not exists public.site_change_log (
  id          bigint generated always as identity primary key,
  changed_at  timestamptz not null default now(),
  user_id     uuid,                                -- 操作者的帳號；從 Supabase 後台直接修改時為空
  staff_name  text        not null default '',     -- 當時的顯示名稱
  table_name  text        not null,                -- 哪一張資料表
  row_id      bigint,                              -- 哪一筆
  action      text        not null,                -- insert 新增／update 修改／publish 發布／unpublish 下架／delete 刪除
  row_title   text        not null default ''      -- 當時的標題、聖號或芳名
);

create index if not exists site_change_log_changed_at_idx
  on public.site_change_log (changed_at desc);

alter table public.site_change_log enable row level security;

drop policy if exists site_change_log_admin_read on public.site_change_log;
create policy site_change_log_admin_read on public.site_change_log
  for select to authenticated using ((select private.staff_role()) = 'admin');

revoke all on public.site_change_log from anon, authenticated;
grant select on public.site_change_log to authenticated;


-- ------------------------------------------------------------
-- 5. 觸發程序用的函式
-- ------------------------------------------------------------

-- 每次新增或修改，自動更新「最後修改時間」
create or replace function private.touch_row()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end
$$;

-- 每次新增、修改、刪除，自動寫一筆異動紀錄
create or replace function private.log_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_row  jsonb;
  action_name  text;
  actor_id     uuid := (select auth.uid());
  actor_name   text;
begin
  if tg_op = 'DELETE' then
    current_row := to_jsonb(old);
    action_name := 'delete';
  elsif tg_op = 'INSERT' then
    current_row := to_jsonb(new);
    action_name := 'insert';
  else
    current_row := to_jsonb(new);
    -- 內容完全沒變就不記錄
    if (to_jsonb(old) - 'updated_at') = (current_row - 'updated_at') then
      return null;
    end if;
    if old.is_published is distinct from new.is_published then
      action_name := case when new.is_published then 'publish' else 'unpublish' end;
    else
      action_name := 'update';
    end if;
  end if;

  select s.display_name into actor_name
  from public.site_staff s
  where s.user_id = actor_id;

  insert into public.site_change_log (user_id, staff_name, table_name, row_id, action, row_title)
  values (
    actor_id,
    coalesce(actor_name, case when actor_id is null then 'Supabase 後台' else '' end),
    tg_table_name,
    (current_row ->> 'id')::bigint,
    action_name,
    left(coalesce(current_row ->> 'title', current_row ->> 'name', current_row ->> 'display_name', ''), 200)
  );
  return null;
end
$$;

revoke all on function private.touch_row() from public;
revoke all on function private.log_change() from public;


-- ------------------------------------------------------------
-- 6. 五張內容資料表：加上最後修改時間、觸發程序、後台的讀寫政策
--
--    內容類（歲時盛事、明心講堂、奉祀神尊）：
--      編輯者與管理員可讀取全部（含草稿）、新增、修改；只有管理員可刪除
--    財務類（善款收支、芳名錄）：
--      只有管理員可讀取草稿、新增、修改、刪除
--
--    訪客的規則沒有變：只能讀取已上架的資料（01_tables.sql 的 *_public_read 政策）。
-- ------------------------------------------------------------
do $$
declare
  content_tables  text[] := array['site_news', 'site_articles', 'site_deities'];
  finance_tables  text[] := array['site_finance_reports', 'site_donors'];
  table_name      text;
  write_rule      text;
begin
  foreach table_name in array content_tables || finance_tables loop

    if table_name = any (content_tables) then
      write_rule := '(select private.staff_role()) in (''admin'', ''editor'')';
    else
      write_rule := '(select private.staff_role()) = ''admin''';
    end if;

    -- 最後修改時間
    execute format('alter table public.%I add column if not exists updated_at timestamptz not null default now()', table_name);

    -- 觸發程序
    execute format('create or replace trigger %I before insert or update on public.%I for each row execute function private.touch_row()',
                   table_name || '_touch', table_name);
    execute format('create or replace trigger %I after insert or update or delete on public.%I for each row execute function private.log_change()',
                   table_name || '_log', table_name);

    -- 讀取（含草稿）
    execute format('drop policy if exists %I on public.%I', table_name || '_staff_read', table_name);
    execute format('create policy %I on public.%I for select to authenticated using (%s)',
                   table_name || '_staff_read', table_name, write_rule);

    -- 新增
    execute format('drop policy if exists %I on public.%I', table_name || '_staff_insert', table_name);
    execute format('create policy %I on public.%I for insert to authenticated with check (%s)',
                   table_name || '_staff_insert', table_name, write_rule);

    -- 修改（發布與下架也是修改）
    execute format('drop policy if exists %I on public.%I', table_name || '_staff_update', table_name);
    execute format('create policy %I on public.%I for update to authenticated using (%s) with check (%s)',
                   table_name || '_staff_update', table_name, write_rule, write_rule);

    -- 刪除：一律只有管理員
    execute format('drop policy if exists %I on public.%I', table_name || '_admin_delete', table_name);
    execute format('create policy %I on public.%I for delete to authenticated using ((select private.staff_role()) = ''admin'')',
                   table_name || '_admin_delete', table_name);

    -- 授權：政策決定「哪些列、哪些人」，這裡決定「能做哪些動作」，兩者都要有
    execute format('grant insert, update, delete on public.%I to authenticated', table_name);

  end loop;
end
$$;


-- ------------------------------------------------------------
-- 7. 檔案上傳權限（儲存空間 site-media）
--
--    images/  ：編輯者與管理員可上傳（神尊照片、內文圖片）
--    reports/ ：只有管理員可上傳（收支明細 PDF）
--
--    網站不提供刪除檔案的功能。傳錯的檔案請到 Supabase 後台的 Storage 刪除。
--    單檔上限 10 MB，只接受 JPEG、PNG、WebP 圖片與 PDF。
-- ------------------------------------------------------------
update storage.buckets
set file_size_limit    = 10485760,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
where id = 'site-media';

drop policy if exists site_media_staff_upload on storage.objects;
create policy site_media_staff_upload on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'site-media'
    and (
      ((storage.foldername(name))[1] = 'images'  and (select private.staff_role()) in ('admin', 'editor'))
      or
      ((storage.foldername(name))[1] = 'reports' and (select private.staff_role()) = 'admin')
    )
  );
