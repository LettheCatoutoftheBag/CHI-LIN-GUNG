-- ============================================================
-- 齊麟宮官網｜05_add_staff.sql
-- 把一個帳號加進後台的人員名單，或調整既有人員的名稱與角色。
--
-- 每次使用前，先改下面標示「← 改這裡」的三個值，再整段貼到 SQL Editor 執行。
--
-- 前置步驟：帳號要先存在。
--   Supabase 後台 → Authentication → Users → Add user → Create new user
--   填電子郵件與初始密碼，並勾選 Auto Confirm User。
--
-- 執行後最下方會列出目前的名單。如果名單裡沒有你剛加的人，
-- 代表電子郵件打錯了，或帳號還沒建立。
-- ============================================================

insert into public.site_staff (user_id, display_name, role)
select u.id,
       '顯示名稱',                 -- ← 改這裡：這個人在後台顯示的名稱
       'editor'                    -- ← 改這裡：editor（編輯者）或 admin（管理員）
from auth.users u
where u.email = 'someone@example.com'   -- ← 改這裡：這個人登入用的電子郵件
on conflict (user_id) do update
  set display_name = excluded.display_name,
      role         = excluded.role,
      is_active    = true;

-- 目前的名單
select u.email, s.display_name, s.role, s.is_active
from public.site_staff s
join auth.users u on u.id = s.user_id
order by s.created_at;


-- ------------------------------------------------------------
-- 其他常用操作（需要時把前面的 -- 拿掉，改好電子郵件再執行）
-- ------------------------------------------------------------

-- 停用某個人的後台權限（帳號保留，之後可以再用上面那段恢復）
-- update public.site_staff set is_active = false
-- where user_id = (select id from auth.users where email = 'someone@example.com');
