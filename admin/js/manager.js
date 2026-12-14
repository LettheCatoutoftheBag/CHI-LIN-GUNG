/* ==========================================================
   齊麟宮後台｜manager.js
   「列表＋編輯表單」的共用控制器。歲時盛事、明心講堂、奉祀神尊、
   善款收支、芳名錄五個單元都用它，各單元只需要描述自己的欄位
   （見 news.js、articles.js 等）。

   用法：
     QilinAdmin.manager(context, {
       table: 'site_news',             // 資料表
       itemName: '消息',               // 用在按鈕與訊息：新增消息
       unit: '則',                     // 量詞：這「則」消息、這「篇」文章
       listColumns: 'id,title,...',    // 列表要讀的欄位
       order: [['display_date', false], ['id', false]],   // 排序：[欄位, 是否由小到大]
       describe: function (row) {      // 列表上每一列顯示什麼
         return { title: '...', meta: ['...', '...'], thumb: '照片網址（有這個屬性才顯示縮圖）' };
       },
       groupFilter: { column: 'tag', allLabel: '全部類型' },   // 選填：多一個篩選選單
                                                               // 可加 labels: { 值: '顯示文字' }
       publicLink: function (row) { return '../news.html?id=' + row.id; },   // 選填：「查看」連結
       publishedByDefault: false,      // 新增時發布開關預設開或關
       defaults: function (rows) { return { sort_order: 10 }; },   // 選填：新增時各欄位的預設值
       onFormReady: function (controls, isNew) {},                 // 選填：表單建立後要額外做的事
       fields: [ ...欄位設定... ]
     });

   欄位設定：{ name, label, type, required, hint, nullable, ... }
     type：text 單行文字／textarea 多行文字／date 日期／integer 整數／
           choice 選單（可新增選項）／options 固定選項（單選）／month 年月／
           markup 內文編輯器／image 照片上傳／pdf PDF 上傳
     nullable：留空時存成「沒有值」而不是空字串
     showWhen：{ field: '另一個欄位的 name', value: '值' }
               只有那個欄位等於這個值時才顯示。隱藏時不檢查必填，
               存檔時固定存成 hiddenValue（沒寫就是空字串）
   ========================================================== */

(function () {
  'use strict';

  var admin = window.QilinAdmin;
  var ui = admin.ui;

  var PAGE_SIZE = 50;        // 列表一次顯示幾筆
  var BATCH_SIZE = 500;      // 向資料庫讀取時一批幾筆
  var MAX_BATCHES = 40;      // 安全上限：最多 20,000 筆
  var NEW_OPTION = '__new__';

  // 站內的相對路徑（例：assets/img/a.jpg）在後台要往上一層才找得到
  function siteUrl(path) {
    if (!path) {
      return '';
    }
    return /^https?:\/\//i.test(path) ? path : '../' + path.replace(/^\/+/, '');
  }

  // ==========================================================
  // 欄位：每一種都回傳 { get(), set(value), focus() }
  // ==========================================================

  function simpleControl(control) {
    return {
      get: function () { return control.value.trim(); },
      set: function (value) { control.value = value == null ? '' : value; },
      focus: function () { control.focus(); }
    };
  }

  var FIELD_TYPES = {
    text: function (field, holder, id) {
      holder.innerHTML = '<input class="input' + (field.short ? ' input--medium' : '') + '" type="text" id="' + id + '"' +
        (field.maxLength ? ' maxlength="' + field.maxLength + '"' : '') +
        ' placeholder="' + ui.escapeHtml(field.placeholder || '') + '">';
      return simpleControl(holder.firstChild);
    },

    textarea: function (field, holder, id) {
      holder.innerHTML = '<textarea class="input" id="' + id + '" rows="' + (field.rows || 3) + '"' +
        (field.maxLength ? ' maxlength="' + field.maxLength + '"' : '') + '></textarea>';
      return simpleControl(holder.firstChild);
    },

    date: function (field, holder, id) {
      holder.innerHTML = '<input class="input input--short" type="date" id="' + id + '">';
      return simpleControl(holder.firstChild);
    },

    integer: function (field, holder, id) {
      holder.innerHTML = '<input class="input input--short" type="number" inputmode="numeric" step="1" id="' + id + '"' +
        (field.min != null ? ' min="' + field.min + '"' : '') + '>';
      var control = holder.firstChild;
      return {
        get: function () {
          var text = control.value.trim();
          return text === '' ? null : Number(text);
        },
        set: function (value) { control.value = value == null ? '' : value; },
        focus: function () { control.focus(); }
      };
    },

    // 選單：列出現有的選項，選「＋ 新增」可以輸入新的
    choice: function (field, holder, id, form) {
      var options = form.choices(field);
      holder.innerHTML = '' +
        '<div class="field-row">' +
          '<select class="input input--short" id="' + id + '">' +
            options.map(function (option) {
              return '<option value="' + ui.escapeHtml(option) + '">' + ui.escapeHtml(option) + '</option>';
            }).join('') +
            '<option value="' + NEW_OPTION + '">＋ 新增' + ui.escapeHtml(field.label) + '…</option>' +
          '</select>' +
          '<input class="input input--short" type="text" maxlength="12" hidden' +
            ' aria-label="新的' + ui.escapeHtml(field.label) + '" placeholder="輸入新的' + ui.escapeHtml(field.label) + '">' +
        '</div>';
      var select = holder.querySelector('select');
      var custom = holder.querySelector('input');

      function sync() {
        custom.hidden = select.value !== NEW_OPTION;
      }
      select.addEventListener('change', function () {
        sync();
        if (!custom.hidden) {
          custom.focus();
        }
      });

      return {
        get: function () {
          return select.value === NEW_OPTION ? custom.value.trim() : select.value;
        },
        set: function (value) {
          value = value == null ? '' : String(value);
          if (value && options.indexOf(value) === -1) {
            // 資料裡有、選單裡沒有的值：補進選單
            var option = document.createElement('option');
            option.value = option.textContent = value;
            select.insertBefore(option, select.lastChild);
          }
          select.value = value || (options[0] || NEW_OPTION);
          custom.value = '';
          sync();
        },
        focus: function () { (custom.hidden ? select : custom).focus(); }
      };
    },

    // 固定選項（單選），例：金錢／物品
    options: function (field, holder, id) {
      holder.innerHTML = '<div class="option-group">' +
        field.options.map(function (option, index) {
          return '' +
            '<label class="option">' +
              '<input type="radio" name="' + id + '" value="' + ui.escapeHtml(option.value) + '"' +
                (index === 0 ? ' id="' + id + '"' : '') + '>' +
              '<span>' + ui.escapeHtml(option.label) + '</span>' +
            '</label>';
        }).join('') +
        '</div>';
      var radios = Array.prototype.slice.call(holder.querySelectorAll('input'));
      return {
        get: function () {
          var checked = radios.filter(function (radio) { return radio.checked; })[0];
          return checked ? checked.value : '';
        },
        set: function (value) {
          var match = radios.filter(function (radio) { return radio.value === value; })[0] || radios[0];
          match.checked = true;
        },
        focus: function () { radios[0].focus(); }
      };
    },

    // 年月：存成該月 1 日（例：2026-12-01）
    month: function (field, holder, id) {
      var thisYear = Number(ui.today().slice(0, 4));
      var years = '';
      for (var year = thisYear + 1; year >= thisYear - 5; year -= 1) {
        years += '<option value="' + year + '">' + year + ' 年（民國 ' + (year - 1911) + ' 年）</option>';
      }
      var months = '';
      for (var month = 1; month <= 12; month += 1) {
        months += '<option value="' + (month < 10 ? '0' : '') + month + '">' + month + ' 月</option>';
      }
      holder.innerHTML = '' +
        '<div class="field-row">' +
          '<select class="input input--short" id="' + id + '">' + years + '</select>' +
          '<select class="input input--short" aria-label="月份">' + months + '</select>' +
        '</div>';
      var selects = holder.querySelectorAll('select');
      return {
        get: function () { return selects[0].value + '-' + selects[1].value + '-01'; },
        set: function (value) {
          var text = value || ui.today();
          var yearText = text.slice(0, 4);
          if (!selects[0].querySelector('option[value="' + yearText + '"]')) {
            var option = document.createElement('option');
            option.value = yearText;
            option.textContent = yearText + ' 年（民國 ' + (Number(yearText) - 1911) + ' 年）';
            selects[0].appendChild(option);
          }
          selects[0].value = yearText;
          selects[1].value = text.slice(5, 7);
        },
        focus: function () { selects[0].focus(); },
        onChange: function (handler) {
          selects[0].addEventListener('change', handler);
          selects[1].addEventListener('change', handler);
        }
      };
    },

    markup: function (field, holder, id, form) {
      var editor = null;
      var mount = document.createElement('div');
      holder.appendChild(mount);
      return {
        get: function () { return editor ? editor.getValue().replace(/\s+$/, '') : ''; },
        set: function (value) {
          editor = admin.editor(mount, { value: value || '', onChange: form.touched });
        },
        focus: function () { if (editor) { editor.focus(); } }
      };
    },

    image: function (field, holder, id, form) {
      return uploadControl(holder, id, form, {
        accept: 'image/*',
        chooseLabel: '選擇照片',
        upload: admin.upload.image,
        showPreview: true
      });
    },

    pdf: function (field, holder, id, form) {
      return uploadControl(holder, id, form, {
        accept: 'application/pdf,.pdf',
        chooseLabel: '選擇 PDF 檔',
        upload: admin.upload.pdf,
        showPreview: false
      });
    }
  };

  // 照片與 PDF 共用的上傳欄位
  function uploadControl(holder, id, form, settings) {
    var url = '';

    holder.innerHTML = '' +
      '<div class="upload">' +
        (settings.showPreview ? '<div class="upload__slot"></div>' : '') +
        '<div class="upload__body">' +
          '<div class="upload__buttons">' +
            '<button class="btn" type="button" id="' + id + '" data-role="choose">' + settings.chooseLabel + '</button>' +
            '<button class="btn btn--quiet" type="button" data-role="clear" hidden>移除</button>' +
          '</div>' +
          '<input type="file" accept="' + settings.accept + '" hidden>' +
          '<p class="upload__file" hidden></p>' +
          '<p class="upload__status" role="status"></p>' +
        '</div>' +
      '</div>';

    var slot = holder.querySelector('.upload__slot');
    var choose = holder.querySelector('[data-role="choose"]');
    var clear = holder.querySelector('[data-role="clear"]');
    var picker = holder.querySelector('input[type="file"]');
    var fileLine = holder.querySelector('.upload__file');
    var status = holder.querySelector('.upload__status');

    function render() {
      if (slot) {
        slot.innerHTML = url
          ? '<img class="upload__preview" src="' + ui.escapeHtml(siteUrl(url)) + '" alt="目前的照片">'
          : '<div class="upload__preview upload__preview--empty">尚未上傳</div>';
      } else {
        fileLine.hidden = !url;
        fileLine.innerHTML = url
          ? '目前的檔案：<a href="' + ui.escapeHtml(siteUrl(url)) + '" target="_blank" rel="noopener">開啟檢視</a>'
          : '';
      }
      clear.hidden = !url;
      choose.textContent = url ? settings.chooseLabel.replace('選擇', '更換') : settings.chooseLabel;
    }

    choose.addEventListener('click', function () {
      picker.click();
    });

    clear.addEventListener('click', function () {
      url = '';
      status.textContent = '';
      render();
      form.touched();
    });

    picker.addEventListener('change', function () {
      var file = picker.files[0];
      if (!file) {
        return;
      }
      status.textContent = '上傳中，請稍候…';
      choose.disabled = true;
      form.busy(true);

      settings.upload(file).then(function (newUrl) {
        url = newUrl;
        status.textContent = '上傳完成。記得按下方的儲存。';
        render();
        form.touched();
      }).catch(function (error) {
        status.textContent = '';
        ui.toast(error.message, true);
      }).then(function () {
        picker.value = '';
        choose.disabled = false;
        form.busy(false);
      });
    });

    render();

    return {
      get: function () { return url; },
      set: function (value) {
        url = value || '';
        status.textContent = '';
        render();
      },
      focus: function () { choose.focus(); }
    };
  }

  // ==========================================================
  // 控制器
  // ==========================================================

  function manager(context, options) {
    var client = context.client;
    var table = options.table;
    var itemName = options.itemName;

    var listView = document.getElementById('list-view');
    var formView = document.getElementById('form-view');
    var addButton = document.getElementById('add-button');
    var searchInput = document.getElementById('search');
    var statusSelect = document.getElementById('status-filter');
    var groupSelect = document.getElementById('group-filter');
    var countText = document.getElementById('count');
    var rowsList = document.getElementById('rows');
    var moreButton = document.getElementById('more-button');
    var listMessage = document.getElementById('list-message');

    var rows = [];             // 目前讀到的全部資料
    var visibleLimit = PAGE_SIZE;
    var rowsFresh = false;     // 剛讀過列表，下一次顯示列表時不用重讀
    var form = null;           // 開啟中的表單狀態
    var ignoreHashChange = false;

    // ---------- 列表 ----------
    // 讀取這個單元的全部資料。Supabase 每次請求有筆數上限（預設 1000 筆），
    // 所以一批 500 筆分批讀，讀到某一批不足 500 筆就代表讀完了
    function loadRows() {
      var loaded = [];

      function nextBatch(index) {
        var query = client.from(table).select(options.listColumns);
        options.order.forEach(function (rule) {
          query = query.order(rule[0], { ascending: rule[1] });
        });
        var from = index * BATCH_SIZE;
        return query.range(from, from + BATCH_SIZE - 1).then(function (response) {
          if (response.error) {
            throw response.error;
          }
          var batch = response.data || [];
          loaded = loaded.concat(batch);
          if (batch.length < BATCH_SIZE || index + 1 >= MAX_BATCHES) {
            rows = loaded;
            return;
          }
          return nextBatch(index + 1);
        });
      }

      return nextBatch(0);
    }

    function showListMessage(text) {
      listMessage.hidden = !text;
      listMessage.textContent = text || '';
      rowsList.hidden = Boolean(text);
    }

    function refreshGroupFilter() {
      if (!groupSelect || !options.groupFilter) {
        return;
      }
      var current = groupSelect.value;
      var values = [];
      rows.forEach(function (row) {
        var value = row[options.groupFilter.column];
        if (value && values.indexOf(value) === -1) {
          values.push(value);
        }
      });
      var labels = options.groupFilter.labels || {};
      groupSelect.innerHTML = '<option value="">' + ui.escapeHtml(options.groupFilter.allLabel) + '</option>' +
        values.map(function (value) {
          return '<option value="' + ui.escapeHtml(value) + '">' + ui.escapeHtml(labels[value] || value) + '</option>';
        }).join('');
      groupSelect.value = values.indexOf(current) === -1 ? '' : current;
    }

    function filteredRows() {
      var keyword = searchInput.value.trim().toLowerCase();
      var status = statusSelect.value;
      var group = groupSelect ? groupSelect.value : '';
      return rows.filter(function (row) {
        if (status === 'live' && !row.is_published) { return false; }
        if (status === 'draft' && row.is_published) { return false; }
        if (group && row[options.groupFilter.column] !== group) { return false; }
        if (keyword && options.describe(row).title.toLowerCase().indexOf(keyword) === -1) { return false; }
        return true;
      });
    }

    function rowHtml(row) {
      var view = options.describe(row);
      var thumb = '';
      if ('thumb' in view) {
        thumb = view.thumb
          ? '<img class="row__thumb" src="' + ui.escapeHtml(siteUrl(view.thumb)) + '" alt="" loading="lazy">'
          : '<div class="row__thumb row__thumb--empty">無照片</div>';
      }
      var meta = [row.is_published
        ? '<span class="status status--live">已發布</span>'
        : '<span class="status status--draft">草稿</span>'];
      (view.meta || []).forEach(function (text) {
        if (text) {
          meta.push('<span>' + ui.escapeHtml(text) + '</span>');
        }
      });
      if (row.updated_at) {
        meta.push('<span>最後修改 ' + ui.formatDateTime(row.updated_at) + '</span>');
      }

      var actions = '<button class="btn btn--small" type="button" data-action="edit">編輯</button>' +
        '<button class="btn btn--small" type="button" data-action="toggle">' + (row.is_published ? '下架' : '發布') + '</button>';
      if (options.publicLink && row.is_published) {
        actions += '<a class="btn btn--small btn--quiet" href="' + ui.escapeHtml(options.publicLink(row)) + '" target="_blank" rel="noopener">查看</a>';
      }
      if (context.isAdmin) {
        actions += '<button class="btn btn--small btn--danger" type="button" data-action="delete">刪除</button>';
      }

      return '' +
        '<li class="row' + (row.is_published ? '' : ' row--draft') + '" data-id="' + row.id + '">' +
          thumb +
          '<div class="row__main">' +
            '<div class="row__title">' + ui.escapeHtml(view.title) + '</div>' +
            '<div class="row__meta">' + meta.join('') + '</div>' +
          '</div>' +
          '<div class="row__actions">' + actions + '</div>' +
        '</li>';
    }

    function renderList() {
      var matched = filteredRows();
      countText.textContent = matched.length === rows.length
        ? '共 ' + rows.length + ' 筆'
        : '符合 ' + matched.length + ' 筆（全部 ' + rows.length + ' 筆）';

      if (!rows.length) {
        showListMessage('還沒有資料。按右上角的「新增' + itemName + '」開始。');
      } else if (!matched.length) {
        showListMessage('沒有符合條件的資料。');
      } else {
        showListMessage('');
        rowsList.innerHTML = matched.slice(0, visibleLimit).map(rowHtml).join('');
      }
      moreButton.hidden = !rows.length || matched.length <= visibleLimit;
    }

    function reloadList() {
      return loadRows().then(function () {
        refreshGroupFilter();
        renderList();
      }).catch(function (error) {
        showListMessage(ui.describeError(error));
        countText.textContent = '';
        moreButton.hidden = true;
      });
    }

    function findRow(id) {
      for (var index = 0; index < rows.length; index += 1) {
        if (String(rows[index].id) === String(id)) {
          return rows[index];
        }
      }
      return null;
    }

    // 寫入後確認真的有改到資料。政策擋下修改或刪除時，資料庫不會報錯，只會回傳 0 筆
    function expectChanged(response) {
      if (response.error) {
        throw response.error;
      }
      if (!response.data || !response.data.length) {
        throw new Error('permission denied');
      }
    }

    function togglePublish(row) {
      var title = options.describe(row).title;
      var publishing = !row.is_published;
      ui.confirm({
        title: publishing ? '發布這' + options.unit + itemName + '？' : '下架這' + options.unit + itemName + '？',
        text: '「' + title + '」' + (publishing ? '發布後，訪客就能在網站上看到。' : '下架後，訪客就看不到了；資料會保留，之後可以再發布。'),
        confirmLabel: publishing ? '發布' : '下架'
      }).then(function (confirmed) {
        if (!confirmed) {
          return;
        }
        return client.from(table).update({ is_published: publishing }).eq('id', row.id).select('id')
          .then(expectChanged)
          .then(function () {
            ui.toast(publishing ? '已發布。' : '已下架。');
            return reloadList();
          });
      }).catch(function (error) {
        ui.toast(ui.describeError(error), true);
      });
    }

    function deleteRow(row) {
      ui.confirm({
        title: '永久刪除這' + options.unit + itemName + '？',
        text: '「' + options.describe(row).title + '」刪除後無法復原。如果只是暫時不想顯示，請改用「下架」。',
        confirmLabel: '永久刪除',
        danger: true
      }).then(function (confirmed) {
        if (!confirmed) {
          return;
        }
        return client.from(table).delete().eq('id', row.id).select('id')
          .then(expectChanged)
          .then(function () {
            ui.toast('已刪除。');
            return reloadList();
          });
      }).catch(function (error) {
        ui.toast(ui.describeError(error), true);
      });
    }

    // ---------- 表單 ----------
    function closeForm() {
      form = null;
      formView.hidden = true;
      formView.innerHTML = '';
      listView.hidden = false;
      addButton.hidden = false;
      window.onbeforeunload = null;
    }

    function openForm(record) {
      var isNew = !record;
      var controls = {};
      rowsFresh = false;   // 表單關閉後，列表要重新讀取
      var busyCount = 0;
      var snapshot = '';

      listView.hidden = true;
      addButton.hidden = true;
      formView.hidden = false;
      formView.innerHTML = '' +
        '<div class="form-head">' +
          '<h2 class="form-head__title">' + (isNew ? '新增' : '編輯') + itemName + '</h2>' +
          (record && record.updated_at ? '<span class="form-head__meta">最後修改 ' + ui.formatDateTime(record.updated_at) + '</span>' : '') +
        '</div>' +
        '<form class="panel" novalidate>' +
          '<div data-role="fields"></div>' +
          '<div class="form-foot">' +
            '<label class="switch">' +
              '<input type="checkbox" data-role="publish">' +
              '<span class="switch__track" aria-hidden="true"></span>' +
              '<span class="switch__text">發布到網站<span class="switch__note">關閉時是草稿，訪客看不到</span></span>' +
            '</label>' +
            '<div class="form-foot__buttons">' +
              '<button class="btn" type="button" data-role="cancel">取消</button>' +
              '<button class="btn btn--primary" type="submit" data-role="save">儲存</button>' +
            '</div>' +
          '</div>' +
        '</form>';

      var formElement = formView.querySelector('form');
      var fieldsHolder = formView.querySelector('[data-role="fields"]');
      var publishSwitch = formView.querySelector('[data-role="publish"]');
      var saveButton = formView.querySelector('[data-role="save"]');
      var wasPublished = Boolean(record && record.is_published);

      function saveLabel() {
        if (publishSwitch.checked) {
          return wasPublished ? '儲存' : '儲存並發布';
        }
        return wasPublished ? '儲存並下架' : '儲存草稿';
      }

      // 提供給各欄位使用的介面
      var formApi = {
        // 選單欄位的選項：預設選項加上資料裡已經出現過的
        choices: function (field) {
          var list = (field.base || []).slice();
          rows.forEach(function (row) {
            var value = row[field.name];
            if (value && list.indexOf(value) === -1) {
              list.push(value);
            }
          });
          return list;
        },
        touched: function () {},
        busy: function (isBusy) {
          busyCount += isBusy ? 1 : -1;
          saveButton.disabled = busyCount > 0;
        }
      };

      options.fields.forEach(function (field) {
        var id = 'field-' + field.name;
        var wrapper = document.createElement('div');
        wrapper.className = 'field';
        wrapper.innerHTML = '' +
          '<label class="field__label" for="' + id + '">' + ui.escapeHtml(field.label) +
            (field.required ? '<span class="field__required">必填</span>' : '') + '</label>' +
          '<div data-role="control"></div>' +
          (field.hint ? '<span class="field__hint">' + ui.escapeHtml(field.hint) + '</span>' : '') +
          '<span class="field__error" role="alert" hidden></span>';
        fieldsHolder.appendChild(wrapper);

        var control = FIELD_TYPES[field.type](field, wrapper.querySelector('[data-role="control"]'), id, formApi);
        control.wrapper = wrapper;
        controls[field.name] = control;

        // 使用者開始修正後，就把這一欄的紅色提示收起來
        wrapper.addEventListener('input', function () {
          setError(field, '');
        });

        var initial = record ? record[field.name] : (options.defaults ? options.defaults(rows)[field.name] : undefined);
        control.set(initial == null ? (field.type === 'date' && field.required ? ui.today() : '') : initial);
      });

      // 有 showWhen 設定的欄位，依另一個欄位目前的值決定要不要顯示
      function isShown(field) {
        return !field.showWhen || controls[field.showWhen.field].get() === field.showWhen.value;
      }

      function refreshVisibility() {
        options.fields.forEach(function (field) {
          controls[field.name].wrapper.hidden = !isShown(field);
        });
      }

      fieldsHolder.addEventListener('change', refreshVisibility);
      refreshVisibility();

      publishSwitch.checked = record ? wasPublished : Boolean(options.publishedByDefault);
      saveButton.textContent = saveLabel();
      publishSwitch.addEventListener('change', function () {
        saveButton.textContent = saveLabel();
      });

      if (options.onFormReady) {
        options.onFormReady(controls, isNew);
      }

      function rawState() {
        var state = { is_published: publishSwitch.checked };
        options.fields.forEach(function (field) {
          state[field.name] = controls[field.name].get();
        });
        return JSON.stringify(state);
      }

      function isDirty() {
        return rawState() !== snapshot;
      }

      function setError(field, message) {
        var wrapper = controls[field.name].wrapper;
        var errorText = wrapper.querySelector('.field__error');
        var input = wrapper.querySelector('.input');
        errorText.hidden = !message;
        errorText.textContent = message || '';
        if (input) {
          if (message) {
            input.setAttribute('aria-invalid', 'true');
          } else {
            input.removeAttribute('aria-invalid');
          }
        }
      }

      // 檢查並整理各欄位的值；有問題就回傳 null
      function collect() {
        var values = {};
        var firstInvalid = null;

        options.fields.forEach(function (field) {
          var value = controls[field.name].get();
          var message = '';

          // 隱藏中的欄位不檢查，存成固定的值
          if (!isShown(field)) {
            setError(field, '');
            values[field.name] = 'hiddenValue' in field ? field.hiddenValue : '';
            return;
          }

          if (field.required && (value === '' || value == null)) {
            // 中文與英文之間留一個半形空格，例：請先上傳 PDF 檔
            var gap = /^[A-Za-z0-9]/.test(field.label) ? ' ' : '';
            var isUpload = field.type === 'image' || field.type === 'pdf';
            message = (isUpload ? '請先上傳' : '請填寫') + gap + field.label + '。';
          } else if (field.type === 'integer' && value != null) {
            if (!isFinite(value) || Math.floor(value) !== value) {
              message = '請填整數。';
            } else if (field.min != null && value < field.min) {
              message = '不能小於 ' + field.min + '。';
            } else if (value > 2000000000) {
              message = '數字太大了。';
            }
          } else if (field.type === 'date' && value && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            message = '日期格式不正確。';
          }

          setError(field, message);
          if (message && !firstInvalid) {
            firstInvalid = field;
          }
          values[field.name] = (value === '' && field.nullable) ? null : value;
        });

        if (firstInvalid) {
          controls[firstInvalid.name].focus();
          controls[firstInvalid.name].wrapper.scrollIntoView({ block: 'center' });
          ui.toast('有欄位需要修正，請看紅色的提示。', true);
          return null;
        }
        return values;
      }

      function save() {
        var values = collect();
        if (!values) {
          return;
        }
        values.is_published = publishSwitch.checked;

        saveButton.disabled = true;
        saveButton.textContent = '儲存中…';

        var request = isNew
          ? client.from(table).insert(values).select('id')
          : client.from(table).update(values).eq('id', record.id).select('id');

        request.then(expectChanged).then(function () {
          var message = '已儲存。';
          if (values.is_published && !wasPublished) {
            message = '已儲存並發布。';
          } else if (!values.is_published && wasPublished) {
            message = '已儲存並下架。';
          } else if (!values.is_published) {
            message = '已儲存為草稿。';
          }
          ui.toast(message);
          form = null;                 // 已儲存，離開時不用再提醒
          window.onbeforeunload = null;
          location.hash = '';
        }).catch(function (error) {
          saveButton.disabled = busyCount > 0;
          saveButton.textContent = saveLabel();
          ui.toast(ui.describeError(error), true);
        });
      }

      formElement.addEventListener('submit', function (event) {
        event.preventDefault();
        save();
      });

      formView.querySelector('[data-role="cancel"]').addEventListener('click', function () {
        location.hash = '';
      });

      snapshot = rawState();
      form = { isDirty: isDirty };

      // 還沒儲存就關閉分頁或重新整理時，瀏覽器會先詢問
      window.onbeforeunload = function (event) {
        if (isDirty()) {
          event.preventDefault();
          event.returnValue = '';
          return '';
        }
        return undefined;
      };

      window.scrollTo(0, 0);
    }

    // ---------- 依網址切換畫面 ----------
    //   （沒有 #）  列表
    //   #new        新增
    //   #edit-12    編輯編號 12
    var currentHash = '';

    function route() {
      var hash = location.hash.replace(/^#/, '');

      if (ignoreHashChange) {
        ignoreHashChange = false;
        return;
      }

      // 表單有未儲存的修改時，先問要不要放棄
      if (form && form.isDirty() && hash !== currentHash) {
        ignoreHashChange = true;
        location.hash = currentHash;   // 先留在原地
        ui.confirm({
          title: '放棄未儲存的修改？',
          text: '離開後，剛才改的內容不會保留。',
          confirmLabel: '放棄修改',
          cancelLabel: '繼續編輯',
          danger: true
        }).then(function (confirmed) {
          if (confirmed) {
            form = null;
            location.hash = hash;
          }
        });
        return;
      }

      currentHash = hash;
      var editMatch = hash.match(/^edit-(\d+)$/);

      if (hash === 'new') {
        openForm(null);
      } else if (editMatch) {
        client.from(table).select('*').eq('id', editMatch[1]).maybeSingle().then(function (response) {
          if (response.error) {
            throw response.error;
          }
          if (!response.data) {
            ui.toast('找不到這筆資料，可能已經被刪除。', true);
            location.hash = '';
            return;
          }
          openForm(response.data);
        }).catch(function (error) {
          ui.toast(ui.describeError(error), true);
          location.hash = '';
        });
      } else {
        closeForm();
        if (rowsFresh) {
          rowsFresh = false;
          renderList();
        } else {
          reloadList();
        }
      }
    }

    // ---------- 事件 ----------
    addButton.textContent = '新增' + itemName;
    addButton.addEventListener('click', function () {
      location.hash = 'new';
    });

    [searchInput, statusSelect, groupSelect].forEach(function (control) {
      if (control) {
        control.addEventListener('input', function () {
          visibleLimit = PAGE_SIZE;
          renderList();
        });
      }
    });

    moreButton.addEventListener('click', function () {
      visibleLimit += PAGE_SIZE;
      renderList();
    });

    rowsList.addEventListener('click', function (event) {
      var button = event.target.closest('[data-action]');
      if (!button) {
        return;
      }
      var row = findRow(button.closest('.row').getAttribute('data-id'));
      var action = button.getAttribute('data-action');
      if (!row) {
        return;
      }
      if (action === 'edit') {
        location.hash = 'edit-' + row.id;
      } else if (action === 'toggle') {
        togglePublish(row);
      } else if (action === 'delete') {
        deleteRow(row);
      }
    });

    window.addEventListener('hashchange', route);

    // 開啟頁面時先讀一次列表（選單欄位需要知道現有的選項），再依網址顯示畫面
    loadRows().then(function () {
      rowsFresh = true;
      refreshGroupFilter();
    }, function () {}).then(route);
  }

  admin.manager = manager;
  admin.siteUrl = siteUrl;
})();
