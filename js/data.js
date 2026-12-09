/* ==========================================================
   齊麟宮官網｜data.js
   資料來源。頁面只透過最下方的 QilinData 取資料，不直接碰資料庫。

   - js/config.js 的 supabase.url 與 supabase.key 都有填：讀 Supabase
   - 任一格留空：改用下方的示意資料（方括號為待填內容）

   資料表名稱與欄位見 database/01_tables.sql
   ========================================================== */

(function () {
  'use strict';

  var supabase = (window.SITE_CONFIG && window.SITE_CONFIG.supabase) || {};
  var useDatabase = Boolean(supabase.url && supabase.key);

  // ---------- 格式轉換 ----------

  // 2027-02-06 → 2027.02.06
  function formatDate(value) {
    if (!value) {
      return '';
    }
    return String(value).slice(0, 10).replace(/-/g, '.');
  }

  // 12000 → 12,000
  function formatAmount(value) {
    if (value == null || value === '') {
      return '';
    }
    return Number(value).toLocaleString('zh-TW');
  }

  // ---------- 讀取 Supabase ----------

  // 向 Supabase 的 Data API 讀取一張資料表；query 是篩選與排序條件
  function fetchRows(table, query) {
    var url = supabase.url.replace(/\/+$/, '') + '/rest/v1/' + table + '?' + query;
    return fetch(url, { headers: { apikey: supabase.key } }).then(function (response) {
      if (!response.ok) {
        throw new Error('讀取 ' + table + ' 失敗（狀態碼 ' + response.status + '）');
      }
      return response.json();
    });
  }

  var fromDatabase = {
    getNews: function () {
      return fetchRows('site_news', 'select=id,display_date,lunar_text,tag,title,summary&order=display_date.desc,id.desc&limit=300')
        .then(function (rows) {
          return rows.map(function (row) {
            return {
              id: row.id,
              date: formatDate(row.display_date),
              lunar: row.lunar_text || '',
              tag: row.tag,
              title: row.title,
              desc: row.summary || ''
            };
          });
        });
    },

    getArticles: function () {
      return fetchRows('site_articles', 'select=id,category,title,summary&order=published_at.desc,id.desc&limit=300')
        .then(function (rows) {
          return rows.map(function (row) {
            return { id: row.id, category: row.category, title: row.title, desc: row.summary || '' };
          });
        });
    },

    getDeities: function () {
      return fetchRows('site_deities', 'select=id,name,role,photo_url,intro,birthday&order=sort_order.asc,id.asc')
        .then(function (rows) {
          return rows.map(function (row) {
            return {
              id: row.id,
              name: row.name,
              role: row.role || '',
              photo: row.photo_url || '',
              intro: row.intro || '',
              birthday: row.birthday || ''
            };
          });
        });
    },

    getReports: function () {
      return fetchRows('site_finance_reports', 'select=id,title,file_url&order=period_date.desc,id.desc&limit=100')
        .then(function (rows) {
          return rows.map(function (row) {
            return { id: row.id, title: row.title, url: row.file_url || '#' };
          });
        });
    },

    getDonors: function () {
      return fetchRows('site_donors', 'select=id,donated_at,display_name,amount,purpose&order=donated_at.desc,id.desc&limit=300')
        .then(function (rows) {
          return rows.map(function (row) {
            return {
              id: row.id,
              date: formatDate(row.donated_at),
              name: row.display_name,
              amount: formatAmount(row.amount),
              purpose: row.purpose || ''
            };
          });
        });
    }
  };

  // ---------- 示意資料（還沒接資料庫時使用） ----------

  var SAMPLE_NEWS = [
    { id: 1, date: '[發布日期]', lunar: '', tag: '公告', title: '齊麟宮官方網站啟用', desc: '宮務公告、祭典日程與善款收支，日後皆於本站公布。' },
    { id: 2, date: '2027.02.06', lunar: '農曆正月初一', tag: '祭典', title: '丁未年新春開廟門・祈福上香', desc: '[開廟門時間與儀程]' },
    { id: 3, date: '[國曆日期]', lunar: '農曆六月廿四', tag: '祭典', title: '關聖帝君聖誕千秋・祝壽大典', desc: '[祝壽儀程與報名方式]' },
    { id: 4, date: '[發布日期]', lunar: '', tag: '公告', title: '問事請先預約', desc: '請加入 LINE 官方帳號，由圖文選單預約時段。' },
    { id: 5, date: '[活動日期]', lunar: '', tag: '活動', title: '[活動名稱]', desc: '[活動時間、地點與參加方式]' },
    { id: 6, date: '[發布日期]', lunar: '', tag: '宣導', title: '入廟參拜禮儀', desc: '[衣著、敬香與拍攝規定]' },
    { id: 7, date: '[發布日期]', lunar: '', tag: '宣導', title: '[宣導主題]', desc: '[宣導內容摘要]' }
  ];

  var SAMPLE_ARTICLES = [
    { id: 1, category: '神明典故', title: '關聖帝君為什麼又稱「恩主公」？', desc: '從關羽到帝君，民間信仰裡的稱號是怎麼來的。' },
    { id: 2, category: '參拜禮儀', title: '進廟拜拜，順序怎麼走？', desc: '先拜哪一爐、香怎麼上，一次說清楚。' },
    { id: 3, category: '問事須知', title: '擲筊怎麼看：聖筊、笑筊、陰筊', desc: '三種筊象各代表什麼，請示時該怎麼問。' },
    { id: 4, category: '神明典故', title: '神像手上那本書是什麼？', desc: '「夜讀春秋」的造型有什麼含意。' },
    { id: 5, category: '參拜禮儀', title: '供品怎麼準備？', desc: '鮮花、水果、素果，哪些合適、哪些要避開。' },
    { id: 6, category: '歲時節俗', title: '農曆六月廿四，關聖帝君聖誕', desc: '祝壽大典在做什麼，信眾可以怎麼參與。' }
  ];

  var SAMPLE_DEITIES = [
    { id: 1, name: '關聖帝君', role: '主祀神尊', photo: 'assets/img/deity-guansheng.jpg', intro: '[神尊介紹：聖號、由來與本宮奉祀緣起，約 150 字]', birthday: '[農曆日期]' },
    { id: 2, name: '玄天上帝', role: '', photo: '', intro: '[神尊介紹，約 100 字]', birthday: '[農曆日期]' },
    { id: 3, name: '包府王爺', role: '', photo: '', intro: '[神尊介紹，約 100 字]', birthday: '[農曆日期]' },
    { id: 4, name: '蕭府王爺', role: '', photo: '', intro: '[神尊介紹，約 100 字]', birthday: '[農曆日期]' },
    { id: 5, name: '福德正神', role: '', photo: '', intro: '[神尊介紹，約 100 字]', birthday: '[農曆日期]' }
  ];

  var SAMPLE_REPORTS = [
    { id: 1, title: '[年度月份] 收支明細', url: '#' },
    { id: 2, title: '[年度月份] 收支明細', url: '#' },
    { id: 3, title: '[年度月份] 收支明細', url: '#' }
  ];

  var SAMPLE_DONORS = [
    { id: 1, date: '[日期]', name: '[芳名]', amount: '[金額]', purpose: '[用途]' },
    { id: 2, date: '[日期]', name: '[芳名]', amount: '[金額]', purpose: '[用途]' },
    { id: 3, date: '[日期]', name: '[芳名]', amount: '[金額]', purpose: '[用途]' },
    { id: 4, date: '[日期]', name: '[芳名]', amount: '[金額]', purpose: '[用途]' }
  ];

  function copy(list) {
    return Promise.resolve(list.map(function (item) {
      return Object.assign({}, item);
    }));
  }

  var fromSample = {
    getNews: function () { return copy(SAMPLE_NEWS); },
    getArticles: function () { return copy(SAMPLE_ARTICLES); },
    getDeities: function () { return copy(SAMPLE_DEITIES); },
    getReports: function () { return copy(SAMPLE_REPORTS); },
    getDonors: function () { return copy(SAMPLE_DONORS); }
  };

  // ---------- 對外介面 ----------
  // 每個函式都回傳 Promise；讀取失敗時由各頁顯示提示訊息

  window.QilinData = useDatabase ? fromDatabase : fromSample;
  window.QilinData.usingDatabase = useDatabase;
})();
