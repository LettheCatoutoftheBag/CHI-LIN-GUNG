-- ============================================================
-- 齊麟宮官網｜07_donor_months.sql
-- 芳名錄依月份瀏覽：提供「哪些月份有資料、各有幾筆」的清單，
-- 讓網站的月份選單使用。網站每次只讀取一個月的芳名，總筆數再多也不會變慢。
--
-- 用法：Supabase 後台 → SQL Editor → 整段貼上 → Run。
--       必須先執行過 01_tables.sql。重複執行不會出錯，也不會動到資料。
--
-- 順序很重要：先執行這個檔案，再更新網站的程式。
--   新版的程式會讀取這裡建立的月份清單；清單還不存在時，芳名錄會顯示「資料暫時無法載入」。
-- ============================================================

-- 月份清單是一個檢視表（view）：不另外存資料，每次查詢時從芳名錄即時統計。
-- security_invoker = true 代表「用查詢者的身分去讀芳名錄」，
-- 所以訪客只統計得到已上架的資料，未上架的不會被算進去。
create or replace view public.site_donor_months
with (security_invoker = true) as
select to_char(donated_at, 'YYYY-MM') as month,        -- 例：2026-12
       count(*)::integer              as entry_count   -- 這個月有幾筆
from public.site_donors
group by 1;

revoke all on public.site_donor_months from anon, authenticated;
grant select on public.site_donor_months to anon, authenticated;

-- 通知 Data API 重新讀取資料表與檢視表（平常會自動做，這一行是保險）
notify pgrst, 'reload schema';

-- 執行結果：列出目前各月份的筆數（這裡是以你的管理者身分統計，包含未上架的資料）
select month as "月份", entry_count as "筆數"
from public.site_donor_months
order by month desc;
