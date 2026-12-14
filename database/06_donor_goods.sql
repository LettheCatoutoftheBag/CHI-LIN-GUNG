-- ============================================================
-- 齊麟宮官網｜06_donor_goods.sql
-- 芳名錄支援「物品」：除了捐贈金錢，也能登記捐贈物品（例：白米 50 斤）。
--
-- 用法：Supabase 後台 → SQL Editor → 整段貼上 → Run。
--       必須先執行過 01_tables.sql 與 04_admin.sql。重複執行不會出錯，也不會動到資料。
--
-- 順序很重要：先執行這個檔案，再更新網站的程式。
--   新版的程式會讀取這裡新增的欄位；欄位還不存在時，芳名錄會顯示「資料暫時無法載入」。
--   反過來，欄位先加好、程式還沒更新，網站不受影響。
--
-- 既有的資料全部視為金錢，不需要重新登記。
-- ============================================================

-- 類別：money（金錢）或 goods（物品）
alter table public.site_donors
  add column if not exists donation_type text not null default 'money';

-- 物品內容，例：白米 50 斤。類別是金錢時留空
alter table public.site_donors
  add column if not exists item_text text not null default '';

-- 物品沒有金額，所以金額不再是必填
alter table public.site_donors
  alter column amount drop not null;

-- 類別只能是這兩種
alter table public.site_donors drop constraint if exists site_donors_type_check;
alter table public.site_donors add constraint site_donors_type_check
  check (donation_type in ('money', 'goods'));

-- 兩種類別各自該填什麼，由資料庫把關：
--   金錢：一定要有金額，物品內容留空
--   物品：一定要有物品內容，不填金額（物品不折算金額）
alter table public.site_donors drop constraint if exists site_donors_content_check;
alter table public.site_donors add constraint site_donors_content_check
  check (
    (donation_type = 'money' and amount is not null and item_text = '')
    or
    (donation_type = 'goods' and amount is null and btrim(item_text) <> '')
  );

-- 通知 Data API 重新讀取資料表的欄位。平常 Supabase 會自動做，這一行是保險：
-- 少數情況下通知沒送到，網站會以為新欄位不存在，芳名錄就顯示「資料暫時無法載入」。
notify pgrst, 'reload schema';

-- 執行結果：列出各類別目前的筆數
select donation_type as "類別", count(*) as "筆數"
from public.site_donors
group by donation_type
order by donation_type;
