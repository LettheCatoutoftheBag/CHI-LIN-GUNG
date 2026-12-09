/* ==========================================================
   齊麟宮官網｜markup.js
   把內文的簡易標記轉成網頁排版。內文照平常打字即可，
   需要排版時再加下面這些記號（寫法與 Markdown 相同）：

     空一行            → 分段
     ## 小標題         → 小標題（### 是更小一級）
     - 項目            → 條列
     1. 項目           → 編號條列
     > 引用的話        → 引文
     **重點**          → 粗體
     [文字](網址)      → 連結
     ![圖片說明](網址) → 圖片（單獨放一行）

   所有文字都會先轉成純文字再處理，內文裡就算貼了 HTML 或程式碼，
   也只會原樣顯示成文字，不會被執行。
   ========================================================== */

(function () {
  'use strict';

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // 只接受 http、https 開頭的網址，或站內的相對路徑（例：assets/img/photo.jpg）
  function isSafeUrl(url) {
    if (/^https?:\/\//i.test(url)) {
      return true;
    }
    var hasScheme = /^[a-z][a-z0-9+.\-]*:/i.test(url);
    return !hasScheme && url.indexOf('//') !== 0;
  }

  // 行內記號：連結、粗體。傳入的文字必須已經過 escapeHtml
  function inline(text) {
    return text
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (match, label, url) {
        if (!isSafeUrl(url)) {
          return match;
        }
        var external = /^https?:\/\//i.test(url);
        return '<a href="' + url + '"' + (external ? ' target="_blank" rel="noopener"' : '') + '>' + label + '</a>';
      })
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  }

  function everyLine(lines, pattern) {
    return lines.every(function (line) { return pattern.test(line); });
  }

  function listItems(lines, pattern) {
    return lines.map(function (line) {
      return '<li>' + inline(line.replace(pattern, '')) + '</li>';
    }).join('');
  }

  // 一個段落（以空行分隔的一塊文字）轉成 HTML
  function block(source) {
    var lines = escapeHtml(source).split('\n').map(function (line) { return line.trim(); }).filter(Boolean);
    if (!lines.length) {
      return '';
    }

    if (lines.length === 1) {
      var line = lines[0];

      var image = line.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
      if (image && isSafeUrl(image[2])) {
        var caption = image[1] ? '<figcaption>' + image[1] + '</figcaption>' : '';
        return '<figure><img src="' + image[2] + '" alt="' + image[1] + '" loading="lazy">' + caption + '</figure>';
      }

      var heading = line.match(/^(#{1,3})\s+(.+)$/);
      if (heading) {
        var level = heading[1].length === 3 ? 'h3' : 'h2';
        return '<' + level + '>' + inline(heading[2]) + '</' + level + '>';
      }
    }

    if (everyLine(lines, /^[-*]\s+/)) {
      return '<ul>' + listItems(lines, /^[-*]\s+/) + '</ul>';
    }
    if (everyLine(lines, /^\d+[.、]\s*/)) {
      return '<ol>' + listItems(lines, /^\d+[.、]\s*/) + '</ol>';
    }
    // escapeHtml 之後，行首的 > 會變成 &gt;
    if (everyLine(lines, /^&gt;\s?/)) {
      return '<blockquote>' + lines.map(function (l) { return inline(l.replace(/^&gt;\s?/, '')); }).join('<br>') + '</blockquote>';
    }

    return '<p>' + lines.map(inline).join('<br>') + '</p>';
  }

  // 整篇內文轉成 HTML
  function toHtml(source) {
    return String(source == null ? '' : source)
      .replace(/\r\n?/g, '\n')
      .split(/\n\s*\n/)
      .map(block)
      .join('');
  }

  window.QilinMarkup = { toHtml: toHtml };
})();
