/* ==========================================================
   齊麟宮官網｜layout.js
   共用頁首與頁尾：全站只有這一份，改這裡五頁一起更新。
   各頁在 <body data-page="..."> 標明自己是哪一頁，用來標示選單位置。
   ========================================================== */

(function () {
  'use strict';

  var config = window.SITE_CONFIG;
  var icons = window.QilinRender.icons;

  var NAV = [
    { key: 'events', label: '歲時盛事', href: 'events.html' },
    { key: 'lectures', label: '明心講堂', href: 'lectures.html' },
    { key: 'about', label: '開基緣起', href: 'about.html' },
    { key: 'donate', label: '隨喜添香', href: 'donate.html' }
  ];

  var BRAND = '' +
    '<a class="site-brand" href="index.html" aria-label="齊麟宮 首頁">' +
      '<img class="site-brand__seal" src="assets/img/seal.svg" alt="">' +
      '<span class="site-brand__name">齊麟宮</span>' +
    '</a>';

  var MEANDER = '<img class="meander" src="assets/img/meander-strip.svg" alt="" aria-hidden="true">';

  function headerHtml(current) {
    var links = NAV.map(function (item) {
      var active = item.key === current ? ' aria-current="page"' : '';
      return '<a class="site-nav__link" href="' + item.href + '"' + active + '>' + item.label + '</a>';
    }).join('');

    return '' +
      '<header class="site-header">' +
        '<div class="container site-header__inner">' +
          BRAND +
          '<nav class="site-nav" aria-label="主選單">' + links + '</nav>' +
        '</div>' +
      '</header>' +
      MEANDER;
  }

  function footerHtml() {
    return '' +
      MEANDER +
      '<footer class="site-footer">' +
        '<div class="container site-footer__inner">' +
          BRAND +
          // 廟址、參拜時間、線上問事排在同一列；螢幕太窄或廟址太長時會自動換行
          '<div class="site-footer__info">' +
            '<p class="site-footer__item"><span class="site-footer__label">廟址</span><span data-setting="address"></span></p>' +
            '<p class="site-footer__item"><span class="site-footer__label">參拜時間</span><span data-setting="hours"></span></p>' +
            '<div class="site-footer__contact">' +
              '<p>線上問事・法會洽詢，<span>請善用官方帳號私訊。</span></p>' +
              '<a class="social-link social-link--labeled" data-link="lineUrl" href="#" target="_blank" rel="noopener" aria-label="LINE 官方帳號">' +
                icons.chatSmall + '<span>LINE</span>' +
              '</a>' +
            '</div>' +
          '</div>' +
          '<p class="site-footer__copyright">© ' + new Date().getFullYear() + ' 齊麟宮 版權所有｜歲次丙午年 敬立・祈願十方善信闔家平安</p>' +
        '</div>' +
      '</footer>';
  }

  // 把 config.js 的設定填進頁面：
  //   <span data-setting="address"></span>      → 顯示文字
  //   <a data-link="lineUrl">                   → 設定連結
  //   <a data-link="facebookUrl" data-link-optional>
  //                                             → 設定連結；config.js 沒填這個網址時，整個連結不顯示
  //   <div data-map>                            → config.js 有填 mapEmbedUrl 時，放入 Google 地圖
  function applySettings(root) {
    root.querySelectorAll('[data-setting]').forEach(function (el) {
      var key = el.getAttribute('data-setting');
      var value = key.split('.').reduce(function (obj, part) {
        return obj == null ? obj : obj[part];
      }, config);
      if (value != null) {
        el.textContent = value;
      }
    });

    root.querySelectorAll('[data-link]').forEach(function (el) {
      var url = config[el.getAttribute('data-link')];
      var hasUrl = Boolean(url) && url !== '#';
      if (hasUrl) {
        el.setAttribute('href', url);
      } else if (el.hasAttribute('data-link-optional')) {
        el.hidden = true;
      }
    });

    root.querySelectorAll('[data-map]').forEach(function (el) {
      if (config.mapEmbedUrl) {
        el.innerHTML = '<iframe src="' + window.QilinRender.escapeHtml(config.mapEmbedUrl) + '"' +
          ' title="齊麟宮位置地圖" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>';
      }
    });
  }

  var current = document.body.getAttribute('data-page');
  var headerSlot = document.getElementById('site-header');
  var footerSlot = document.getElementById('site-footer');

  if (headerSlot) {
    headerSlot.innerHTML = headerHtml(current);
  }
  if (footerSlot) {
    footerSlot.innerHTML = footerHtml();
  }

  applySettings(document);

  window.QilinLayout = { applySettings: applySettings };
})();
