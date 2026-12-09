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
```

## 常見修改要動哪裡

| 想改的東西 | 檔案 |
| --- | --- |
| 廟址、參拜時間、LINE 連結、Google 地圖、捐款帳戶 | `js/config.js` |
| 選單項目、頁尾文字 | `js/layout.js` |
| 顏色、字體大小 | `css/base.css` 最上方的色票與字體設定 |
| 首頁主視覺的對聯、標語 | `index.html` 的「主視覺」區塊 |
| 沿革文字、廟貌照片 | `about.html` 的「沿革」區塊、`index.html` 的「開基緣起」區塊 |
| 消息、文章、神尊、收支明細、芳名錄 | 後台系統（見「後台系統」一節） |
| 後台各單元的欄位、提示文字 | `admin/js/news.js`、`articles.js`、`deities.js`、`reports.js`、`donors.js` |

`js/config.js` 裡方括號的內容都是待填欄位，填好後全站一起更新。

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

1. Supabase 後台 → **SQL Editor**，執行 `database/04_admin.sql`。
2. **Authentication** 的登入設定裡，關閉 **Allow new users to sign up**。關閉後，外人無法自行註冊。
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
| 永久移除 | Authentication → Users 刪除該帳號，名單會一起移除 |
| 忘記密碼 | 見下方 |

**忘記密碼**：後台沒有「忘記密碼」的寄信功能（Supabase 內建的寄信服務只寄給專案團隊成員）。處理方式是由你重建帳號：

1. Authentication → Users，刪除該帳號。
2. 用同一個電子郵件重新 **Create new user**，設一組新密碼，勾選 Auto Confirm User。
3. 執行 `05_add_staff.sql`，把這個人加回名單。

過去的異動紀錄會保留，因為紀錄存的是當時的顯示名稱。

### 使用上的要點

- **草稿與發布**：表單下方的「發布到網站」開關關著時是草稿，訪客看不到。新增消息、文章、神尊時預設是草稿；收支明細與芳名預設是發布。
- **下架與刪除**：下架後資料還在，可以再發布。刪除無法復原，只有管理員能做。
- **照片**：上傳時會自動縮到長邊 1600 像素並壓縮，不必先處理。單檔上限 10 MB，接受 JPEG、PNG、WebP。
- **PDF**：單檔上限 10 MB。上傳後任何人拿到網址都能開啟，請先確認內容沒有個人資料。
- **傳錯的檔案**：後台不提供刪除檔案的功能。請到 Supabase 後台的 **Storage → site-media** 刪除，照片在 `images/`，PDF 在 `reports/`。
- **異動紀錄**：由資料庫的觸發程序自動寫入，記下誰、何時、對哪一筆做了什麼，無法從網站修改或刪除。直接在 Supabase 後台改資料也會留下紀錄，人員欄顯示「Supabase 後台」。
- **重新執行 `01_tables.sql` 之後**，要接著再執行一次 `04_admin.sql`。01 會把權限收回成只能讀取。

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
| `site_donors` | `donated_at` 日期、`display_name` 芳名、`amount` 金額 | `purpose` 用途 |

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
- **專案真的被暫停時**：登入 Supabase 後台，專案頁面會顯示已暫停，按恢復的按鈕，等幾分鐘即可。資料與設定都會保留。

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
