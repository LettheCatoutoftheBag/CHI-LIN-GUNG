/* ==========================================================
   齊麟宮後台｜editor.js
   內文編輯器：上方一排按鈕、左邊打字、右邊即時預覽。

   內文的寫法與前台完全相同（見 js/markup.js）。按鈕只是代替手動輸入
   記號，例如按「粗體」會在選取的文字前後加上 **。
   預覽直接使用前台的 markup.js 與 css/post.css，所以看到的排版
   就是訪客在內文頁看到的樣子。

   用法：var editor = QilinAdmin.editor(容器元素, { value: '原本的內文', onChange: function () {} });
         editor.getValue()、editor.focus()
   ========================================================== */

(function () {
  'use strict';

  var admin = window.QilinAdmin;
  var ui = admin.ui;

  var TOOLS = [
    { action: 'heading', label: '小標題' },
    { action: 'bold', label: '粗體' },
    { action: 'bullet', label: '條列' },
    { action: 'number', label: '編號' },
    { action: 'quote', label: '引文' },
    { action: 'link', label: '連結' },
    { action: 'image', label: '插入圖片' }
  ];

  var FONT_LINK = 'https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700&family=Noto+Serif+TC:wght@500;700;900&display=swap';

  // 預覽框內的完整網頁。<base> 指向網站根目錄，讓內文裡的相對路徑與前台一致
  function previewDocument(html) {
    var siteRoot = new URL('../', location.href).href;
    return '<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8">' +
      '<base href="' + ui.escapeHtml(siteRoot) + '" target="_blank">' +
      '<link rel="stylesheet" href="' + FONT_LINK + '">' +
      '<link rel="stylesheet" href="css/base.css">' +
      '<link rel="stylesheet" href="css/post.css">' +
      '<style>body { padding: 18px 22px 40px; } .post { max-width: none; } .hint { color: #6B6661; }</style>' +
      '</head><body><article class="post">' +
      (html ? '<div class="post__body">' + html + '</div>' : '<p class="hint">預覽會顯示在這裡。</p>') +
      '</article></body></html>';
  }

  function create(container, options) {
    options = options || {};

    container.innerHTML = '' +
      '<div class="editor" data-view="edit">' +
        '<div class="editor__bar">' +
          TOOLS.map(function (tool) {
            return '<button class="editor__tool" type="button" data-action="' + tool.action + '">' + tool.label + '</button>';
          }).join('') +
          '<input type="file" accept="image/*" hidden>' +
          '<div class="editor__tabs">' +
            '<button class="editor__tab" type="button" data-view="edit" aria-pressed="true">編輯</button>' +
            '<button class="editor__tab" type="button" data-view="preview" aria-pressed="false">預覽</button>' +
          '</div>' +
        '</div>' +
        '<div class="editor__panes">' +
          '<textarea class="editor__input" aria-label="內文" spellcheck="false"></textarea>' +
          '<iframe class="editor__preview" title="內文預覽" sandbox="allow-same-origin allow-popups"></iframe>' +
        '</div>' +
      '</div>';

    var root = container.querySelector('.editor');
    var input = container.querySelector('.editor__input');
    var preview = container.querySelector('.editor__preview');
    var filePicker = container.querySelector('input[type="file"]');
    var previewTimer = null;

    input.value = options.value || '';

    // ---------- 預覽 ----------
    function renderPreview() {
      preview.srcdoc = previewDocument(window.QilinMarkup.toHtml(input.value));
    }

    function changed() {
      window.clearTimeout(previewTimer);
      previewTimer = window.setTimeout(renderPreview, 250);
      if (options.onChange) {
        options.onChange();
      }
    }

    // ---------- 文字操作 ----------
    // 用新文字取代 start 到 end 之間的內容，並選取其中一段
    function replaceRange(start, end, text, selectFrom, selectTo) {
      input.focus();
      input.setRangeText(text, start, end, 'end');
      if (selectFrom != null) {
        input.setSelectionRange(start + selectFrom, start + selectTo);
      }
      changed();
    }

    // 在選取的文字前後加上記號。沒選取時放入示意文字並選取它，直接打字就能取代；
    // 有選取時游標停在後面，方便接著往下寫
    function wrapSelection(mark, placeholder) {
      var start = input.selectionStart;
      var end = input.selectionEnd;
      var selected = input.value.slice(start, end);
      if (selected) {
        replaceRange(start, end, mark + selected + mark);
      } else {
        replaceRange(start, end, mark + placeholder + mark, mark.length, mark.length + placeholder.length);
      }
    }

    // 在選取範圍涵蓋的每一行前面加上記號。makePrefix(行號) 回傳該行的記號
    function prefixLines(makePrefix, placeholder) {
      var value = input.value;
      var start = value.lastIndexOf('\n', input.selectionStart - 1) + 1;
      var end = value.indexOf('\n', input.selectionEnd);
      if (end === -1) {
        end = value.length;
      }
      var lines = value.slice(start, end).split('\n');
      var usedPlaceholder = lines.length === 1 && !lines[0].trim();
      if (usedPlaceholder) {
        lines = [placeholder];
      }
      var text = lines.map(function (line, index) {
        return makePrefix(index) + line.replace(/^(#{1,3}\s+|[-*]\s+|\d+[.、]\s*|>\s?)/, '');
      }).join('\n');

      // 這種排版要自成一段：前後各留一個空行
      var before = value.slice(0, start);
      var after = value.slice(end);
      var lead = before && !/\n\n$/.test(before) ? (/\n$/.test(before) ? '\n' : '\n\n') : '';
      var tail = after && !/^\n\n/.test(after) ? (/^\n/.test(after) ? '\n' : '\n\n') : '';
      if (usedPlaceholder) {
        // 空行上按按鈕：選取示意文字，直接打字就能取代
        replaceRange(start, end, lead + text + tail, lead.length + text.length - placeholder.length, lead.length + text.length);
      } else {
        // 已經有文字：游標停在這一段的最後
        replaceRange(start, end, lead + text + tail, lead.length + text.length, lead.length + text.length);
      }
    }

    // 在指定位置插入獨立的一段（例如圖片）
    function insertBlock(text, position) {
      var value = input.value;
      position = Math.min(position, value.length);
      var before = value.slice(0, position);
      var after = value.slice(position);
      var lead = before && !/\n\n$/.test(before) ? (/\n$/.test(before) ? '\n' : '\n\n') : '';
      var tail = !/^\n\n/.test(after) ? (/^\n/.test(after) ? '\n' : '\n\n') : '';
      replaceRange(position, position, lead + text + tail);
    }

    // ---------- 按鈕 ----------
    function addLink() {
      var start = input.selectionStart;
      var end = input.selectionEnd;
      ui.dialog({
        title: '加入連結',
        fields: [
          { name: 'label', label: '顯示的文字', value: input.value.slice(start, end), required: true },
          { name: 'url', label: '網址', placeholder: 'https://', required: true }
        ],
        confirmLabel: '加入'
      }).then(function (result) {
        if (!result) {
          return;
        }
        // 網址裡的空白與括號會讓連結失效，先轉成編碼
        var url = result.url.replace(/\s/g, '%20').replace(/\(/g, '%28').replace(/\)/g, '%29');
        var label = result.label.replace(/[\[\]]/g, '');
        replaceRange(start, end, '[' + label + '](' + url + ')');
      });
    }

    function addImage(file) {
      var button = container.querySelector('[data-action="image"]');
      button.disabled = true;
      button.textContent = '上傳中…';

      admin.upload.image(file).then(function (url) {
        // 對話框關閉後瀏覽器會重設游標位置，所以先記下要插入的地方
        var position = input.selectionEnd;
        return ui.dialog({
          title: '圖片說明',
          text: '會顯示在圖片下方；不需要說明可以留空。',
          fields: [{ name: 'caption', label: '說明文字' }],
          confirmLabel: '插入圖片',
          cancelLabel: '不加說明'
        }).then(function (result) {
          var caption = result ? result.caption.replace(/[\[\]]/g, '') : '';
          insertBlock('![' + caption + '](' + url + ')', position);
        });
      }).catch(function (error) {
        ui.toast(error.message, true);
      }).then(function () {
        button.disabled = false;
        button.textContent = '插入圖片';
        filePicker.value = '';
      });
    }

    var ACTIONS = {
      heading: function () { prefixLines(function () { return '## '; }, '小標題'); },
      bold: function () { wrapSelection('**', '重點文字'); },
      bullet: function () { prefixLines(function () { return '- '; }, '項目'); },
      number: function () { prefixLines(function (index) { return (index + 1) + '. '; }, '項目'); },
      quote: function () { prefixLines(function () { return '> '; }, '引用的話'); },
      link: addLink,
      image: function () { filePicker.click(); }
    };

    container.querySelector('.editor__bar').addEventListener('click', function (event) {
      var tool = event.target.closest('[data-action]');
      var tab = event.target.closest('.editor__tab');
      if (tool) {
        ACTIONS[tool.getAttribute('data-action')]();
      }
      if (tab) {
        var view = tab.getAttribute('data-view');
        root.setAttribute('data-view', view);
        Array.prototype.forEach.call(container.querySelectorAll('.editor__tab'), function (item) {
          item.setAttribute('aria-pressed', String(item === tab));
        });
        if (view === 'preview') {
          renderPreview();
        }
      }
    });

    filePicker.addEventListener('change', function () {
      if (filePicker.files[0]) {
        addImage(filePicker.files[0]);
      }
    });

    input.addEventListener('input', changed);
    renderPreview();

    return {
      getValue: function () { return input.value; },
      focus: function () { input.focus(); }
    };
  }

  admin.editor = create;
})();
