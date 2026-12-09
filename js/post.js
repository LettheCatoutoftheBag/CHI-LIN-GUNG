/* ==========================================================
   齊麟宮官網｜post.js
   內文頁：news.html（消息）與 article.html（文章）共用。
   頁面在 <body data-post-type="news"> 或 "article" 標明類型，
   網址上的 ?id=數字 決定顯示哪一則。
   ========================================================== */

(function () {
  'use strict';

  var data = window.QilinData;
  var render = window.QilinRender;
  var markup = window.QilinMarkup;

  var type = document.body.getAttribute('data-post-type');
  var id = new URLSearchParams(window.location.search).get('id');

  var postEl = document.getElementById('post');
  var crumbEl = document.getElementById('crumb-title');
  var moreEl = document.getElementById('post-more');
  var moreListEl = document.getElementById('post-more-list');

  // 兩種內文頁的差異都集中在這裡
  var KIND = {
    news: {
      load: data.getNewsItem,
      loadList: data.getNews,
      listUrl: 'events.html',
      listName: '歲時盛事',
      notFound: '找不到這則消息，可能已經下架。',
      meta: function (post) {
        var lunar = post.lunar ? '<span>' + render.escapeHtml(post.lunar) + '</span>' : '';
        return render.tagPill(post.tag) + '<span class="post__date">' + render.escapeHtml(post.date) + '</span>' + lunar;
      },
      moreItem: render.newsRow
    },
    article: {
      load: data.getArticle,
      loadList: data.getArticles,
      listUrl: 'lectures.html',
      listName: '明心講堂',
      notFound: '找不到這篇文章，可能已經下架。',
      meta: function (post) {
        return '<span class="post__category">' + render.escapeHtml(post.category) + '</span>' +
          '<span class="post__date">' + render.escapeHtml(post.date) + '</span>';
      },
      moreItem: function (item) { return render.articleCard(item, false); }
    }
  };

  var kind = KIND[type];

  function backButton() {
    return '<a class="btn btn--outline-ink" href="' + kind.listUrl + '">← 回' + kind.listName + '</a>';
  }

  function showMessage(text) {
    crumbEl.textContent = '';
    postEl.innerHTML = '<div class="post__message"><p>' + text + '</p>' + backButton() + '</div>';
  }

  function showPost(post) {
    // 瀏覽器分頁標題與搜尋引擎看到的摘要，換成這一則的內容
    document.title = post.title + '｜齊麟宮';
    var description = document.querySelector('meta[name="description"]');
    if (description && post.desc) {
      description.setAttribute('content', post.desc);
    }

    crumbEl.textContent = post.title;

    var lead = post.desc ? '<p class="post__lead">' + render.escapeHtml(post.desc) + '</p>' : '';
    var body = post.content ? '<div class="post__body">' + markup.toHtml(post.content) + '</div>' : '';

    postEl.innerHTML = '' +
      '<div class="post__meta">' + kind.meta(post) + '</div>' +
      '<h1 class="post__title">' + render.escapeHtml(post.title) + '</h1>' +
      lead +
      body +
      '<div class="post__foot">' +
        backButton() +
        '<button type="button" class="btn btn--outline-ink" id="copy-link">複製連結</button>' +
        '<span class="post__copy-status" id="copy-status" role="status"></span>' +
      '</div>';

    document.getElementById('copy-link').addEventListener('click', copyLink);
  }

  // 複製這一頁的網址，方便貼到 LINE 分享
  function copyLink() {
    var status = document.getElementById('copy-status');
    var done = function () { status.textContent = '已複製，可以貼到 LINE 分享。'; };
    var failed = function () { status.textContent = '無法自動複製，請長按或選取網址列的網址。'; };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(window.location.href).then(done).catch(failed);
    } else {
      failed();
    }
  }

  // 文末列出另外三則，讓讀者可以接著看
  function showMore(currentId) {
    kind.loadList()
      .then(function (items) {
        var others = items.filter(function (item) { return item.id !== currentId; }).slice(0, 3);
        if (!others.length) {
          return;
        }
        moreListEl.innerHTML = others.map(kind.moreItem).join('');
        moreEl.hidden = false;
      })
      .catch(render.reportError);
  }

  kind.load(id)
    .then(function (post) {
      if (!post) {
        showMessage(kind.notFound);
        return;
      }
      showPost(post);
      showMore(post.id);
    })
    .catch(function (error) {
      render.reportError(error);
      showMessage(render.errorText);
    });
})();
