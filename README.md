# 齊麟宮官方網站

主祀關聖帝君的齊麟宮官方網站。純 HTML、CSS、JavaScript 的靜態網站，以 GitHub Pages 發布，資料放在 Supabase。

## 本機預覽

直接用瀏覽器開啟 `index.html` 即可，不需要安裝任何東西。

## 資料夾結構

```
index.html        首頁
events.html       歲時盛事
lectures.html     明心講堂
about.html        開基緣起
donate.html       隨喜添香

css/
  base.css        色票、字體、按鈕等全站基礎
  layout.css      頁首、頁尾、回紋飾帶、內頁橫幅、麵包屑導覽
  components.css  多頁共用的元件：類型標籤、篩選按鈕、消息列表、文章卡片、分頁
  home.css        首頁專用
  about.css       開基緣起專用
  donate.css      隨喜添香專用

js/
  config.js       網站設定：廟址、參拜時間、連結、捐款帳戶、Supabase 連線
  data.js         資料來源：讀 Supabase，或顯示示意資料
  render.js       各頁共用的畫面產生函式與圖示
  layout.js       共用頁首與頁尾（全站只有這一份）
  home.js         首頁
  events.js       歲時盛事：篩選與分頁
  lectures.js     明心講堂：分類篩選
  about.js        開基緣起：神尊走馬燈、地圖
  donate.js       隨喜添香：收支明細、芳名錄

assets/
  fonts/          書法字型
  img/            宮印、背景紋樣、神尊圖

database/
  01_tables.sql       建立資料表與公開唯讀規則
  02_sample_data.sql  第一批示意資料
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
| `site_news` | 首頁最新消息、歲時盛事 |
| `site_articles` | 首頁明心講堂、明心講堂 |
| `site_deities` | 開基緣起的神尊走馬燈 |
| `site_finance_reports` | 隨喜添香的善款收支 |
| `site_donors` | 隨喜添香的芳名錄 |

每張表都有 `is_published` 欄位，取消勾選該筆資料就從網站下架。各欄位的用途寫在 `database/01_tables.sql` 的註解裡。

網站訪客對這些資料表只有讀取權限，新增與修改一律在 Supabase 後台進行。

## 注意事項

- **書法字型只收錄部分文字。** `assets/fonts/masa-brush-subset.woff2` 只包含目前標題與五尊神尊聖號用到的字。新增神尊或更改書法標題時，字型檔沒有的字會改用明體顯示，需要重新產生字型檔。字型來源是正風毛筆字體（SIL Open Font License 授權）。
- **宮印、題字、對聯都是暫代。** 宮印是 `assets/img/seal.svg`，之後換成宮裡的宮印時替換這個檔案即可。
- **消息與文章的內文頁尚未製作**，「閱讀全文」目前沒有連結。

## 開發階段

1. 靜態網站：完成。
2. 接上 Supabase：程式與資料表已備妥，待設定與驗收。
3. 消息與文章的內文頁、給搜尋引擎的 meta 標籤。
4. 填入正式內容，更換宮印、題字、對聯。
5. 上線：接 LINE 圖文選單與社群連結。
