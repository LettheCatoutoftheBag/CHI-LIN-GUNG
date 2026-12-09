/* ==========================================================
   齊麟宮後台｜account.js
   變更密碼頁。先用目前的密碼重新驗證一次身分，再換成新密碼。
   忘記密碼無法在這裡處理，請聯絡管理員重設。
   ========================================================== */

(function () {
  'use strict';

  var admin = window.QilinAdmin;
  var ui = admin.ui;

  var MIN_LENGTH = 10;

  admin.start().then(function (context) {
    var form = document.getElementById('password-form');
    var current = document.getElementById('current-password');
    var next = document.getElementById('new-password');
    var again = document.getElementById('new-password-again');
    var message = document.getElementById('form-message');
    var button = form.querySelector('button[type="submit"]');

    document.getElementById('account-email').textContent = context.user.email || '';

    function show(text, isError) {
      message.hidden = !text;
      message.textContent = text || '';
      message.className = 'notice' + (isError ? ' notice--error' : '');
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      if (!current.value) {
        show('請輸入目前的密碼。', true);
        current.focus();
        return;
      }
      if (next.value.length < MIN_LENGTH) {
        show('新密碼至少要 ' + MIN_LENGTH + ' 個字元。', true);
        next.focus();
        return;
      }
      if (next.value === current.value) {
        show('新密碼不能和目前的密碼相同。', true);
        next.focus();
        return;
      }
      if (next.value !== again.value) {
        show('兩次輸入的新密碼不一樣。', true);
        again.focus();
        return;
      }

      button.disabled = true;
      show('');

      context.client.auth.signInWithPassword({ email: context.user.email, password: current.value })
        .then(function (response) {
          if (response.error) {
            throw new Error(response.error.status === 400 ? '目前的密碼不正確。' : ui.describeError(response.error));
          }
          return context.client.auth.updateUser({ password: next.value });
        })
        .then(function (response) {
          if (response.error) {
            throw new Error(/weak|at least|should be/i.test(response.error.message)
              ? '新密碼強度不足，請加長或混合英文、數字、符號。'
              : ui.describeError(response.error));
          }
          form.reset();
          show('密碼已變更。下次登入請使用新密碼。', false);
        })
        .catch(function (error) {
          show(error.message, true);
        })
        .then(function () {
          button.disabled = false;
        });
    });
  });
})();
