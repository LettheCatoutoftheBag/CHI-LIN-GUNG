-- ============================================================
-- 齊麟宮官網｜01_tables.sql
-- 建立官網用的資料表、公開唯讀規則與檔案儲存空間。
--
-- 用法：Supabase 後台 → SQL Editor → 整段貼上 → Run。
--       重複執行不會出錯，也不會動到已經填好的資料。
--
-- 所有資料表都以 site_ 開頭，與問事預約系統的資料表分開。
-- 這些資料表的內容會公開顯示在網站上，請不要放電話、地址等個人資料。
-- ============================================================


-- ------------------------------------------------------------
-- 1. 歲時盛事
-- ------------------------------------------------------------
create table if not exists public.site_news (
  id            bigint generated always as identity primary key,
  display_date  date        not null,                -- 顯示日期（國曆）：公告填發布日，祭典與活動填舉辦日
  lunar_text    text,                                -- 農曆說明，例：農曆正月初一；沒有就留空
  tag           text        not null default '公告',  -- 類型：公告／祭典／活動／宣導
  title         text        not null,                -- 標題
  summary       text        not null default '',     -- 列表上的一行摘要
  content       text        not null default '',     -- 內文（第 3 階段的內文頁使用）
  is_published  boolean     not null default true,   -- 取消勾選，這一則就從網站下架
  created_at    timestamptz not null default now()
);


-- ------------------------------------------------------------
-- 2. 明心講堂
-- ------------------------------------------------------------
create table if not exists public.site_articles (
  id            bigint generated always as identity primary key,
  category      text        not null,                -- 分類，例：神明典故／參拜禮儀／問事須知／歲時節俗；填新的分類，網站會自動多一顆篩選按鈕
  title         text        not null,                -- 標題
  summary       text        not null default '',     -- 卡片上的摘要
  content       text        not null default '',     -- 內文（第 3 階段的內文頁使用）
  published_at  date        not null default current_date,  -- 發布日，新的排前面
  is_published  boolean     not null default true,
  created_at    timestamptz not null default now()
);


-- ------------------------------------------------------------
-- 3. 奉祀神尊
-- ------------------------------------------------------------
create table if not exists public.site_deities (
  id            bigint generated always as identity primary key,
  name          text        not null,                -- 聖號
  role          text,                                -- 只有主祀神尊填「主祀神尊」，其餘留空
  photo_url     text,                                -- 照片網址；留空會顯示「神尊照片待補」
  intro         text        not null default '',     -- 神尊介紹
  birthday      text        not null default '',     -- 聖誕千秋，直接填要顯示的文字，例：農曆六月廿四
  sort_order    integer     not null default 100,    -- 排列順序，數字小的排前面
  is_published  boolean     not null default true,
  created_at    timestamptz not null default now()
);


-- ------------------------------------------------------------
-- 4. 善款收支明細（PDF 檔）
-- ------------------------------------------------------------
create table if not exists public.site_finance_reports (
  id            bigint generated always as identity primary key,
  title         text        not null,                -- 顯示名稱，例：115 年 12 月收支明細
  file_url      text        not null,                -- PDF 檔的網址
  period_date   date        not null,                -- 明細所屬月份的第一天，用來排序，例：2026-12-01
  is_published  boolean     not null default true,
  created_at    timestamptz not null default now()
);


-- ------------------------------------------------------------
-- 5. 芳名錄
-- ------------------------------------------------------------
create table if not exists public.site_donors (
  id            bigint generated always as identity primary key,
  donated_at    date        not null,                -- 捐款日期
  display_name  text        not null,                -- 顯示的芳名；希望不具名者填「善信」
  amount        integer     not null check (amount >= 0),  -- 金額（新臺幣元，只填數字）
  purpose       text        not null default '',     -- 用途，例：香油
  is_published  boolean     not null default true,
  created_at    timestamptz not null default now()
);


-- ------------------------------------------------------------
-- 6. 權限：網站訪客只能「讀取已上架的資料」，不能新增、修改或刪除
--    （你在 Supabase 後台的 Table Editor 編輯不受這裡限制）
--
--    每張表做三件事：
--    a. 啟用資料列層級安全性（Row Level Security）
--    b. 建立政策：只放行 is_published 為 true 的資料列
--    c. 只授予 select 權限給 anon 與 authenticated 兩個角色
-- ------------------------------------------------------------

-- 歲時盛事
alter table public.site_news enable row level security;
drop policy if exists site_news_public_read on public.site_news;
create policy site_news_public_read on public.site_news
  for select to anon, authenticated using (is_published);
revoke all on public.site_news from anon, authenticated;
grant select on public.site_news to anon, authenticated;

-- 明心講堂
alter table public.site_articles enable row level security;
drop policy if exists site_articles_public_read on public.site_articles;
create policy site_articles_public_read on public.site_articles
  for select to anon, authenticated using (is_published);
revoke all on public.site_articles from anon, authenticated;
grant select on public.site_articles to anon, authenticated;

-- 奉祀神尊
alter table public.site_deities enable row level security;
drop policy if exists site_deities_public_read on public.site_deities;
create policy site_deities_public_read on public.site_deities
  for select to anon, authenticated using (is_published);
revoke all on public.site_deities from anon, authenticated;
grant select on public.site_deities to anon, authenticated;

-- 善款收支明細
alter table public.site_finance_reports enable row level security;
drop policy if exists site_finance_reports_public_read on public.site_finance_reports;
create policy site_finance_reports_public_read on public.site_finance_reports
  for select to anon, authenticated using (is_published);
revoke all on public.site_finance_reports from anon, authenticated;
grant select on public.site_finance_reports to anon, authenticated;

-- 芳名錄
alter table public.site_donors enable row level security;
drop policy if exists site_donors_public_read on public.site_donors;
create policy site_donors_public_read on public.site_donors
  for select to anon, authenticated using (is_published);
revoke all on public.site_donors from anon, authenticated;
grant select on public.site_donors to anon, authenticated;


-- ------------------------------------------------------------
-- 7. 檔案儲存空間：放神尊照片、廟貌照片、收支明細 PDF
--    公開的儲存空間（bucket）：任何人拿到網址都能開啟檔案，
--    但只有你能在 Supabase 後台上傳或刪除。
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('site-media', 'site-media', true)
on conflict (id) do nothing;
