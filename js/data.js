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

  // 2026-12 → 2026 年 12 月
  function monthLabel(month) {
    return month.slice(0, 4) + ' 年 ' + Number(month.slice(5, 7)) + ' 月';
  }

  // 2026-12 → { from: '2026-12-01', to: '2027-01-01' }；格式不對時回傳 null
  function monthRange(month) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(String(month))) {
      return null;
    }
    var year = Number(month.slice(0, 4));
    var monthNumber = Number(month.slice(5, 7));
    var nextYear = monthNumber === 12 ? year + 1 : year;
    var nextMonth = monthNumber === 12 ? 1 : monthNumber + 1;
    return {
      from: month + '-01',
      to: nextYear + '-' + (nextMonth < 10 ? '0' : '') + nextMonth + '-01'
    };
  }

  // 12000 → 12,000
  function formatAmount(value) {
    if (value == null || value === '') {
      return '';
    }
    return Number(value).toLocaleString('zh-TW');
  }

  // 網址上的 id 只接受正整數，其餘一律視為沒有
  function toId(value) {
    var text = String(value == null ? '' : value);
    return /^\d{1,12}$/.test(text) && Number(text) > 0 ? Number(text) : null;
  }

  // 資料表的一列 → 頁面使用的格式
  function mapNews(row) {
    return {
      id: row.id,
      date: formatDate(row.display_date),
      lunar: row.lunar_text || '',
      tag: row.tag,
      title: row.title,
      desc: row.summary || '',
      content: row.content || ''
    };
  }

  function mapArticle(row) {
    return {
      id: row.id,
      category: row.category,
      date: formatDate(row.published_at),
      title: row.title,
      desc: row.summary || '',
      content: row.content || ''
    };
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

  // 讀取符合條件的全部資料。
  // Supabase 的 Data API 每次請求有筆數上限（預設 1000 筆），所以分批讀取：
  // 一批 500 筆，讀到某一批不足 500 筆就代表讀完了。資料在 500 筆以內時只會發出一次請求。
  var BATCH_SIZE = 500;
  var MAX_BATCHES = 40;   // 安全上限：最多 20,000 筆

  function fetchAllRows(table, query) {
    var all = [];

    function nextBatch(index) {
      var range = '&limit=' + BATCH_SIZE + '&offset=' + (index * BATCH_SIZE);
      return fetchRows(table, query + range).then(function (rows) {
        all = all.concat(rows);
        if (rows.length < BATCH_SIZE || index + 1 >= MAX_BATCHES) {
          return all;
        }
        return nextBatch(index + 1);
      });
    }

    return nextBatch(0);
  }

  // 讀取單獨一列；找不到時回傳 null
  function fetchOne(table, columns, id, map) {
    var safeId = toId(id);
    if (!safeId) {
      return Promise.resolve(null);
    }
    return fetchRows(table, 'select=' + columns + '&id=eq.' + safeId + '&limit=1').then(function (rows) {
      return rows.length ? map(rows[0]) : null;
    });
  }

  var fromDatabase = {
    // 列表不取內文，減少傳輸量
    getNews: function () {
      return fetchAllRows('site_news', 'select=id,display_date,lunar_text,tag,title,summary&order=display_date.desc,id.desc')
        .then(function (rows) { return rows.map(mapNews); });
    },

    getNewsItem: function (id) {
      return fetchOne('site_news', 'id,display_date,lunar_text,tag,title,summary,content', id, mapNews);
    },

    getArticles: function () {
      return fetchAllRows('site_articles', 'select=id,category,published_at,title,summary&order=published_at.desc,id.desc')
        .then(function (rows) { return rows.map(mapArticle); });
    },

    getArticle: function (id) {
      return fetchOne('site_articles', 'id,category,published_at,title,summary,content', id, mapArticle);
    },

    getDeities: function () {
      return fetchAllRows('site_deities', 'select=id,name,role,photo_url,intro,birthday&order=sort_order.asc,id.asc')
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
      return fetchAllRows('site_finance_reports', 'select=id,title,file_url&order=period_date.desc,id.desc')
        .then(function (rows) {
          return rows.map(function (row) {
            return { id: row.id, title: row.title, url: row.file_url || '#' };
          });
        });
    },

    // 芳名錄有資料的月份，由新到舊。回傳 [{ value: '2026-12', label: '2026 年 12 月', count: 23 }]
    getDonorMonths: function () {
      return fetchAllRows('site_donor_months', 'select=month,entry_count&order=month.desc')
        .then(function (rows) {
          return rows.map(function (row) {
            return { value: row.month, label: monthLabel(row.month), count: row.entry_count };
          });
        });
    },

    // 某一個月的芳名錄。month 的格式是 2026-12
    getDonors: function (month) {
      var range = monthRange(month);
      if (!range) {
        return Promise.resolve([]);
      }
      return fetchAllRows('site_donors', 'select=id,donated_at,display_name,donation_type,amount,item_text,purpose' +
        '&donated_at=gte.' + range.from + '&donated_at=lt.' + range.to + '&order=donated_at.desc,id.desc')
        .then(function (rows) {
          return rows.map(function (row) {
            return {
              id: row.id,
              date: formatDate(row.donated_at),
              name: row.display_name,
              // 敬獻的內容：物品顯示物品內容，金錢顯示金額
              gift: row.donation_type === 'goods'
                ? (row.item_text || '')
                : formatAmount(row.amount) + ' 元',
              purpose: row.purpose || ''
            };
          });
        });
    }
  };

  // ---------- 示意資料（還沒接資料庫時使用） ----------

  var SAMPLE_NEWS = [
    {
      id: 1, date: '[發布日期]', lunar: '', tag: '公告', title: '齊麟宮官方網站啟用',
      desc: '宮務公告、祭典日程與善款收支，日後皆於本站公布。',
      content: '齊麟宮官方網站今日啟用，往後宮裡的大小事都會公布在這裡。\n\n## 網站上有什麼\n\n- **歲時盛事**：宮務公告、祭典與活動消息\n- **明心講堂**：神明典故與參拜禮儀\n- **開基緣起**：沿革、奉祀神尊與參拜資訊\n- **隨喜添香**：捐款帳戶、善款收支與芳名錄\n\n## 問事與洽詢\n\n問事請先預約，詳見[參拜資訊](about.html#visit)。\n\n> 這一則是內文格式的示範，正式內容請到資料庫修改。'
    },
    { id: 2, date: '2027.02.06', lunar: '農曆正月初一', tag: '祭典', title: '丁未年新春開廟門・祈福上香', desc: '[開廟門時間與儀程]', content: '' },
    { id: 3, date: '[國曆日期]', lunar: '農曆六月廿四', tag: '祭典', title: '關聖帝君聖誕千秋・祝壽大典', desc: '[祝壽儀程與報名方式]', content: '' },
    { id: 4, date: '[發布日期]', lunar: '', tag: '公告', title: '問事請先預約', desc: '請加入 LINE 官方帳號，由圖文選單預約時段。', content: '' },
    { id: 5, date: '[活動日期]', lunar: '', tag: '活動', title: '[活動名稱]', desc: '[活動時間、地點與參加方式]', content: '' },
    { id: 6, date: '[發布日期]', lunar: '', tag: '宣導', title: '入廟參拜禮儀', desc: '[衣著、敬香與拍攝規定]', content: '' },
    { id: 7, date: '[發布日期]', lunar: '', tag: '宣導', title: '[宣導主題]', desc: '[宣導內容摘要]', content: '' }
  ];

  var SAMPLE_ARTICLES = [
    { id: 1, category: '神明典故', date: '[發布日期]', title: '關聖帝君為什麼又稱「恩主公」？', desc: '從關羽到帝君，民間信仰裡的稱號是怎麼來的。', content: '' },
    {
      id: 2, category: '參拜禮儀', date: '[發布日期]', title: '進廟拜拜，順序怎麼走？',
      desc: '先拜哪一爐、香怎麼上，一次說清楚。',
      content: '[這一篇是內文格式的示範，正式內容待寫。]\n\n## 進廟之前\n\n[第一段內文]\n\n## 參拜順序\n\n1. [第一步]\n2. [第二步]\n3. [第三步]\n\n## 常見問題\n\n**[問題]**\n[回答]'
    },
    { id: 3, category: '問事須知', date: '[發布日期]', title: '擲筊怎麼看：聖筊、笑筊、陰筊', desc: '三種筊象各代表什麼，請示時該怎麼問。', content: '' },
    { id: 4, category: '神明典故', date: '[發布日期]', title: '神像手上那本書是什麼？', desc: '「夜讀春秋」的造型有什麼含意。', content: '' },
    { id: 5, category: '參拜禮儀', date: '[發布日期]', title: '供品怎麼準備？', desc: '鮮花、水果、素果，哪些合適、哪些要避開。', content: '' },
    { id: 6, category: '歲時節俗', date: '[發布日期]', title: '農曆六月廿四，關聖帝君聖誕', desc: '祝壽大典在做什麼，信眾可以怎麼參與。', content: '' }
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
    { id: 1, date: '[日期]', name: '[芳名]', gift: '[金額]', purpose: '[用途]' },
    { id: 2, date: '[日期]', name: '[芳名]', gift: '[金額]', purpose: '[用途]' },
    { id: 3, date: '[日期]', name: '[芳名]', gift: '[物品內容]', purpose: '[用途]' },
    { id: 4, date: '[日期]', name: '[芳名]', gift: '[金額]', purpose: '[用途]' }
  ];

  function copy(list) {
    return Promise.resolve(list.map(function (item) {
      return Object.assign({}, item);
    }));
  }

  function findOne(list, id) {
    var safeId = toId(id);
    var found = list.filter(function (item) { return item.id === safeId; })[0];
    return Promise.resolve(found ? Object.assign({}, found) : null);
  }

  var fromSample = {
    getNews: function () { return copy(SAMPLE_NEWS); },
    getNewsItem: function (id) { return findOne(SAMPLE_NEWS, id); },
    getArticles: function () { return copy(SAMPLE_ARTICLES); },
    getArticle: function (id) { return findOne(SAMPLE_ARTICLES, id); },
    getDeities: function () { return copy(SAMPLE_DEITIES); },
    getReports: function () { return copy(SAMPLE_REPORTS); },
    getDonorMonths: function () { return Promise.resolve([{ value: 'sample', label: '[年月]', count: SAMPLE_DONORS.length }]); },
    getDonors: function () { return copy(SAMPLE_DONORS); }
  };

  // ---------- 對外介面 ----------
  // 每個函式都回傳 Promise；讀取失敗時由各頁顯示提示訊息

  window.QilinData = useDatabase ? fromDatabase : fromSample;
  window.QilinData.usingDatabase = useDatabase;
})();
