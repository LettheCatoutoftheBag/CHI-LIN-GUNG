/* ==========================================================
   齊麟宮後台｜donors.js
   芳名錄管理頁（只有管理員能使用）：欄位設定

   每一筆是「金錢」或「物品」其中一種：
     金錢 → 填金額
     物品 → 填物品內容（例：白米 50 斤），不折算金額
   同一個人同時捐贈金錢和物品，請登記成兩筆。
   ========================================================== */

(function () {
  'use strict';

  var admin = window.QilinAdmin;
  var ui = admin.ui;

  var TYPE_LABEL = { money: '金錢', goods: '物品' };

  // 列表與前台顯示的「敬獻」內容
  function giftText(row) {
    return row.donation_type === 'goods'
      ? row.item_text
      : Number(row.amount).toLocaleString('zh-TW') + ' 元';
  }

  admin.start({ adminOnly: true }).then(function (context) {
    admin.manager(context, {
      table: 'site_donors',
      itemName: '芳名',
      unit: '筆',
      listColumns: 'id,donated_at,display_name,donation_type,amount,item_text,purpose,is_published,updated_at',
      order: [['donated_at', false], ['id', false]],
      describe: function (row) {
        return {
          title: row.display_name + '　' + giftText(row),
          meta: [ui.formatDate(row.donated_at), TYPE_LABEL[row.donation_type], row.purpose]
        };
      },
      groupFilter: { column: 'donation_type', allLabel: '全部類別', labels: TYPE_LABEL },
      publishedByDefault: true,
      fields: [
        { name: 'donated_at', label: '捐贈日期', type: 'date', required: true },
        {
          name: 'display_name', label: '芳名', type: 'text', short: true, required: true, maxLength: 30,
          hint: '希望不具名的人填「善信」。這一欄會公開顯示在網站上，請不要填電話或地址。'
        },
        {
          name: 'donation_type', label: '類別', type: 'options', required: true,
          options: [
            { value: 'money', label: TYPE_LABEL.money },
            { value: 'goods', label: TYPE_LABEL.goods }
          ]
        },
        {
          name: 'amount', label: '金額', type: 'integer', required: true, min: 1,
          showWhen: { field: 'donation_type', value: 'money' },
          hiddenValue: null,
          hint: '新臺幣元，只填數字。'
        },
        {
          name: 'item_text', label: '物品內容', type: 'text', short: true, required: true, maxLength: 60,
          showWhen: { field: 'donation_type', value: 'goods' },
          hiddenValue: '',
          placeholder: '例：白米 50 斤',
          hint: '品名和數量寫在一起。這一欄會公開顯示在芳名錄。物品不折算金額。'
        },
        {
          name: 'purpose', label: '用途', type: 'text', short: true, maxLength: 20,
          placeholder: '例：香油'
        }
      ]
    });
  });
})();
