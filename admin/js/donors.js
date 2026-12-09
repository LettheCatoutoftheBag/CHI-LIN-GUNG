/* ==========================================================
   齊麟宮後台｜donors.js
   芳名錄管理頁（只有管理員能使用）：欄位設定
   ========================================================== */

(function () {
  'use strict';

  var admin = window.QilinAdmin;
  var ui = admin.ui;

  admin.start({ adminOnly: true }).then(function (context) {
    admin.manager(context, {
      table: 'site_donors',
      itemName: '芳名',
      unit: '筆',
      listColumns: 'id,donated_at,display_name,amount,purpose,is_published,updated_at',
      order: [['donated_at', false], ['id', false]],
      describe: function (row) {
        return {
          title: row.display_name + '　' + Number(row.amount).toLocaleString('zh-TW') + ' 元',
          meta: [ui.formatDate(row.donated_at), row.purpose]
        };
      },
      publishedByDefault: true,
      fields: [
        { name: 'donated_at', label: '捐款日期', type: 'date', required: true },
        {
          name: 'display_name', label: '芳名', type: 'text', short: true, required: true, maxLength: 30,
          hint: '希望不具名的人填「善信」。這一欄會公開顯示在網站上，請不要填電話或地址。'
        },
        {
          name: 'amount', label: '金額', type: 'integer', required: true, min: 0,
          hint: '新臺幣元，只填數字。'
        },
        {
          name: 'purpose', label: '用途', type: 'text', short: true, maxLength: 20,
          placeholder: '例：香油'
        }
      ]
    });
  });
})();
