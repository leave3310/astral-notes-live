# 星象手記

唐綺陽每月直播的繁體中文閱讀手記。首頁顯示最新整理，月份典藏依年月收錄各篇文章。每個重點旁的小型時間戳會開啟原片對應段落，星座索引則跳到文章內文。

## 本機預覽

使用 Node.js 24.15 以上的 24.x 版本。

```sh
npm ci
npm run dev
```

開啟終端機顯示的 Local 網址。

## 新增一期直播整理

1. 每場直播在 `content/` 建立同名的 `.video.json` 和 `.summary.json`。影片資料填 `id`（YouTube 影片 ID）、`date`（直播日期）、`title`（原片標題）、`channel`（頻道）與 `duration`（片長秒數，可填 `null`）。
2. 用原片核對時間後，把總論、時段與分星座的閱讀筆記寫進摘要檔。原始逐字稿請儲存在儲存庫外。 參照十二月範例，將章節寫入 `sections`，並用 `children` 收錄各星座。
3. 執行 `npm run dev` 或 `npm run build`。建置會檢查資料格式與時間戳，並更新網站索引。

## 建置與部署

```sh
npm run build
npm run preview
```

這是使用 vite-ssg、Vue 3 和 UnoCSS 的靜態網站。可將 `dist/` 部署到私人網域根目錄。各期固定網址為 `/live/YYYY-MM/影片ID/`，典藏在 `/archive/`。登入權限由部署平台設定。
