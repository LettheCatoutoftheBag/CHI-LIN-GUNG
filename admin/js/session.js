/* ==========================================================
   齊麟宮後台｜session.js
   每一頁開頭都要做的事：確認已登入、確認在人員名單上、產生頁首導覽。

   用法（各頁的 js 開頭）：
     QilinAdmin.start({ adminOnly: false }).then(function (context) { ... });
   context 內容：{ client, user, staff: { display_name, role }, isAdmin }

   提醒：這裡的檢查只決定「畫面顯示什麼」。真正擋住未授權讀寫的
   是資料庫的權限設定（database/04_admin.sql），就算有人繞過這支
   程式，也讀不到草稿、寫不進資料。
   ========================================================== */

(function () {
  'use strict';

  var admin = window.QilinAdmin;
  var ui = admin.ui;

  var NAV = [
    { page: 'news', href: 'news.html', label: '歲時盛事' },
    { page: 'articles', href: 'articles.html', label: '明心講堂' },
    { page: 'deities', href: 'deities.html', label: '奉祀神尊' },
    { page: 'reports', href: 'reports.html', label: '善款收支', adminOnly: true },
    { page: 'donors', href: 'donors.html', label: '芳名錄', adminOnly: true },
    { page: 'log', href: 'log.html', label: '異動紀錄', adminOnly: true }
  ];

  var ROLE_LABEL = { admin: '管理員', editor: '編輯者' };

  // 永遠不會完成的 Promise：用在「這一頁不該繼續往下執行」的情況
  function halt() {
    return new Promise(function () {});
  }

  // 整頁訊息（載入中、沒有權限等）。button：{ label, onClick }
  function showState(title, text, button) {
    var state = document.getElementById('admin-state');
    var main = document.getElementById('admin-main');
    if (main) {
      main.hidden = true;
    }
    state.hidden = false;
    state.innerHTML = '' +
      '<h1 class="page-state__title">' + ui.escapeHtml(title) + '</h1>' +
      '<p>' + ui.escapeHtml(text) + '</p>' +
      (button ? '<button class="btn" type="button">' + ui.escapeHtml(button.label) + '</button>' : '');
    if (button) {
      state.querySelector('button').addEventListener('click', button.onClick);
    }
  }

  function goToLogin() {
    var page = location.pathname.split('/').pop() || '';
    location.replace('index.html' + (page && page !== 'index.html' ? '?next=' + encodeURIComponent(page) : ''));
  }

  function signOut() {
    // 不論伺服器有沒有回應，都回到登入頁
    return admin.client.auth.signOut().then(goHome, goHome);
    function goHome() {
      location.replace('index.html');
    }
  }

  function renderHeader(staff) {
    var current = document.body.getAttribute('data-page');
    var isAdmin = staff.role === 'admin';
    var links = '';

    NAV.forEach(function (item, index) {
      if (item.adminOnly && !isAdmin) {
        return;
      }
      if (item.adminOnly && !NAV[index - 1].adminOnly) {
        links += '<span class="topnav__divider" aria-hidden="true"></span>';
      }
      links += '<a class="topnav__link" href="' + item.href + '"' +
        (item.page === current ? ' aria-current="page"' : '') + '>' + item.label + '</a>';
    });

    document.getElementById('admin-header').innerHTML = '' +
      '<header class="topbar">' +
        '<div class="topbar__inner">' +
          '<a class="topbar__brand" href="news.html">' +
            '<img src="../assets/img/seal.svg" alt="">齊麟宮<small>後台</small>' +
          '</a>' +
          '<div class="topbar__user">' +
            '<span class="topbar__name">' + ui.escapeHtml(staff.display_name) +
              '<span class="topbar__role">' + (ROLE_LABEL[staff.role] || '') + '</span></span>' +
            '<a class="topbar__link" href="../index.html" target="_blank" rel="noopener">看網站</a>' +
            '<a class="topbar__link" href="account.html">變更密碼</a>' +
            '<button class="topbar__link" type="button" id="sign-out">登出</button>' +
          '</div>' +
          '<nav class="topnav" aria-label="後台單元">' + links + '</nav>' +
        '</div>' +
      '</header>';

    document.getElementById('sign-out').addEventListener('click', signOut);
  }

  function start(options) {
    options = options || {};

    if (!admin.ready) {
      showState('尚未設定連線', '請先在 js/config.js 填入 Supabase 的 Project URL 與金鑰，後台才能使用。');
      return halt();
    }

    var client = admin.client;

    return client.auth.getSession().then(function (result) {
      var session = result.data && result.data.session;
      if (!session) {
        goToLogin();
        return halt();
      }
      var user = session.user;

      return client.from('site_staff')
        .select('display_name, role, is_active')
        .eq('user_id', user.id)
        .maybeSingle()
        .then(function (response) {
          if (response.error) {
            showState('無法確認權限', ui.describeError(response.error), {
              label: '重新整理',
              onClick: function () { location.reload(); }
            });
            return halt();
          }

          var staff = response.data;
          if (!staff || !staff.is_active) {
            showState('沒有後台權限', '這個帳號不在人員名單上，請聯絡管理員。', { label: '登出', onClick: signOut });
            return halt();
          }

          renderHeader(staff);

          if (options.adminOnly && staff.role !== 'admin') {
            showState('權限不足', '這一頁只有管理員可以使用。');
            return halt();
          }

          // 在別的分頁登出時，這一頁也跟著回到登入頁
          client.auth.onAuthStateChange(function (event) {
            if (event === 'SIGNED_OUT') {
              location.replace('index.html');
            }
          });

          document.getElementById('admin-state').hidden = true;
          document.getElementById('admin-main').hidden = false;

          return { client: client, user: user, staff: staff, isAdmin: staff.role === 'admin' };
        });
    });
  }

  admin.start = start;
  admin.signOut = signOut;
})();
