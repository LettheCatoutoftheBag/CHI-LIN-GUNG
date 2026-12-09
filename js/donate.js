/* ==========================================================
   齊麟宮官網｜donate.js
   隨喜添香：善款收支明細（PDF 列表）、芳名錄
   ========================================================== */

(function () {
  'use strict';

  var data = window.QilinData;
  var render = window.QilinRender;

  var reportList = document.getElementById('report-list');
  var donorRows = document.getElementById('donor-rows');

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

  data.getDonors()
    .then(function (donors) {
      donorRows.innerHTML = donors.length
        ? donors.map(function (item) {
            return '' +
              '<tr>' +
                '<td>' + render.escapeHtml(item.date) + '</td>' +
                '<td>' + render.escapeHtml(item.name) + '</td>' +
                '<td class="is-number">' + render.escapeHtml(item.amount) + '</td>' +
                '<td>' + render.escapeHtml(item.purpose) + '</td>' +
              '</tr>';
          }).join('')
        : messageRow('芳名錄整理中。');
    })
    .catch(function (error) {
      render.reportError(error);
      donorRows.innerHTML = messageRow(render.errorText);
    });
})();
