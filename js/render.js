/* ==========================================================
   齊麟宮官網｜render.js
   各頁共用的畫面產生函式：消息列、文章卡片、圖示
   ========================================================== */

(function () {
  'use strict';

  // 把資料裡的文字轉成安全的 HTML，避免內容中的符號破壞版面
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // 消息類型對應的標籤樣式（見 components.css 的 .pill--*）
  var TAG_CLASS = {
    '公告': 'pill--notice',
    '祭典': 'pill--ritual',
    '活動': 'pill--event',
    '宣導': 'pill--advocacy'
  };

  // 文章分類對應的卡片書法字；未列出的分類用「信」
  var CATEGORY_MARK = {
    '神明典故': '義',
    '參拜禮儀': '禮',
    '問事須知': '誠',
    '歲時節俗': '敬'
  };

  var ICONS = {
    pin: '<svg class="visit-item__icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"></path><circle cx="12" cy="10.5" r="2.3"></circle></svg>',
    clock: '<svg class="visit-item__icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"></circle><path d="M12 7.5V12l3 2"></path></svg>',
    chat: '<svg class="visit-item__icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5c0 4.1-4 7.5-9 7.5-1 0-2-.1-2.9-.4L4 20l1.3-3.6C3.9 15.1 3 13.4 3 11.5 3 7.4 7 4 12 4s9 3.4 9 7.5z"></path></svg>',
    chatSmall: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5c0 4.1-4 7.5-9 7.5-1 0-2-.1-2.9-.4L4 20l1.3-3.6C3.9 15.1 3 13.4 3 11.5 3 7.4 7 4 12 4s9 3.4 9 7.5z"></path></svg>',
    share: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.5"></circle><circle cx="18" cy="6" r="2.5"></circle><circle cx="18" cy="18" r="2.5"></circle><path d="M8.2 10.9l7.6-3.8M8.2 13.1l7.6 3.8"></path></svg>',
    file: '<svg class="report-row__icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3.5h7l4 4V20.5H7z"></path><path d="M14 3.5v4h4M9.5 13h5M9.5 16.5h5"></path></svg>',
    prev: '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 5.5L8 12l6.5 6.5"></path></svg>',
    next: '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 5.5L16 12l-6.5 6.5"></path></svg>'
  };

  // 類型標籤，例：<span class="pill pill--ritual">祭典</span>
  function tagPill(tag) {
    return '<span class="pill ' + (TAG_CLASS[tag] || '') + '">' + escapeHtml(tag) + '</span>';
  }

  // 一則消息；整列可點，連到內文頁 news.html
  function newsRow(item) {
    var lunar = item.lunar ? '<span class="news-row__lunar">' + escapeHtml(item.lunar) + '</span>' : '';
    return '' +
      '<li class="news-row">' +
        '<a class="news-row__link" href="news.html?id=' + encodeURIComponent(item.id) + '">' +
          '<span class="news-row__date"><span class="news-row__day">' + escapeHtml(item.date) + '</span>' + lunar + '</span>' +
          tagPill(item.tag) +
          '<span class="news-row__body">' +
            '<span class="news-row__title">' + escapeHtml(item.title) + '</span>' +
            '<span class="news-row__desc">' + escapeHtml(item.desc) + '</span>' +
          '</span>' +
        '</a>' +
      '</li>';
  }

  // 一張文章卡片；整張可點，連到內文頁 article.html。dark 為 true 時用深色底
  function articleCard(item, dark) {
    var mark = CATEGORY_MARK[item.category] || '信';
    return '' +
      '<a class="article-card' + (dark ? ' article-card--dark' : '') + '" href="article.html?id=' + encodeURIComponent(item.id) + '">' +
        '<span class="article-card__mark" aria-hidden="true">' + mark + '</span>' +
        '<span class="article-card__cat">' + escapeHtml(item.category) + '</span>' +
        '<span class="article-card__title">' + escapeHtml(item.title) + '</span>' +
        '<span class="article-card__desc">' + escapeHtml(item.desc) + '</span>' +
        '<span class="article-card__more">閱讀全文 →</span>' +
      '</a>';
  }

  // 資料讀取失敗時，畫面顯示的文字；詳細原因寫在瀏覽器的主控台（按 F12 查看）
  var ERROR_TEXT = '資料暫時無法載入，請稍後再試。';

  function reportError(error) {
    console.error('[齊麟宮官網] 資料讀取失敗：', error);
  }

  window.QilinRender = {
    escapeHtml: escapeHtml,
    icons: ICONS,
    tagPill: tagPill,
    newsRow: newsRow,
    articleCard: articleCard,
    errorText: ERROR_TEXT,
    reportError: reportError
  };
})();
