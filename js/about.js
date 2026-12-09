/* ==========================================================
   齊麟宮官網｜about.js
   開基緣起：奉祀神尊走馬燈、Google 地圖
   走馬燈用瀏覽器原生的橫向捲動，手機可直接左右滑；
   神尊依資料自動產生，新增一尊不必改這裡
   ========================================================== */

(function () {
  'use strict';

  var data = window.QilinData;
  var render = window.QilinRender;
  var config = window.SITE_CONFIG;

  var track = document.getElementById('deity-track');
  var tabsEl = document.getElementById('deity-tabs');
  var prevBtn = document.getElementById('deity-prev');
  var nextBtn = document.getElementById('deity-next');
  var mapEl = document.getElementById('visit-map');

  var count = 0;
  var index = 0;

  function slideHtml(deity) {
    var photo = deity.photo
      ? '<img class="deity__photo" src="' + render.escapeHtml(deity.photo) + '" alt="' + render.escapeHtml(deity.name) + '神尊">'
      : '<div class="deity__photo deity__photo--empty">神尊照片待補</div>';
    var role = deity.role ? '<p class="deity__role">' + render.escapeHtml(deity.role) + '</p>' : '';

    return '' +
      '<article class="deity" aria-label="' + render.escapeHtml(deity.name) + '">' +
        '<div class="deity__frame">' + photo + '</div>' +
        '<div class="deity__body">' +
          role +
          '<h2 class="deity__name">' + render.escapeHtml(deity.name) + '</h2>' +
          '<p class="deity__intro">' + render.escapeHtml(deity.intro) + '</p>' +
          '<p class="deity__meta"><span class="deity__meta-label">聖誕千秋</span><span>' + render.escapeHtml(deity.birthday) + '</span></p>' +
        '</div>' +
      '</article>';
  }

  function markActive() {
    tabsEl.querySelectorAll('[data-index]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', Number(btn.getAttribute('data-index')) === index ? 'true' : 'false');
    });
  }

  // 程式正在捲動到的位置；捲動途中不讓「手滑同步」誤判目前是哪一尊
  var targetLeft = null;
  var targetTimer = null;

  function goTo(target) {
    if (!count) {
      return;
    }
    var previous = index;
    index = (target + count) % count;

    // 只有切到相鄰的一尊才用滑動效果；跳好幾尊（含頭尾相接）直接切換
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var smooth = !reduce && Math.abs(index - previous) === 1;

    targetLeft = index * track.clientWidth;
    window.clearTimeout(targetTimer);
    targetTimer = window.setTimeout(function () { targetLeft = null; }, 900);

    track.scrollTo({ left: targetLeft, behavior: smooth ? 'smooth' : 'auto' });
    markActive();
  }

  prevBtn.innerHTML = render.icons.prev;
  nextBtn.innerHTML = render.icons.next;
  prevBtn.addEventListener('click', function () { goTo(index - 1); });
  nextBtn.addEventListener('click', function () { goTo(index + 1); });

  tabsEl.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-index]');
    if (btn) {
      goTo(Number(btn.getAttribute('data-index')));
    }
  });

  track.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowLeft') {
      goTo(index - 1);
    } else if (event.key === 'ArrowRight') {
      goTo(index + 1);
    }
  });

  // 用手滑動時，同步更新下方的聖號按鈕
  var scrollTimer = null;
  track.addEventListener('scroll', function () {
    if (targetLeft !== null) {
      if (Math.abs(track.scrollLeft - targetLeft) < 2) {
        targetLeft = null;
      }
      return;
    }
    window.clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(function () {
      if (!track.clientWidth) {
        return;
      }
      index = Math.round(track.scrollLeft / track.clientWidth);
      markActive();
    }, 120);
  });

  // 視窗大小改變時，保持停在目前這一尊
  window.addEventListener('resize', function () {
    track.scrollTo({ left: index * track.clientWidth, behavior: 'auto' });
  });

  data.getDeities()
    .then(function (deities) {
      count = deities.length;
      if (!count) {
        track.innerHTML = '<p class="empty-state empty-state--on-dark">神尊資料整理中。</p>';
        return;
      }
      track.innerHTML = deities.map(slideHtml).join('');
      tabsEl.innerHTML = deities.map(function (deity, i) {
        return '<button type="button" class="deities__tab" data-index="' + i + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '">' + render.escapeHtml(deity.name) + '</button>';
      }).join('');
    })
    .catch(function (error) {
      render.reportError(error);
      track.innerHTML = '<p class="empty-state empty-state--on-dark">' + render.errorText + '</p>';
    });

  // Google 地圖：config.js 有填嵌入網址才顯示地圖
  if (config.mapEmbedUrl) {
    mapEl.innerHTML = '<iframe src="' + render.escapeHtml(config.mapEmbedUrl) + '" title="齊麟宮位置地圖" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>';
  }
})();
