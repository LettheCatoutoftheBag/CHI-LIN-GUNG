/* ==========================================================
   齊麟宮官網｜home.js
   首頁：顯示最新 4 則消息與 3 篇文章
   ========================================================== */

(function () {
  'use strict';

  var data = window.QilinData;
  var render = window.QilinRender;

  var newsList = document.getElementById('home-news');
  var articleGrid = document.getElementById('home-articles');

  data.getNews()
    .then(function (news) {
      newsList.innerHTML = news.length
        ? news.slice(0, 4).map(render.newsRow).join('')
        : '<li class="empty-state">目前沒有消息。</li>';
    })
    .catch(function (error) {
      render.reportError(error);
      newsList.innerHTML = '<li class="empty-state">' + render.errorText + '</li>';
    });

  data.getArticles()
    .then(function (articles) {
      articleGrid.innerHTML = articles.length
        ? articles.slice(0, 3).map(function (item) { return render.articleCard(item, true); }).join('')
        : '<p class="empty-state empty-state--on-dark">文章整理中。</p>';
    })
    .catch(function (error) {
      render.reportError(error);
      articleGrid.innerHTML = '<p class="empty-state empty-state--on-dark">' + render.errorText + '</p>';
    });
})();
