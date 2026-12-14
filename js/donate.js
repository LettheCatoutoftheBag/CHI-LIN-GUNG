/* ==========================================================
   齊麟宮官網｜donate.js
   隨喜添香：善款收支明細（PDF 列表）、芳名錄（依月份瀏覽）
   ========================================================== */

(function () {
  'use strict';

  var data = window.QilinData;
  var render = window.QilinRender;

  var reportList = document.getElementById('report-list');
  var donorRows = document.getElementById('donor-rows');
  var donorToolbar = document.getElementById('donor-toolbar');
  var donorMonth = document.getElementById('donor-month');
  var donorCount = document.getElementById('donor-count');

  function messageRow(text) {
    return '<tr><td colspan="4" class="empty-state">' + text + '</td></tr>';
  }

  data.getReports()
    .then(function (reports) {
      reportList.innerHTML = reports.length
        ? reports.map(function (item) {
            return '' +
              '<a class="report-row" href="' + render.escapeHtml(item.url) + '" target="_blank" rel="noopener">' +
                render.icons.file +
                '<span class="report-row__title">' + render.escapeHtml(item.title) + '</span>' +
                '<span class="report-row__action">開啟 PDF →</span>' +
              '</a>';
          }).join('')
        : '<p class="empty-state">收支明細整理中。</p>';
    })
    .catch(function (error) {
      render.reportError(error);
      reportList.innerHTML = '<p class="empty-state">' + render.errorText + '</p>';
    });

  // ---------- 芳名錄：一次顯示一個月，用月份選單切換 ----------

  var latestRequest = 0;   // 快速連續切換月份時，只採用最後一次的結果

  function donorRow(item) {
    return '' +
      '<tr>' +
        '<td>' + render.escapeHtml(item.date) + '</td>' +
        '<td>' + render.escapeHtml(item.name) + '</td>' +
        '<td>' + render.escapeHtml(item.gift) + '</td>' +
        '<td>' + render.escapeHtml(item.purpose) + '</td>' +
      '</tr>';
  }

  function showMonth(month) {
    var request = latestRequest += 1;
    donorRows.innerHTML = messageRow('載入中…');
    donorCount.textContent = '';

    data.getDonors(month)
      .then(function (donors) {
        if (request !== latestRequest) {
          return;
        }
        donorRows.innerHTML = donors.length ? donors.map(donorRow).join('') : messageRow('這個月沒有資料。');
        donorCount.textContent = '共 ' + donors.length + ' 筆';
      })
      .catch(function (error) {
        if (request !== latestRequest) {
          return;
        }
        render.reportError(error);
        donorRows.innerHTML = messageRow(render.errorText);
      });
  }

  // 網址帶有 ?month=2026-11 時，直接顯示那個月（方便把某個月的連結傳給別人）
  function monthFromUrl() {
    return new URLSearchParams(location.search).get('month') || '';
  }

  // 把目前選的月份記在網址上；選的是預設月份時不用記
  function rememberMonth(month, isDefault) {
    if (!window.history || !history.replaceState || location.protocol === 'file:') {
      return;
    }
    var url = new URL(location.href);
    if (isDefault) {
      url.searchParams.delete('month');
    } else {
      url.searchParams.set('month', month);
    }
    history.replaceState(null, '', url);
  }

  data.getDonorMonths()
    .then(function (months) {
      if (!months.length) {
        donorRows.innerHTML = messageRow('芳名錄整理中。');
        return;
      }

      donorMonth.innerHTML = months.map(function (item) {
        return '<option value="' + render.escapeHtml(item.value) + '">' + render.escapeHtml(item.label) + '</option>';
      }).join('');

      // 預設顯示「到這個月為止，最新有資料的月份」。平常就是當月；
      // 當月還沒有登記時顯示上一個有資料的月份。日期誤填成未來的資料不會變成預設畫面。
      var thisMonth = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date()).slice(0, 7);
      var notFuture = months.filter(function (item) { return item.value <= thisMonth; })[0];
      var defaultMonth = (notFuture || months[0]).value;

      // 網址指定的月份有資料時，以網址為準
      var wanted = monthFromUrl();
      var hasWanted = months.some(function (item) { return item.value === wanted; });
      donorMonth.value = hasWanted ? wanted : defaultMonth;
      donorToolbar.hidden = false;
      showMonth(donorMonth.value);

      donorMonth.addEventListener('change', function () {
        rememberMonth(donorMonth.value, donorMonth.value === defaultMonth);
        showMonth(donorMonth.value);
      });
    })
    .catch(function (error) {
      render.reportError(error);
      donorRows.innerHTML = messageRow(render.errorText);
    });
})();
