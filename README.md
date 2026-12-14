# 齊麟宮官方網站

主祀關聖帝君的齊麟宮官方網站。純 HTML、CSS、JavaScript 的靜態網站，以 GitHub Pages 發布，資料放在 Supabase。

## 本機預覽

直接用瀏覽器開啟 `index.html` 即可，不需要安裝任何東西。

## 資料夾結構

```
index.html        首頁
events.html       歲時盛事（消息列表）
news.html         消息內文，網址為 news.html?id=數字
lectures.html     明心講堂（文章列表）
article.html      文章內文，網址為 article.html?id=數字
about.html        開基緣起
donate.html       隨喜添香

css/
  base.css        色票、字體、按鈕等全站基礎
  layout.css      頁首、頁尾、回紋飾帶、內頁橫幅、麵包屑導覽
  components.css  多頁共用的元件：類型標籤、篩選按鈕、消息列表、文章卡片、分頁
  home.css        首頁專用
  post.css        內文頁專用（news.html、article.html）
  about.css       開基緣起專用
  donate.css      隨喜添香專用

js/
  config.js       網站設定：廟址、參拜時間、連結、捐款帳戶、Supabase 連線
  data.js         資料來源：讀 Supabase，或顯示示意資料
  render.js       各頁共用的畫面產生函式與圖示
  markup.js       把內文的簡易標記轉成排版
  layout.js       共用頁首與頁尾（全站只有這一份）
  home.js         首頁
  events.js       歲時盛事：篩選與分頁
  lectures.js     明心講堂：分類篩選
  post.js         內文頁（消息與文章共用）
  about.js        開基緣起：神尊走馬燈、地圖
  donate.js       隨喜添香：收支明細、芳名錄

assets/
  fonts/          書法字型
  img/            宮印、背景紋樣、神尊圖、分享圖

admin/              後台系統（見「後台系統」一節）
  index.html        登入
  news.html         歲時盛事管理
  articles.html     明心講堂管理
  deities.html      奉祀神尊管理
  reports.html      善款收支管理（管理員）
  donors.html       芳名錄管理（管理員）
  log.html          異動紀錄（管理員）
  account.html      變更密碼
  css/
    base.css        色票、按鈕、表單欄位
    layout.css      頁首導覽、頁面外框、登入頁
    components.css  列表、狀態標籤、內文編輯器、上傳欄位、對話框
  js/
    client.js       與 Supabase 連線（沿用 js/config.js 的設定）
    ui.js           共用小工具：日期格式、訊息提示、對話框、錯誤訊息
    session.js      登入檢查、角色判斷、頁首導覽
    upload.js       照片縮圖與上傳、PDF 上傳
    editor.js       內文編輯器（按鈕列與即時預覽）
    manager.js      「列表＋編輯表單」的共用控制器
    news.js 等      各單元的欄位設定
  vendor/
    supabase.js     官方的 supabase-js 函式庫（2.120.0 版，MIT 授權）

.github/
  workflows/keep-supabase-active.yml   每天自動查詢資料庫的排程
  scripts/keep-supabase-active.js      排程實際執行的查詢

database/
  01_tables.sql          建立資料表與公開唯讀規則
  02_sample_data.sql     第一批示意資料
  03_sample_content.sql  示範內文（可選）
  04_admin.sql           後台用：人員名單、寫入權限、異動紀錄、上傳權限
  05_add_staff.sql       把帳號加進人員名單（每次使用前先改三個值）
  06_donor_goods.sql     芳名錄支援捐贈物品（類別與物品內容兩個欄位）
  07_donor_months.sql    芳名錄依月份瀏覽（提供有資料的月份清單）
```

## 常見修改要動哪裡

| 想改的東西 | 檔案 |
| --- | --- |
| 廟址、參拜時間、社群連結、Google 地圖、捐款帳戶 | `js/config.js`（見下方「社群連結與地圖」） |
| 選單項目、頁尾文字 | `js/layout.js` |
| 顏色、字體大小 | `css/base.css` 最上方的色票與字體設定 |
| 首頁主視覺的對聯、標語 | `index.html` 的「主視覺」區塊 |
| 沿革文字、廟貌照片 | `about.html` 的「沿革」區塊、`index.html` 的「開基緣起」區塊 |
| 芳名錄的欄名（例：把「敬獻」改成「喜捨」） | `donate.html` 的芳名錄表格 |
| 消息、文章、神尊、收支明細、芳名錄 | 後台系統（見「後台系統」一節） |
| 後台各單元的欄位、提示文字 | `admin/js/news.js`、`articles.js`、`deities.js`、`reports.js`、`donors.js` |

`js/config.js` 裡方括號的內容都是待填欄位，填好後全站一起更新。

### 社群連結與地圖

都在 `js/config.js` 的「連結」那一段：

| 設定 | 用在哪裡 |
| --- | --- |
| `lineUrl` | 頁尾的 LINE 按鈕；首頁與開基緣起的 LINE 圖示連結 |
| `facebookUrl`、`instagramUrl` | 首頁與開基緣起的 Facebook、Instagram 圖示連結。留空（`''`）就不顯示那一個 |
| `mapUrl` | 「開啟 Google 地圖」按鈕 |
| `mapEmbedUrl` | 嵌在首頁與開基緣起的地圖。留空則顯示預留位置 |

三個社群連結的圖示檔是 `assets/img/social-line.png`、`social-facebook.png`、`social-instagram.png`，都只等比例縮成 144 × 144 像素，沒有做其他修改。

日後要更換圖示，請注意：

- **只用官方提供的檔案**，不要用圖庫網站或搜尋到的版本。Facebook 與 Instagram 在 Meta 的品牌資源中心（`https://www.meta.com/brand/resources/`）下載，下載前要勾選同意使用規範；LINE 的規範在 `https://creative.line.me`。各家的規範與網址會更動，更換前請再看一次。
- **不要修改圖示**：不改顏色、不加陰影或外框、不裁切、不變形，只能等比例縮放。
- **圖示旁邊不放文字**：Facebook 的規範不允許在標誌旁寫「Facebook」或接上其他文字，所以三個連結都只放圖示。名稱寫在 `index.html`、`about.html` 裡每個圖示的 `alt` 與 `title`，供螢幕報讀軟體與滑鼠提示使用。
- **圖示四周要留白**：Facebook 與 Instagram 的規範都要求至少半個圖示寬。目前圖示顯示為 48 像素，四周間距不小於 24 像素，設定在 `css/components.css` 的 `.social-icons` 那一段。
- **Instagram 請用官方素材包裡的檔案**：下載頁是 `https://www.meta.com/brand/resources/instagram/instagram-brand/` 的「Logo pack」。Meta 舊版的圖示說明頁曾規定，指向自己帳號時用 glyph（單獨的相機圖示），漸層底的 App 圖示只限特定場合；該頁在 2026 年 12 月已無法開啟，這條規定是否仍然有效無法確認，請以官網當下的說明為準。
- 用同樣的檔名覆蓋即可，檔案用正方形、背景透明的 PNG，邊長 96 像素以上。

社群網址請用乾淨的版本，把分享時自動加上的追蹤參數（例如 `?utm_source=qr`）和結尾的 `#` 去掉。

**地圖的嵌入網址**目前用的是座標：`https://www.google.com/maps?q=緯度,經度&z=17&output=embed`。這是 Google 沿用多年的舊式寫法，現在的官方文件沒有記載。如果哪天地圖不顯示了，改用官方的嵌入碼：

1. 用電腦開 Google 地圖，找到齊麟宮的位置。
2. 按「分享」→「嵌入地圖」→「複製 HTML」。
3. 複製到的內容裡有一段 `src="https://www.google.com/maps/embed?pb=..."`，把引號裡的網址貼到 `mapEmbedUrl`。

齊麟宮日後在 Google 地圖上建立商家檔案後，建議把 `mapUrl` 和 `mapEmbedUrl` 換成那個地點的連結，地圖上才會顯示宮名。

## 資料從哪裡來

`js/config.js` 的 `supabase.url` 與 `supabase.key`：

- **兩格都有填**：網站讀 Supabase 的資料表。
- **任一格留空**：網站顯示 `js/data.js` 裡的示意資料，方便還沒接資料庫時預覽。

資料表對應的頁面：

| 資料表 | 顯示在 |
| --- | --- |
| `site_news` | 首頁最新消息、歲時盛事、消息內文 |
| `site_articles` | 首頁明心講堂、明心講堂、文章內文 |
| `site_deities` | 開基緣起的神尊走馬燈 |
| `site_finance_reports` | 隨喜添香的善款收支 |
| `site_donors` | 隨喜添香的芳名錄 |

網站訪客對這些資料表只有讀取權限，而且只讀得到已發布的資料。新增與修改在後台系統進行。

## 後台系統

網址是網站網址後面加上 `admin/`，例如 `https://letthecatoutofthebag.github.io/CHI-LIN-GUNG/admin/`。

登入頁任何人都打得開，這是靜態網站的正常狀況。資料的保護靠資料庫的資料列層級安全性（Row Level Security）：沒登入，或登入的帳號不在人員名單上，就讀不到草稿，也寫不進任何資料。

### 角色與權限

| 項目 | 編輯者（editor） | 管理員（admin） |
| --- | --- | --- |
| 歲時盛事、明心講堂、奉祀神尊：新增、修改、發布、下架 | ✔ | ✔ |
| 上傳照片 | ✔ | ✔ |
| 善款收支（PDF）、芳名錄 | ✘ | ✔ |
| 永久刪除資料 | ✘ | ✔ |
| 查看異動紀錄 | ✘ | ✔ |

### 第一次設定

1. Supabase 後台 → **SQL Editor**，依序執行 `database/04_admin.sql`、`database/06_donor_goods.sql`、`database/07_donor_months.sql`。
2. 左側選 **Authentication**，在 Configuration 分組底下點 **Sign In / Providers**，關閉頁面上的 **Allow new users to sign up**。關閉後外人無法自行註冊；你在後台用 Add user 建立帳號不受影響。
3. **Authentication → Users → Add user → Create new user**：填電子郵件與初始密碼，勾選 **Auto Confirm User**。
4. 開啟 `database/05_add_staff.sql`，改好電子郵件、顯示名稱、角色三個值，貼到 SQL Editor 執行。最下方會列出目前的名單。
5. 開啟後台網址登入。請對方登入後到右上角的「變更密碼」換成自己的密碼。

第一個帳號請建你自己的，角色填 `admin`。

### 人員異動

| 情況 | 做法 |
| --- | --- |
| 新增人員 | 重複「第一次設定」的步驟 3 到 5 |
| 調整名稱或角色 | 改好 `05_add_staff.sql` 的值再執行一次 |
| 暫時停用 | 執行 `05_add_staff.sql` 最下方「停用」那一段 |
| 不再讓某人使用後台 | 用「暫時停用」那一段即可。停用後就算登入成功，也讀不到草稿、寫不進資料 |
| 忘記密碼 | 見下方 |

**不要用刪除帳號的方式移除人員或重設密碼。** 上傳過照片或 PDF 的帳號是那些檔案的擁有者，Supabase 不允許刪除這種帳號，刪除時會出現錯誤。

**密碼查不到，只能重設。** Supabase 只保存密碼經過雜湊運算後的結果（`auth.users` 的 `encrypted_password` 欄位），原本的密碼任何人都還原不出來，包含專案擁有者。

**忘記密碼**：後台沒有「忘記密碼」的寄信功能（Supabase 內建的寄信服務只寄給專案團隊成員）。處理方式是由你在 SQL Editor 直接設一組臨時密碼：

1. Supabase 後台 → **SQL Editor**，貼上下面這段，改好兩個值再執行：

   ```sql
   update auth.users
   set encrypted_password = crypt('臨時密碼', gen_salt('bf', 10)),   -- ← 改這裡：臨時密碼，至少 10 個字元
       updated_at = now()
   where email = 'someone@example.com'                               -- ← 改這裡：這個人登入用的電子郵件
   returning email, updated_at;
   ```

   執行後應該列出一列，就是這個帳號。沒有列出任何資料，代表電子郵件打錯了。

2. 請對方用臨時密碼登入後台，馬上到右上角的「變更密碼」換成自己的密碼。
3. 回到 SQL Editor，把剛才那段查詢刪掉。

第 2、3 步不要省略：臨時密碼會留在 SQL Editor 的查詢紀錄裡，對方換過密碼後它就失效了。這段 SQL 也不要存成專案裡的檔案，這個儲存庫是公開的。

如果執行時出現 `function gen_salt(unknown, integer) does not exist`，把 `crypt(` 和 `gen_salt(` 分別改成 `extensions.crypt(` 和 `extensions.gen_salt(` 再試一次。

### 使用上的要點

- **草稿與發布**：表單下方的「發布到網站」開關關著時是草稿，訪客看不到。新增消息、文章、神尊時預設是草稿；收支明細與芳名預設是發布。
- **下架與刪除**：下架後資料還在，可以再發布。刪除無法復原，只有管理員能做。
- **芳名錄的日期決定它出現在哪個月**：前台依捐贈日期分月顯示，日期填錯，那一筆就會出現在別的月份。
- **芳名錄的金錢與物品**：每一筆先選類別。選「金錢」填金額；選「物品」填物品內容（例：白米 50 斤），物品不折算金額。同一個人同時捐贈金錢和物品，登記成兩筆。前台的「敬獻」欄，金錢顯示金額，物品顯示物品內容。
- **照片**：上傳時會自動縮到長邊 1600 像素並壓縮，不必先處理。單檔上限 10 MB，接受 JPEG、PNG、WebP。
- **PDF**：單檔上限 10 MB。上傳後任何人拿到網址都能開啟，請先確認內容沒有個人資料。
- **傳錯的檔案**：後台不提供刪除檔案的功能。請到 Supabase 後台的 **Storage → site-media** 刪除，照片在 `images/`，PDF 在 `reports/`。
- **異動紀錄**：由資料庫的觸發程序自動寫入，記下誰、何時、對哪一筆做了什麼，無法從網站修改或刪除。直接在 Supabase 後台改資料也會留下紀錄，人員欄顯示「Supabase 後台」。
- **重新執行 `01_tables.sql` 之後**，要接著再執行一次 `04_admin.sql`。01 會把權限收回成只能讀取。

### 資料量

- **前台的芳名錄一次只顯示一個月**，上方的月份選單可以切換。選單只列出有資料的月份。預設顯示當月；當月還沒有登記時，顯示最近一個有資料的月份。所以總筆數再多，頁面長度和速度都不受影響。
- 網址加上 `?month=2026-11` 可以直接開啟某個月，方便把連結傳給別人。
- **其他列表**（消息、文章、收支明細，以及後台的各個列表）會把資料全部讀出來，一批 500 筆分批讀取，沒有「只顯示最近幾筆」的限制。安全上限是每張資料表 20,000 筆。
- **登記的方式**：目前是在後台一筆一筆登記。日後每個月的筆數多了（大約常態超過 200 筆），可以加上「從 Excel 批次匯入」的功能，不必重複打字。

### 常見狀況

| 狀況 | 處理 |
| --- | --- |
| 執行新的 SQL 檔之後，網站或後台顯示「資料暫時無法載入」 | 到 SQL Editor 執行 `notify pgrst, 'reload schema';`，通知 Data API 重新讀取資料表的欄位，再重新整理網頁 |
| 更新程式之後，後台某一頁的表單打不開 | 瀏覽器還留著舊版的程式，按 Ctrl+F5 重新整理 |
| 後台登入後顯示「沒有後台權限」 | 這個帳號不在人員名單上，或已被停用。用 `05_add_staff.sql` 加回去 |

### 更新 supabase-js

`admin/vendor/supabase.js` 是從 npm 套件 `@supabase/supabase-js` 的 `dist/umd/supabase.js` 複製來的。要更新時，下載新版的同一個檔案覆蓋即可。

## 直接在 Supabase 修改內容

後台系統是主要的編輯方式。需要時也可以直接在 Supabase 後台修改：

1. 進入 Supabase 後台，左側選 **Table Editor**，點要編輯的資料表。
2. 新增：按 **Insert → Insert row**，填好欄位後儲存。修改：直接點儲存格編輯。
3. 回到網站重新整理，就會看到新內容。

各資料表要填的欄位：

| 資料表 | 必填 | 選填 |
| --- | --- | --- |
| `site_news` | `display_date` 顯示日期、`tag` 類型、`title` 標題 | `lunar_text` 農曆說明、`summary` 摘要、`content` 內文 |
| `site_articles` | `category` 分類、`title` 標題 | `summary` 摘要、`content` 內文、`published_at` 發布日 |
| `site_deities` | `name` 聖號 | `role`（只有主祀神尊填「主祀神尊」）、`photo_url` 照片網址、`intro` 介紹、`birthday` 聖誕千秋、`sort_order` 排序 |
| `site_finance_reports` | `title` 名稱、`file_url` PDF 網址、`period_date` 所屬月份第一天 | |
| `site_donors` | `donated_at` 日期、`display_name` 芳名、`donation_type` 類別（`money` 金錢或 `goods` 物品）；金錢填 `amount` 金額，物品填 `item_text` 物品內容 | `purpose` 用途 |

幾個要點：

- **下架**：每張表都有 `is_published`，取消勾選該筆資料就從網站消失，資料還留著。
- **消息的日期**：公告填發布日，祭典與活動填舉辦日。日期新的排前面。
- **類型與分類可以自己新增**：`tag` 或 `category` 填了新的名稱，網站的篩選按鈕會自動多一顆。
- **芳名錄是公開的**：不要填電話、地址。希望不具名者，`display_name` 填「善信」。

### 在 Supabase 上傳照片與 PDF

透過後台系統上傳時不需要這些步驟。

1. 左側選 **Storage**，進入 `site-media`。
2. 上傳檔案。檔名請用英文與數字，例如 `deity-xuantian.jpg`、`report-2026-12.pdf`。
3. 點檔案，複製公開網址（Get URL）。
4. 把網址貼到資料表的 `photo_url` 或 `file_url`；要放進內文的圖片，寫成 `![圖片說明](網址)`。

## 內文格式

內文照平常打字即可。後台的內文編輯器有按鈕可以代替下面的記號，右側會即時預覽：

| 想要的效果 | 寫法 |
| --- | --- |
| 分段 | 兩段之間空一行 |
| 小標題 | `## 小標題`（更小一級用 `###`） |
| 條列 | 每行開頭 `- ` |
| 編號條列 | 每行開頭 `1. `、`2. ` |
| 引文 | 每行開頭 `> ` |
| 粗體 | `**重點**` |
| 連結 | `[文字](網址)` |
| 圖片 | `![圖片說明](網址)`，單獨放一行 |

範例：

```
齊麟宮將於農曆六月廿四舉行祝壽大典。

## 儀程

1. 上午九時 祝壽科儀
2. 上午十一時 獻供

> 當日請著整齊服裝。

報名請洽 [LINE 官方帳號](https://line.me/...)。
```

內文裡貼 HTML 或程式碼不會生效，只會原樣顯示成文字。

## 防止 Supabase 專案被暫停

Supabase 免費方案的專案，一週內資料庫查詢太少就會被暫停。暫停後網站會顯示「資料暫時無法載入」，後台也無法登入。

`.github/workflows/keep-supabase-active.yml` 這個排程每天臺灣時間凌晨 3:17 左右，自動對五張資料表各查詢一次。連線資料直接讀 `js/config.js`，不需要另外設定。

- **手動測試**：GitHub 儲存庫 → **Actions** → 左側選 **Keep Supabase active** → **Run workflow**。十幾秒後出現綠色勾勾代表成功。
- **排程只認 `main` 分支**，檔案要合併到 `main` 才會生效。
- **儲存庫超過 60 天沒有任何提交時，GitHub 會自動停用排程並寄信通知。** 內容現在都從後台編輯，不會產生提交，所以這種情況有可能發生。收到通知後，到 Actions 分頁選這個排程，按 **Enable workflow** 即可恢復。
- **查詢失敗時**排程會顯示紅色叉叉，GitHub 會寄信通知。先確認 Supabase 專案是否被暫停。
- **專案真的被暫停時**：登入 Supabase 後台，專案頁面會顯示已暫停，按恢復的按鈕，等幾分鐘即可。資料與設定都會保留。**恢復有期限**，Supabase 的文件寫的是暫停後一年內，請不要放著不處理。暫停前 Supabase 會先寄警告信到註冊信箱。
- **這個排程用公開網址取得儲存庫的檔案**，所以儲存庫必須維持公開。日後如果要改成不公開，排程要跟著改寫。

## 分享連結的預覽

各頁的 `<head>` 有一組 `og:` 開頭的 meta 標籤，決定連結貼到 LINE、Facebook 時顯示的標題、說明與圖片（`assets/img/share.jpg`）。

- **分享圖的網址必須是完整網址**，目前寫的是 `https://letthecatoutofthebag.github.io/CHI-LIN-GUNG/`。日後換網域，要把七個 HTML 檔裡的這段網址一起換掉。
- **單則消息、單篇文章的預覽不會顯示該則的標題。** LINE 與 Facebook 只讀 HTML 原始檔、不執行 JavaScript，而內文是 JavaScript 讀取後才填入的，所以分享 `news.html?id=3` 時，預覽顯示的是「歲時盛事｜齊麟宮」。

## 注意事項

- **書法字型只收錄部分文字。** `assets/fonts/masa-brush-subset.woff2` 只包含目前標題與五尊神尊聖號用到的字。新增神尊或更改書法標題時，字型檔沒有的字會改用明體顯示，需要重新產生字型檔。字型來源是正風毛筆字體（SIL Open Font License 授權）。
- **宮印、題字、對聯都是暫代。** 宮印是 `assets/img/seal.svg`，之後換成宮裡的宮印時替換這個檔案即可。

## 開發階段

1. 靜態網站：完成。
2. 接上 Supabase：完成。
3. 消息與文章的內文頁、分享用的 meta 標籤：完成。
4. 後台系統：完成。
5. 填入正式內容，更換宮印、題字、對聯。
6. 上線：接 LINE 圖文選單與社群連結。
