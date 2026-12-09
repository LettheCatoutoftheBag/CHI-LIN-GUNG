/* ==========================================================
   齊麟宮後台｜upload.js
   上傳檔案到 Supabase 的儲存空間（site-media），回傳檔案的公開網址。

     QilinAdmin.upload.image(file) → 照片：先在瀏覽器縮小、壓縮，再上傳到 images/
     QilinAdmin.upload.pdf(file)   → PDF：原檔上傳到 reports/（只有管理員傳得上去）

   照片為什麼要先縮小：手機原圖一張常常 5 MB 以上，直接放上網站會拖慢
   載入速度，也很快把儲存空間用完。縮到長邊 1600 像素後，一張大約
   0.2 到 0.5 MB，在網頁上看不出差別。
   ========================================================== */

(function () {
  'use strict';

  var admin = window.QilinAdmin;

  var MAX_SIDE = 1600;                    // 照片長邊上限（像素）
  var JPEG_QUALITY = 0.85;
  var KEEP_AS_IS_BYTES = 400 * 1024;      // 已經夠小的圖片就不重新壓縮
  var MAX_PDF_BYTES = 10 * 1024 * 1024;   // 與 04_admin.sql 設定的單檔上限一致

  function fail(message) {
    return Promise.reject(new Error(message));
  }

  // 檔名一律由程式產生，避免中文檔名或特殊符號造成網址問題
  function randomName(extension) {
    var random = Math.random().toString(36).slice(2, 8);
    return Date.now().toString(36) + '-' + random + '.' + extension;
  }

  function folderByDate() {
    var parts = admin.ui.today().split('-');
    return parts[0] + '/' + parts[1];
  }

  // 把圖片檔讀成可以畫到畫布上的物件
  function decode(file) {
    if (window.createImageBitmap) {
      return window.createImageBitmap(file, { imageOrientation: 'from-image' }).catch(function () {
        return decodeWithImage(file);
      });
    }
    return decodeWithImage(file);
  }

  function decodeWithImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var image = new Image();
      image.onload = function () {
        URL.revokeObjectURL(url);
        resolve(image);
      };
      image.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('這個圖片檔無法讀取，請改用 JPG 或 PNG。'));
      };
      image.src = url;
    });
  }

  // 縮小並轉成 JPEG；已經夠小的 JPEG、PNG、WebP 維持原樣
  function prepareImage(file) {
    return decode(file).then(function (source) {
      var width = source.width;
      var height = source.height;
      var scale = Math.min(1, MAX_SIDE / Math.max(width, height));
      var keepTypes = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

      if (scale === 1 && file.size <= KEEP_AS_IS_BYTES && keepTypes[file.type]) {
        return { blob: file, type: file.type, extension: keepTypes[file.type] };
      }

      var canvas = document.createElement('canvas');
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      var context = canvas.getContext('2d');
      context.fillStyle = '#FFFFFF';   // 透明背景的圖轉成 JPEG 時補白底
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(source, 0, 0, canvas.width, canvas.height);

      return new Promise(function (resolve, reject) {
        canvas.toBlob(function (blob) {
          if (blob) {
            resolve({ blob: blob, type: 'image/jpeg', extension: 'jpg' });
          } else {
            reject(new Error('圖片處理失敗，請換一張再試。'));
          }
        }, 'image/jpeg', JPEG_QUALITY);
      });
    });
  }

  function put(path, blob, contentType) {
    var storage = admin.client.storage.from(admin.bucket);
    return storage.upload(path, blob, {
      contentType: contentType,
      cacheControl: '31536000',
      upsert: false
    }).then(function (response) {
      if (response.error) {
        throw new Error(admin.ui.describeError(response.error));
      }
      return storage.getPublicUrl(path).data.publicUrl;
    });
  }

  function uploadImage(file) {
    if (!file || file.type.indexOf('image/') !== 0) {
      return fail('請選擇圖片檔。');
    }
    return prepareImage(file).then(function (prepared) {
      return put('images/' + folderByDate() + '/' + randomName(prepared.extension), prepared.blob, prepared.type);
    });
  }

  function uploadPdf(file) {
    var isPdf = file && (file.type === 'application/pdf' || /\.pdf$/i.test(file.name));
    if (!isPdf) {
      return fail('請選擇 PDF 檔。');
    }
    if (file.size > MAX_PDF_BYTES) {
      return fail('檔案太大，單檔上限是 10 MB。');
    }
    return put('reports/' + folderByDate().slice(0, 4) + '/' + randomName('pdf'), file, 'application/pdf');
  }

  admin.upload = {
    image: uploadImage,
    pdf: uploadPdf
  };
})();
