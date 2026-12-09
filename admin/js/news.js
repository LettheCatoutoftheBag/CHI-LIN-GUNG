/* ==========================================================
   齊麟宮後台｜news.js
   歲時盛事管理頁：欄位設定
   ========================================================== */

(function () {
  'use strict';

  var admin = window.QilinAdmin;
  var ui = admin.ui;

  admin.start().then(function (context) {
    admin.manager(context, {
      table: 'site_news',
      itemName: '消息',
      unit: '則',
      listColumns: 'id,display_date,tag,title,is_published,updated_at',
      order: [['display_date', false], ['id', false]],
      describe: function (row) {
        return { title: row.title, meta: [ui.formatDate(row.display_date), row.tag] };
      },
      groupFilter: { column: 'tag', allLabel: '全部類型' },
      publicLink: function (row) { return '../news.html?id=' + row.id; },
      publishedByDefault: false,
      fields: [
        { name: 'title', label: '標題', type: 'text', required: true, maxLength: 60 },
        {
          name: 'tag', label: '類型', type: 'choice', required: true,
          base: ['公告', '祭典', '活動', '宣導'],
          hint: '選「＋ 新增類型」可以加入新的類型，前台的篩選列會自動多一顆按鈕。'
        },
        {
          name: 'display_date', label: '顯示日期', type: 'date', required: true,
          hint: '公告填發布日；祭典與活動填舉辦日。列表依這個日期由新到舊排列。'
        },
        {
          name: 'lunar_text', label: '農曆說明', type: 'text', short: true, nullable: true, maxLength: 20,
          placeholder: '例：農曆正月初一',
          hint: '顯示在日期下方；沒有就留空。'
        },
        {
          name: 'summary', label: '摘要', type: 'textarea', rows: 2, maxLength: 120,
          hint: '顯示在列表上的一兩句話。'
        },
        {
          name: 'content', label: '內文', type: 'markup',
          hint: '照平常打字即可，空一行就是分段。需要小標題、條列、圖片時，用編輯區上方的按鈕。'
        }
      ]
    });
  });
})();
