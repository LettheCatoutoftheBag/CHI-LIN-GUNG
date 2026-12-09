/* ==========================================================
   齊麟宮官網｜lectures.js
   明心講堂：文章分類篩選、文章卡片
   分類按鈕依文章資料自動產生，新增分類不必改這裡
   ========================================================== */

(function () {
  'use strict';

  var data = window.QilinData;
  var render = window.QilinRender;

  var filterEl = document.getElementById('article-filter');
  var countEl = document.getElementById('article-count');
  var gridEl = document.getElementById('article-grid');

  var allArticles = [];
  var categories = ['全部'];
  var state = { category: '全部' };

  function renderFilter() {
    filterEl.innerHTML = categories.map(function (name) {
      var pressed = name === state.category ? 'true' : 'false';
      return '<button type="button" class="filter__btn" data-category="' + render.escapeHtml(name) + '" aria-pressed="' + pressed + '">' + render.escapeHtml(name) + '</button>';
    }).join('');
  }

  function renderGrid() {
    var items = allArticles.filter(function (item) {
      return state.category === '全部' || item.category === state.category;
    });

    countEl.textContent = '共 ' + items.length + ' 篇';
    gridEl.innerHTML = items.length
      ? items.map(function (item) { return render.articleCard(item, false); }).join('')
      : '<p class="empty-state">這個分類目前沒有文章。</p>';
  }

  filterEl.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-category]');
    if (!btn) {
      return;
    }
    state.category = btn.getAttribute('data-category');
    renderFilter();
    renderGrid();
  });

  data.getArticles()
    .then(function (articles) {
      allArticles = articles;
      articles.forEach(function (item) {
        if (item.category && categories.indexOf(item.category) === -1) {
          categories.push(item.category);
        }
      });
      renderFilter();
      renderGrid();
    })
    .catch(function (error) {
      render.reportError(error);
      countEl.textContent = '';
      gridEl.innerHTML = '<p class="empty-state">' + render.errorText + '</p>';
    });
})();
