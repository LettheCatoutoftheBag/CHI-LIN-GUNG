/* ==========================================================
   齊麟宮後台｜ui.js
   各頁共用的小工具：文字處理、日期格式、訊息提示、對話框、錯誤訊息
   ========================================================== */

(function () {
  'use strict';

  var admin = window.QilinAdmin;

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // 2026-12-10 → 2026.12.10
  function formatDate(value) {
    return value ? String(value).slice(0, 10).replace(/-/g, '.') : '';
  }

  // 資料庫的時間戳記 → 2026.12.10 14:05（臺灣時間）
  function formatDateTime(value) {
    var date = new Date(value);
    if (!value || isNaN(date.getTime())) {
      return '';
    }
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Taipei',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(date).forEach(function (part) {
      parts[part.type] = part.value;
    });
    return parts.year + '.' + parts.month + '.' + parts.day + ' ' + parts.hour + ':' + parts.minute;
  }

  // 今天的日期（臺灣時間），格式 YYYY-MM-DD
  function today() {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date());
  }

  // ---------- 訊息提示 ----------
  function toast(message, isError) {
    var holder = document.getElementById('toasts');
    if (!holder) {
      holder = document.createElement('div');
      holder.id = 'toasts';
      holder.className = 'toasts';
      holder.setAttribute('aria-live', 'polite');
      document.body.appendChild(holder);
    }
    var item = document.createElement('div');
    item.className = 'toast' + (isError ? ' toast--error' : '');
    item.setAttribute('role', isError ? 'alert' : 'status');
    item.textContent = message;
    holder.appendChild(item);
    window.setTimeout(function () {
      item.remove();
    }, isError ? 7000 : 3500);
  }

  // ---------- 對話框 ----------
  // 共用的對話框。options：
  //   title、text：標題與說明
  //   fields：要填的欄位 [{ name, label, value, placeholder, required }]，沒有就是單純的確認框
  //   confirmLabel、cancelLabel、danger
  // 按確認時回傳各欄位的值（沒有欄位就回傳空物件），取消則回傳 null
  function openDialog(options) {
    return new Promise(function (resolve) {
      var fields = options.fields || [];
      var dialog = document.createElement('dialog');
      dialog.className = 'dialog';

      var fieldsHtml = fields.map(function (field) {
        return '' +
          '<label class="field">' +
            '<span class="field__label">' + escapeHtml(field.label) + '</span>' +
            '<input class="input" type="text" name="' + escapeHtml(field.name) + '"' +
              ' value="' + escapeHtml(field.value || '') + '"' +
              ' placeholder="' + escapeHtml(field.placeholder || '') + '"' +
              (field.required ? ' required' : '') + '>' +
          '</label>';
      }).join('');

      dialog.innerHTML = '' +
        '<form method="dialog">' +
          '<div class="dialog__body">' +
            '<h2 class="dialog__title">' + escapeHtml(options.title) + '</h2>' +
            (options.text ? '<p class="dialog__text">' + escapeHtml(options.text) + '</p>' : '') +
            (fieldsHtml ? '<div class="dialog__fields">' + fieldsHtml + '</div>' : '') +
          '</div>' +
          '<div class="dialog__buttons">' +
            '<button class="btn" type="button" data-role="cancel">' + escapeHtml(options.cancelLabel || '取消') + '</button>' +
            '<button class="btn ' + (options.danger ? 'btn--danger' : 'btn--primary') + '" type="submit">' +
              escapeHtml(options.confirmLabel || '確定') +
            '</button>' +
          '</div>' +
        '</form>';

      var result = null;

      dialog.querySelector('[data-role="cancel"]').addEventListener('click', function () {
        dialog.close();
      });

      dialog.querySelector('form').addEventListener('submit', function () {
        result = {};
        fields.forEach(function (field) {
          result[field.name] = dialog.querySelector('[name="' + field.name + '"]').value.trim();
        });
      });

      dialog.addEventListener('close', function () {
        dialog.remove();
        resolve(result);
      });

      document.body.appendChild(dialog);
      dialog.showModal();
    });
  }

  // 確認框：回傳 true 或 false
  function confirmAction(options) {
    return openDialog(options).then(function (result) {
      return result !== null;
    });
  }

  // ---------- 錯誤訊息 ----------
  // 把 Supabase 回傳的錯誤轉成看得懂的中文
  function describeError(error) {
    var message = (error && error.message) || '';
    var code = (error && error.code) || '';
    var status = error && (error.status || error.statusCode);

    if (/failed to fetch|networkerror|load failed/i.test(message) || (error && error.name === 'AuthRetryableFetchError')) {
      return '連線失敗，請檢查網路後再試一次。';
    }
    if (code === 'PGRST301' || code === 'PGRST303' || /jwt expired/i.test(message)) {
      return '登入已逾時，請重新登入後再試。';
    }
    if (code === '42501' || String(status) === '403' || /row-level security|permission denied/i.test(message)) {
      return '權限不足，無法完成這個動作。';
    }
    if (code === '23514') {
      return '資料不符合規則（例如金額不能是負數），請檢查後再試。';
    }
    if (code === '23502') {
      return '有必填的欄位沒有填。';
    }
    if (String(status) === '413' || /exceeded the maximum allowed size|too large/i.test(message)) {
      return '檔案太大，單檔上限是 10 MB。';
    }
    if (String(status) === '415' || /mime type .* is not supported/i.test(message)) {
      return '不支援這種檔案格式。';
    }
    return '發生錯誤：' + (message || '原因不明') + '。';
  }

  admin.ui = {
    escapeHtml: escapeHtml,
    formatDate: formatDate,
    formatDateTime: formatDateTime,
    today: today,
    toast: toast,
    dialog: openDialog,
    confirm: confirmAction,
    describeError: describeError
  };
})();
