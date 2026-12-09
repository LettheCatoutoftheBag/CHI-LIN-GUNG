/* ==========================================================
   齊麟宮後台｜login.js
   登入頁。帳號由管理員在 Supabase 後台建立，這裡不提供註冊。
   ========================================================== */

(function () {
  'use strict';

  var admin = window.QilinAdmin;
  var ui = admin.ui;

  // 登入後可以回到的頁面；不在名單上的一律回到歲時盛事
  var PAGES = ['news.html', 'articles.html', 'deities.html', 'reports.html', 'donors.html', 'log.html', 'account.html'];

  var form = document.getElementById('login-form');
  var email = document.getElementById('email');
  var password = document.getElementById('password');
  var message = document.getElementById('form-message');
  var button = form.querySelector('button[type="submit"]');

  function show(text) {
    message.hidden = !text;
    message.textContent = text || '';
  }

  function enter() {
    var next = new URLSearchParams(location.search).get('next');
    location.replace(PAGES.indexOf(next) === -1 ? 'news.html' : next);
  }

  function describeSignInError(error) {
    var code = error.code || '';
    if (code === 'invalid_credentials' || /invalid login credentials/i.test(error.message)) {
      return '電子郵件或密碼不正確。';
    }
    if (code === 'email_not_confirmed') {
      return '這個帳號尚未啟用，請聯絡管理員。';
    }
    if (error.status === 429) {
      return '嘗試次數太多，請稍等幾分鐘再試。';
    }
    return ui.describeError(error);
  }

  if (!admin.ready) {
    show('尚未設定連線：請先在 js/config.js 填入 Supabase 的 Project URL 與金鑰。');
    button.disabled = true;
    return;
  }

  // 已經登入就直接進後台
  admin.client.auth.getSession().then(function (result) {
    if (result.data && result.data.session) {
      enter();
    }
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    if (!email.value.trim() || !password.value) {
      show('請輸入電子郵件與密碼。');
      return;
    }

    button.disabled = true;
    button.textContent = '登入中…';
    show('');

    admin.client.auth.signInWithPassword({ email: email.value.trim(), password: password.value })
      .then(function (response) {
        if (response.error) {
          throw new Error(describeSignInError(response.error));
        }
        enter();
      })
      .catch(function (error) {
        show(error.message);
        button.disabled = false;
        button.textContent = '登入';
        password.focus();
        password.select();
      });
  });
})();
