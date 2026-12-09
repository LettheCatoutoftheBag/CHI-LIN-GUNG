/* ==========================================================
   齊麟宮官網｜data.js
   資料來源。第 1 階段先用下方的示意資料；
   第 2 階段改成向 Supabase 讀取時，只需要改寫本檔最下方的
   QilinData 各函式，頁面程式不必更動。
   ========================================================== */

(function () {
  'use strict';

  // ---------- 示意資料（方括號為待填內容） ----------

  // 歲時盛事：tag 為 公告／祭典／活動／宣導
  var SAMPLE_NEWS = [
    { id: 1, date: '[發布日期]', lunar: '', tag: '公告', title: '齊麟宮官方網站啟用', desc: '宮務公告、祭典日程與善款收支，日後皆於本站公布。' },
    { id: 2, date: '2027.02.06', lunar: '農曆正月初一', tag: '祭典', title: '丁未年新春開廟門・祈福上香', desc: '[開廟門時間與儀程]' },
    { id: 3, date: '[國曆日期]', lunar: '農曆六月廿四', tag: '祭典', title: '關聖帝君聖誕千秋・祝壽大典', desc: '[祝壽儀程與報名方式]' },
    { id: 4, date: '[發布日期]', lunar: '', tag: '公告', title: '問事請先預約', desc: '請加入 LINE 官方帳號，由圖文選單預約時段。' },
    { id: 5, date: '[活動日期]', lunar: '', tag: '活動', title: '[活動名稱]', desc: '[活動時間、地點與參加方式]' },
    { id: 6, date: '[發布日期]', lunar: '', tag: '宣導', title: '入廟參拜禮儀', desc: '[衣著、敬香與拍攝規定]' },
    { id: 7, date: '[發布日期]', lunar: '', tag: '宣導', title: '[宣導主題]', desc: '[宣導內容摘要]' }
  ];

  // 明心講堂：category 為文章分類，可自行增減
  var SAMPLE_ARTICLES = [
    { id: 1, category: '神明典故', title: '關聖帝君為什麼又稱「恩主公」？', desc: '從關羽到帝君，民間信仰裡的稱號是怎麼來的。' },
    { id: 2, category: '參拜禮儀', title: '進廟拜拜，順序怎麼走？', desc: '先拜哪一爐、香怎麼上，一次說清楚。' },
    { id: 3, category: '問事須知', title: '擲筊怎麼看：聖筊、笑筊、陰筊', desc: '三種筊象各代表什麼，請示時該怎麼問。' },
    { id: 4, category: '神明典故', title: '神像手上那本書是什麼？', desc: '「夜讀春秋」的造型有什麼含意。' },
    { id: 5, category: '參拜禮儀', title: '供品怎麼準備？', desc: '鮮花、水果、素果，哪些合適、哪些要避開。' },
    { id: 6, category: '歲時節俗', title: '農曆六月廿四，關聖帝君聖誕', desc: '祝壽大典在做什麼，信眾可以怎麼參與。' }
  ];

  // 奉祀神尊：role 只有主祀神尊需要填；photo 留空會顯示預留框
  var SAMPLE_DEITIES = [
    { id: 1, name: '關聖帝君', role: '主祀神尊', photo: 'assets/img/deity-guansheng.jpg', intro: '[神尊介紹：聖號、由來與本宮奉祀緣起，約 150 字]', birthday: '[農曆日期]' },
    { id: 2, name: '玄天上帝', role: '', photo: '', intro: '[神尊介紹，約 100 字]', birthday: '[農曆日期]' },
    { id: 3, name: '包府王爺', role: '', photo: '', intro: '[神尊介紹，約 100 字]', birthday: '[農曆日期]' },
    { id: 4, name: '蕭府王爺', role: '', photo: '', intro: '[神尊介紹，約 100 字]', birthday: '[農曆日期]' },
    { id: 5, name: '福德正神', role: '', photo: '', intro: '[神尊介紹，約 100 字]', birthday: '[農曆日期]' }
  ];

  // 善款收支明細：url 為 PDF 檔的網址
  var SAMPLE_REPORTS = [
    { id: 1, title: '[年度月份] 收支明細', url: '#' },
    { id: 2, title: '[年度月份] 收支明細', url: '#' },
    { id: 3, title: '[年度月份] 收支明細', url: '#' }
  ];

  // 芳名錄：希望不具名者，name 填「善信」
  var SAMPLE_DONORS = [
    { id: 1, date: '[日期]', name: '[芳名]', amount: '[金額]', purpose: '[用途]' },
    { id: 2, date: '[日期]', name: '[芳名]', amount: '[金額]', purpose: '[用途]' },
    { id: 3, date: '[日期]', name: '[芳名]', amount: '[金額]', purpose: '[用途]' },
    { id: 4, date: '[日期]', name: '[芳名]', amount: '[金額]', purpose: '[用途]' }
  ];

  // ---------- 對外介面 ----------
  // 一律回傳 Promise，之後換成資料庫查詢時呼叫方式不變

  function copy(list) {
    return Promise.resolve(list.map(function (item) {
      return Object.assign({}, item);
    }));
  }

  window.QilinData = {
    getNews: function () { return copy(SAMPLE_NEWS); },
    getArticles: function () { return copy(SAMPLE_ARTICLES); },
    getDeities: function () { return copy(SAMPLE_DEITIES); },
    getReports: function () { return copy(SAMPLE_REPORTS); },
    getDonors: function () { return copy(SAMPLE_DONORS); }
  };
})();
