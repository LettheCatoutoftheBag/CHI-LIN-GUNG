-- ============================================================
-- 齊麟宮官網｜02_sample_data.sql
-- 放進第一批資料，讓網站一接上資料庫就有內容可看。
--
-- 用法：先執行 01_tables.sql，再到 SQL Editor 整段貼上本檔 → Run。
--       每張表只在「還是空的」時候才會放入資料，重複執行不會重複新增。
--
-- 這些都是示意內容，日期與文字請依宮裡實際情況，
-- 到 Table Editor 直接修改或刪除。
-- ============================================================


-- 歲時盛事
insert into public.site_news (display_date, lunar_text, tag, title, summary)
select v.display_date, v.lunar_text, v.tag, v.title, v.summary
from (values
  (current_date,       null::text,     '公告', '齊麟宮官方網站啟用',         '宮務公告、祭典日程與善款收支，日後皆於本站公布。'),
  (current_date,       null::text,     '公告', '問事請先預約',               '請加入 LINE 官方帳號，由圖文選單預約時段。'),
  (current_date,       null::text,     '宣導', '入廟參拜禮儀',               '衣著、敬香與拍攝規定整理中。'),
  (date '2027-02-06',  '農曆正月初一', '祭典', '丁未年新春開廟門・祈福上香', '時間與儀程另行公告。'),
  (date '2027-07-27',  '農曆六月廿四', '祭典', '關聖帝君聖誕千秋・祝壽大典', '儀程與報名方式另行公告。')
) as v(display_date, lunar_text, tag, title, summary)
where not exists (select 1 from public.site_news);


-- 明心講堂（示意文章題目，內文待寫）
insert into public.site_articles (category, title, summary)
select v.category, v.title, v.summary
from (values
  ('神明典故', '關聖帝君為什麼又稱「恩主公」？', '從關羽到帝君，民間信仰裡的稱號是怎麼來的。'),
  ('參拜禮儀', '進廟拜拜，順序怎麼走？',         '先拜哪一爐、香怎麼上，一次說清楚。'),
  ('問事須知', '擲筊怎麼看：聖筊、笑筊、陰筊',   '三種筊象各代表什麼，請示時該怎麼問。'),
  ('神明典故', '神像手上那本書是什麼？',         '「夜讀春秋」的造型有什麼含意。'),
  ('參拜禮儀', '供品怎麼準備？',                 '鮮花、水果、素果，哪些合適、哪些要避開。'),
  ('歲時節俗', '農曆六月廿四，關聖帝君聖誕',     '祝壽大典在做什麼，信眾可以怎麼參與。')
) as v(category, title, summary)
where not exists (select 1 from public.site_articles);


-- 奉祀神尊（介紹與聖誕日期待補）
insert into public.site_deities (name, role, photo_url, intro, birthday, sort_order)
select v.name, v.role, v.photo_url, v.intro, v.birthday, v.sort_order
from (values
  ('關聖帝君', '主祀神尊',  'assets/img/deity-guansheng.jpg', '[神尊介紹待補]', '[農曆日期待補]', 10),
  ('玄天上帝', null::text,  null::text,                       '[神尊介紹待補]', '[農曆日期待補]', 20),
  ('包府王爺', null::text,  null::text,                       '[神尊介紹待補]', '[農曆日期待補]', 30),
  ('蕭府王爺', null::text,  null::text,                       '[神尊介紹待補]', '[農曆日期待補]', 40),
  ('福德正神', null::text,  null::text,                       '[神尊介紹待補]', '[農曆日期待補]', 50)
) as v(name, role, photo_url, intro, birthday, sort_order)
where not exists (select 1 from public.site_deities);


-- 善款收支明細、芳名錄：沒有示意資料。
-- 這兩張表是空的時候，網站會分別顯示「收支明細整理中。」「芳名錄整理中。」
