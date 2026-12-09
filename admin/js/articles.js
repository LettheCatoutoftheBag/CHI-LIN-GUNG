/* ==========================================================
   齊麟宮後台｜articles.js
   明心講堂管理頁：欄位設定
   ========================================================== */

(function () {
  'use strict';

  var admin = window.QilinAdmin;
  var ui = admin.ui;

  admin.start().then(function (context) {
    admin.manager(context, {
      table: 'site_articles',
      itemName: '文章',
      unit: '篇',
      listColumns: 'id,category,title,published_at,is_published,updated_at',
      order: [['published_at', false], ['id', false]],
      describe: function (row) {
        return { title: row.title, meta: [ui.formatDate(row.published_at), row.category] };
      },
      groupFilter: { column: 'category', allLabel: '全部分類' },
      publicLink: function (row) { return '../article.html?id=' + row.id; },
      publishedByDefault: false,
      fields: [
        { name: 'title', label: '標題', type: 'text', required: true, maxLength: 60 },
        {
          name: 'category', label: '分類', type: 'choice', required: true,
          base: ['神明典故', '參拜禮儀', '問事須知', '歲時節俗'],
          hint: '選「＋ 新增分類」可以加入新的分類，前台的篩選列會自動多一顆按鈕。'
        },
        {
          name: 'published_at', label: '發布日', type: 'date', required: true,
          hint: '顯示在文章上的日期。列表依這個日期由新到舊排列。'
        },
        {
          name: 'summary', label: '摘要', type: 'textarea', rows: 2, maxLength: 120,
          hint: '顯示在文章卡片上的一兩句話。'
        },
        {
          name: 'content', label: '內文', type: 'markup',
          hint: '照平常打字即可，空一行就是分段。需要小標題、條列、圖片時，用編輯區上方的按鈕。'
        }
      ]
    });
  });
})();
