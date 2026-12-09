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

database/
  01_tables.sql          建立資料表與公開唯讀規則
  02_sample_data.sql     第一批示意資料
  03_sample_content.sql  示範內文（可選）
```

## 常見修改要動哪裡

| 想改的東西 | 檔案 |
| --- | --- |
| 廟址、參拜時間、LINE 連結、Google 地圖、捐款帳戶 | `js/config.js` |
| 選單項目、頁尾文字 | `js/layout.js` |
| 顏色、字體大小 | `css/base.css` 最上方的色票與字體設定 |
| 首頁主視覺的對聯、標語 | `index.html` 的「主視覺」區塊 |
| 沿革文字、廟貌照片 | `about.html` 的「沿革」區塊、`index.html` 的「開基緣起」區塊 |
| 消息、文章、神尊、收支明細、芳名錄 | Supabase 的資料表（見下一節） |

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

網站訪客對這些資料表只有讀取權限，新增與修改一律在 Supabase 後台進行。

## 在 Supabase 新增與修改內容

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

### 上傳照片與 PDF

1. 左側選 **Storage**，進入 `site-media`。
2. 上傳檔案。檔名請用英文與數字，例如 `deity-xuantian.jpg`、`report-2026-12.pdf`。
3. 點檔案，複製公開網址（Get URL）。
4. 把網址貼到資料表的 `photo_url` 或 `file_url`；要放進內文的圖片，寫成 `![圖片說明](網址)`。

## 內文格式

`content` 欄位照平常打字即可，需要排版時再加下面的記號：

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
3. 消息與文章的內文頁、分享用的 meta 標籤：程式已備妥，待驗收。
4. 後台系統：讓其他人登入後編輯內容。
5. 填入正式內容，更換宮印、題字、對聯。
6. 上線：接 LINE 圖文選單與社群連結。
