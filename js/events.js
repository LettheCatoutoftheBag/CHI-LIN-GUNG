/* ==========================================================
   齊麟宮官網｜events.js
   歲時盛事：類型標籤篩選、消息列表、分頁
   ========================================================== */

(function () {
  'use strict';

  var data = window.QilinData;
  var render = window.QilinRender;
  var perPage = window.SITE_CONFIG.newsPerPage;

  // 標籤的固定順序。資料裡若出現這裡沒有的類型，會自動接在後面；
  // 要讓新類型有專屬顏色，到 render.js 的 TAG_CLASS 與 components.css 的 .pill--* 補上
  var BASE_TAGS = ['公告', '祭典', '活動', '宣導'];

  var filterEl = document.getElementById('news-filter');
  var countEl = document.getElementById('news-count');
  var listEl = document.getElementById('news-list');
  var pagerEl = document.getElementById('news-pagination');

  var allNews = [];
  var tags = ['全部'].concat(BASE_TAGS);
  var state = { tag: '全部', page: 1 };

  function filtered() {
    return allNews.filter(function (item) {
      return state.tag === '全部' || item.tag === state.tag;
    });
  }

  function renderFilter() {
    filterEl.innerHTML = tags.map(function (tag) {
      var pressed = tag === state.tag ? 'true' : 'false';
      return '<button type="button" class="filter__btn" data-tag="' + render.escapeHtml(tag) + '" aria-pressed="' + pressed + '">' + render.escapeHtml(tag) + '</button>';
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
  data.getNews()
    .then(function (news) {
      allNews = news;
      news.forEach(function (item) {
        if (item.tag && tags.indexOf(item.tag) === -1) {
          tags.push(item.tag);
        }
      });
      renderFilter();
      renderList();
    })
    .catch(function (error) {
      render.reportError(error);
      countEl.textContent = '';
      listEl.innerHTML = '<li class="empty-state">' + render.errorText + '</li>';
    });
})();
