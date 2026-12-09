/* ==========================================================
   齊麟宮官網｜config.js
   網站設定：廟址、參拜時間、社群連結、捐款帳戶等固定資訊。
   方括號是待填內容，直接改這裡，全站會一起更新。
   ========================================================== */

window.SITE_CONFIG = {
  // 基本資訊
  address: '[廟址]',
  hours: '[每日 00:00–00:00]',
  booking: '加入 LINE 官方帳號，由圖文選單預約時段',

  // 連結（先以 # 代替，拿到正式網址後替換）
  lineUrl: '#',            // LINE 官方帳號的加好友連結
  otherSocialUrl: '#',     // 其他社群（例如 Facebook 粉絲專頁）
  otherSocialLabel: '[其他社群]',
  mapUrl: '#',             // Google 地圖連結（按鈕用）
  mapEmbedUrl: '',         // Google 地圖嵌入網址（留空則顯示預留位置）

  // 捐款帳戶
  bank: {
    name: '[銀行名稱與分行]',
    holder: '[戶名]',
    account: '[帳號]'
  },

  // 歲時盛事每頁顯示幾則
  newsPerPage: 6,

  // Supabase 連線資料。兩格都填了，網站才會讀資料庫；
  // 任一格留空，就顯示 js/data.js 裡的示意資料（方便還沒接資料庫時預覽）。
  supabase: {
    url: 'https://hfqyjhwmhjtqfpxpoovj.supabase.co',   // Project URL，例：https://abcdefghijkl.supabase.co
    key: 'sb_publishable_JTIeoNBxxGBV30YDk33fkA_7ztL8ycA'    // Publishable key（sb_publishable_ 開頭）或舊版的 anon key，這把金鑰本來就是給網頁公開使用的
  }
};
