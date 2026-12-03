# 星象手記

唐綺陽每月直播的繁體中文閱讀筆記，以 Vue 3、vite-ssg 與 UnoCSS 製作。可從月份找整場手記，也可以挑一個星座回顧歷月重點。

## 本機預覽

使用 Node.js 24.15 以上的 24.x 版本。

```sh
npm ci
npm run dev
```

開啟終端機顯示的 Local 網址。

## 每月收錄

1. 每場直播在 `content/` 建立同名的 `.video.json` 和 `.summary.json`。影片資料填 `id`（YouTube 影片 ID）、`date`（直播日期）、`title`（原片標題）、`channel`（頻道）與 `duration`（片長秒數，可填 `null`）。
2. 用原片核對時間後，把總論、時段與分星座的閱讀筆記寫進摘要檔。原始逐字稿請儲存在儲存庫外。 以十二月為範例，用 `month` 指定運勢所屬月份。`.chapters.json` 可收錄原片章節。
3. 執行 `npm run dev` 或 `npm run build`。建置會檢查資料格式與時間戳，並更新網站索引。

## 播放和個人筆記

時間戳可在月運頁的 YouTube 播放器定位；影片不允許嵌入時可用原片連結開啟對應秒數。太陽／上升選擇跨月共用，每則筆記依影片與星座分開儲存在目前瀏覽器。匯出功能會將本期已標記或寫過筆記的星座及原片時間連結整理成 Markdown。

## 建置與部署

```sh
npm run build
npm run preview
```

將 `dist/` 部署到私人網域的根目錄。首頁顯示最新一期，月份典藏為 `/archive/`，各月入口為 `/months/YYYY-MM/`，每場影片保有 `/live/直播年月/影片ID/` 的固定網址。星座歷月位於 `/signs/`。私人站的登入與授權由部署平台管理。
