/* ==========================================================
   齊麟宮後台｜log.js
   異動紀錄頁（只有管理員能使用）。
   紀錄由資料庫的觸發程序自動寫入，這一頁只負責顯示，不能修改。
   ========================================================== */

(function () {
  'use strict';

  var admin = window.QilinAdmin;
  var ui = admin.ui;

  var LIMIT = 300;   // 顯示最近幾筆

  var TABLE_LABEL = {
    site_news: '歲時盛事',
    site_articles: '明心講堂',
    site_deities: '奉祀神尊',
    site_finance_reports: '善款收支',
    site_donors: '芳名錄'
  };

  var ACTION_LABEL = {
    insert: '新增',
    update: '修改',
    publish: '發布',
    unpublish: '下架',
    delete: '刪除'
  };

  admin.start({ adminOnly: true }).then(function (context) {
    var tableSelect = document.getElementById('table-filter');
    var staffSelect = document.getElementById('staff-filter');
    var countText = document.getElementById('count');
    var logTable = document.getElementById('log');
    var logRows = document.getElementById('log-rows');
    var message = document.getElementById('list-message');
    var entries = [];

    function showMessage(text) {
      message.hidden = !text;
      message.textContent = text || '';
      logTable.hidden = Boolean(text);
    }

    function render() {
      var matched = entries.filter(function (entry) {
        if (tableSelect.value && entry.table_name !== tableSelect.value) { return false; }
        if (staffSelect.value && entry.staff_name !== staffSelect.value) { return false; }
        return true;
      });

      countText.textContent = '顯示 ' + matched.length + ' 筆' + (entries.length === LIMIT ? '（只列出最近 ' + LIMIT + ' 筆）' : '');

      if (!entries.length) {
        showMessage('還沒有任何異動紀錄。');
        return;
      }
      if (!matched.length) {
        showMessage('沒有符合條件的紀錄。');
        return;
      }
      showMessage('');
      logRows.innerHTML = matched.map(function (entry) {
        return '' +
          '<tr>' +
            '<td class="log__time">' + ui.formatDateTime(entry.changed_at) + '</td>' +
            '<td>' + ui.escapeHtml(entry.staff_name || '（不明）') + '</td>' +
            '<td>' + ui.escapeHtml(TABLE_LABEL[entry.table_name] || entry.table_name) + '</td>' +
            '<td class="log__action log__action--' + ui.escapeHtml(entry.action) + '">' + ui.escapeHtml(ACTION_LABEL[entry.action] || entry.action) + '</td>' +
            '<td class="log__title">' + ui.escapeHtml(entry.row_title) + '</td>' +
          '</tr>';
      }).join('');
    }

    function fillStaffFilter() {
      var names = [];
      entries.forEach(function (entry) {
        if (entry.staff_name && names.indexOf(entry.staff_name) === -1) {
          names.push(entry.staff_name);
        }
      });
      staffSelect.innerHTML = '<option value="">全部人員</option>' + names.map(function (name) {
        return '<option value="' + ui.escapeHtml(name) + '">' + ui.escapeHtml(name) + '</option>';
      }).join('');
    }

    tableSelect.innerHTML = '<option value="">全部單元</option>' + Object.keys(TABLE_LABEL).map(function (key) {
      return '<option value="' + key + '">' + TABLE_LABEL[key] + '</option>';
    }).join('');

    tableSelect.addEventListener('input', render);
    staffSelect.addEventListener('input', render);

    context.client.from('site_change_log')
      .select('id,changed_at,staff_name,table_name,action,row_title')
      .order('changed_at', { ascending: false })
      .order('id', { ascending: false })
      .limit(LIMIT)
      .then(function (response) {
        if (response.error) {
          throw response.error;
        }
        entries = response.data || [];
        fillStaffFilter();
        render();
      })
      .catch(function (error) {
        countText.textContent = '';
        showMessage(ui.describeError(error));
      });
  });
})();
