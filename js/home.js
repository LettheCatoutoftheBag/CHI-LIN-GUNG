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

  data.getNews().then(function (news) {
    newsList.innerHTML = news.slice(0, 4).map(render.newsRow).join('');
  });

  data.getArticles().then(function (articles) {
    articleGrid.innerHTML = articles.slice(0, 3).map(function (item) {
      return render.articleCard(item, true);
    }).join('');
  });
})();
