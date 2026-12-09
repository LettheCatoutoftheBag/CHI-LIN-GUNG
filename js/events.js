/* ==========================================================
   齊麟宮官網｜events.js
   歲時盛事：類型標籤篩選、消息列表、分頁
   ========================================================== */

(function () {
  'use strict';

  var data = window.QilinData;
  var render = window.QilinRender;
  var perPage = window.SITE_CONFIG.newsPerPage;

  // 篩選用的標籤；要增減類型時改這裡，並在 render.js 的 TAG_CLASS 補上樣式
  var TAGS = ['全部', '公告', '祭典', '活動', '宣導'];

  var filterEl = document.getElementById('news-filter');
  var countEl = document.getElementById('news-count');
  var listEl = document.getElementById('news-list');
  var pagerEl = document.getElementById('news-pagination');

  var allNews = [];
  var state = { tag: '全部', page: 1 };

  function filtered() {
    return allNews.filter(function (item) {
      return state.tag === '全部' || item.tag === state.tag;
    });
  }

  function renderFilter() {
    filterEl.innerHTML = TAGS.map(function (tag) {
      var pressed = tag === state.tag ? 'true' : 'false';
      return '<button type="button" class="filter__btn" data-tag="' + tag + '" aria-pressed="' + pressed + '">' + tag + '</button>';
    }).join('');
  }

  function renderList() {
    var items = filtered();
    var pages = Math.max(1, Math.ceil(items.length / perPage));
    state.page = Math.min(state.page, pages);

    var start = (state.page - 1) * perPage;
    var visible = items.slice(start, start + perPage);

    countEl.textContent = '共 ' + items.length + ' 則';
    listEl.innerHTML = visible.length
      ? visible.map(render.newsRow).join('')
      : '<li class="empty-state">這個類型目前沒有消息。</li>';

    renderPager(pages);
  }

  function renderPager(pages) {
    if (pages <= 1) {
      pagerEl.innerHTML = '';
      return;
    }

    var html = '<button type="button" class="pagination__btn" data-page="' + (state.page - 1) + '"' + (state.page === 1 ? ' disabled' : '') + '>上一頁</button>';
    for (var p = 1; p <= pages; p += 1) {
      var current = p === state.page ? ' aria-current="page"' : '';
      html += '<button type="button" class="pagination__btn" data-page="' + p + '"' + current + ' aria-label="第 ' + p + ' 頁">' + p + '</button>';
    }
    html += '<button type="button" class="pagination__btn" data-page="' + (state.page + 1) + '"' + (state.page === pages ? ' disabled' : '') + '>下一頁</button>';
    pagerEl.innerHTML = html;
  }

  filterEl.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-tag]');
    if (!btn) {
      return;
    }
    state.tag = btn.getAttribute('data-tag');
    state.page = 1;
    renderFilter();
    renderList();
  });

  pagerEl.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-page]');
    if (!btn || btn.disabled) {
      return;
    }
    state.page = Number(btn.getAttribute('data-page'));
    renderList();
    listEl.scrollIntoView({ block: 'start' });
  });

  renderFilter();
  data.getNews().then(function (news) {
    allNews = news;
    renderList();
  });
})();
