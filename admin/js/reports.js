/* ==========================================================
   齊麟宮後台｜reports.js
   善款收支管理頁（只有管理員能使用）：欄位設定
   ========================================================== */

(function () {
  'use strict';

  var admin = window.QilinAdmin;

  // 2026-12-01 → 115 年 12 月收支明細
  function suggestedTitle(periodDate) {
    return (Number(periodDate.slice(0, 4)) - 1911) + ' 年 ' + Number(periodDate.slice(5, 7)) + ' 月收支明細';
  }

  admin.start({ adminOnly: true }).then(function (context) {
    admin.manager(context, {
      table: 'site_finance_reports',
      itemName: '收支明細',
      unit: '份',
      listColumns: 'id,title,file_url,period_date,is_published,updated_at',
      order: [['period_date', false], ['id', false]],
      describe: function (row) {
        return { title: row.title, meta: [row.period_date.slice(0, 4) + ' 年 ' + Number(row.period_date.slice(5, 7)) + ' 月'] };
      },
      publicLink: function (row) { return admin.siteUrl(row.file_url); },
      publishedByDefault: true,
      fields: [
        {
          name: 'period_date', label: '所屬月份', type: 'month', required: true,
          hint: '前台依月份由新到舊排列。'
        },
        {
          name: 'title', label: '顯示名稱', type: 'text', short: true, required: true, maxLength: 40,
          hint: '新增時會依月份自動帶入，可以自行修改。'
        },
        {
          name: 'file_url', label: 'PDF 檔', type: 'pdf', required: true,
          hint: '單檔上限 10 MB。檔案上傳後任何人拿到網址都能開啟，請先確認內容沒有個人資料。'
        }
      ],
      // 新增時，名稱跟著月份自動帶入；使用者自己改過名稱後就不再覆蓋
      onFormReady: function (controls, isNew) {
        if (!isNew) {
          return;
        }
        var lastSuggestion = '';
        function fill() {
          var current = controls.title.get();
          if (current === '' || current === lastSuggestion) {
            lastSuggestion = suggestedTitle(controls.period_date.get());
            controls.title.set(lastSuggestion);
          }
        }
        controls.period_date.onChange(fill);
        fill();
      }
    });
  });
})();
