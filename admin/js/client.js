/* ==========================================================
   齊麟宮後台｜client.js
   建立與 Supabase 的連線。連線資料沿用前台的 js/config.js，
   所以金鑰只需要填一個地方。

   後台使用官方的 supabase-js 函式庫（vendor/supabase.js），
   由它處理登入、保持登入狀態與檔案上傳。
   這裡用的是 publishable key，本來就可以公開；
   能不能讀寫資料，由資料庫的權限設定決定（見 database/04_admin.sql）。
   ========================================================== */

(function () {
  'use strict';

  var config = window.SITE_CONFIG || {};
  var settings = config.supabase || {};
  var ready = Boolean(settings.url && settings.key && window.supabase);

  window.QilinAdmin = {
    // 連線資料是否齊全
    ready: ready,
    // supabase-js 的連線物件；連線資料沒填時為 null
    client: ready ? window.supabase.createClient(settings.url.replace(/\/+$/, ''), settings.key) : null,
    // 存放照片與 PDF 的儲存空間名稱
    bucket: 'site-media'
  };
})();
