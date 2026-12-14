/* ==========================================================
   齊麟宮官網｜config.js
   網站設定：廟址、參拜時間、社群連結、捐款帳戶等固定資訊。
   方括號是待填內容，直接改這裡，全站會一起更新。
   ========================================================== */

window.SITE_CONFIG = {
  // 基本資訊
  address: "台中市北區大光里原子街 127 巷 1 號",
  hours: "週四、六 13 ~ 19 點",
  booking: "加入 LINE 官方帳號，由圖文選單預約時段",

  // 連結
  lineUrl: "https://line.me/R/ti/p/@134whohf", // LINE 官方帳號的加好友連結
  facebookUrl: "https://www.facebook.com/profile.php?id=61597410606998", // Facebook（留空就不顯示）
  instagramUrl: "https://www.instagram.com/chilingung860118", // Instagram（留空就不顯示）
  mapUrl: "https://maps.app.goo.gl/xqMELmkWWM1GhfXNA", // 「開啟 Google 地圖」按鈕的連結
  mapEmbedUrl:
    "https://www.google.com/maps?q=24.149088,120.676543&z=17&output=embed", // 嵌在網頁裡的地圖（留空則顯示預留位置）

  // 捐款帳戶
  bank: {
    name: "合作金庫 (006)",
    holder: "林洊進",
    account: "0690765797922",
  },

  // 歲時盛事每頁顯示幾則
  newsPerPage: 6,

  // Supabase 連線資料。兩格都填了，網站才會讀資料庫；
  // 任一格留空，就顯示 js/data.js 裡的示意資料（方便還沒接資料庫時預覽）。
  supabase: {
    url: "https://hfqyjhwmhjtqfpxpoovj.supabase.co", // Project URL，例：https://abcdefghijkl.supabase.co
    key: "sb_publishable_JTIeoNBxxGBV30YDk33fkA_7ztL8ycA", // Publishable key（sb_publishable_ 開頭）或舊版的 anon key，這把金鑰本來就是給網頁公開使用的
  },
};
