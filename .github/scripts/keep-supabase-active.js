/* ==========================================================
   齊麟宮官網｜keep-supabase-active.js
   對 Supabase 的五張資料表各查詢一次，讓專案保持在使用中，
   避免免費方案的專案因為閒置而被暫停。

   由 .github/workflows/keep-supabase-active.yml 每天自動執行。
   連線資料直接讀 js/config.js，所以金鑰只需要維護一個地方；
   用的是 publishable key，本來就公開在網站上，不需要另外設定機密。

   也可以在自己的電腦執行來測試（需要安裝 Node.js）：
     node .github/scripts/keep-supabase-active.js
   ========================================================== */

'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const TABLES = ['site_news', 'site_articles', 'site_deities', 'site_finance_reports', 'site_donors'];
const TIMEOUT_MS = 20000;

// 讀出 js/config.js 裡的 supabase.url 與 supabase.key
function readSettings() {
  const file = path.join(__dirname, '..', '..', 'js', 'config.js');
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), sandbox);
  const settings = (sandbox.window.SITE_CONFIG || {}).supabase || {};
  return {
    url: String(settings.url || '').replace(/\/+$/, ''),
    key: String(settings.key || '')
  };
}

// 查詢一張表的一筆資料，回傳 HTTP 狀態碼
async function queryTable(settings, table) {
  const response = await fetch(settings.url + '/rest/v1/' + table + '?select=id&limit=1', {
    headers: { apikey: settings.key },
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  return response.status;
}

async function main() {
  const settings = readSettings();

  if (!settings.url || !settings.key) {
    console.error('js/config.js 的 supabase.url 或 supabase.key 是空的，無法查詢。');
    process.exit(1);
  }

  let failed = 0;

  for (const table of TABLES) {
    try {
      const status = await queryTable(settings, table);
      const ok = status >= 200 && status < 300;
      console.log(table + '：' + status + (ok ? ' 正常' : ' 失敗'));
      if (!ok) {
        failed += 1;
      }
    } catch (error) {
      console.log(table + '：連線失敗（' + error.message + '）');
      failed += 1;
    }
  }

  if (failed) {
    console.error('有 ' + failed + ' 張資料表查詢失敗。請確認 Supabase 專案沒有被暫停，以及 js/config.js 的連線資料正確。');
    process.exit(1);
  }

  console.log('五張資料表都查詢成功。');
}

main();
