/* ==========================================================
   齊麟宮後台｜deities.js
   奉祀神尊管理頁：欄位設定
   ========================================================== */

(function () {
  'use strict';

  var admin = window.QilinAdmin;

  admin.start().then(function (context) {
    admin.manager(context, {
      table: 'site_deities',
      itemName: '神尊',
      unit: '尊',
      listColumns: 'id,name,role,photo_url,birthday,sort_order,is_published,updated_at',
      order: [['sort_order', true], ['id', true]],
      describe: function (row) {
        return {
          title: row.name,
          meta: [row.role, row.birthday ? '聖誕 ' + row.birthday : '', '排序 ' + row.sort_order],
          thumb: row.photo_url
        };
      },
      publicLink: function () { return '../about.html#deity-track'; },
      publishedByDefault: false,
      // 新增時排在最後：目前最大的排序數字加 10
      defaults: function (rows) {
        var last = rows.reduce(function (max, row) { return Math.max(max, row.sort_order || 0); }, 0);
        return { sort_order: last + 10 };
      },
      fields: [
        {
          name: 'name', label: '聖號', type: 'text', short: true, required: true, maxLength: 12,
          hint: '聖號在前台以書法字顯示。字型檔目前只收錄現有神尊用到的字，新增神尊後如果聖號變成一般字體，請通知網站維護者更新字型。'
        },
        {
          name: 'role', label: '稱謂', type: 'text', short: true, nullable: true, maxLength: 12,
          placeholder: '例：主祀神尊',
          hint: '只有主祀神尊填「主祀神尊」，其餘留空。'
        },
        {
          name: 'photo_url', label: '神尊照片', type: 'image', nullable: true,
          hint: '直式照片最合適（寬 3：高 4）。上傳時會自動縮小，不必先處理。'
        },
        { name: 'intro', label: '神尊介紹', type: 'textarea', rows: 6, maxLength: 400 },
        {
          name: 'birthday', label: '聖誕千秋', type: 'text', short: true, maxLength: 20,
          placeholder: '例：農曆六月廿四'
        },
        {
          name: 'sort_order', label: '排列順序', type: 'integer', required: true, min: 0,
          hint: '數字小的排前面。主祀神尊建議填 10，其餘依序 20、30，中間留空號方便日後插入。'
        }
      ]
    });
  });
})();
