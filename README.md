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

## 建置與本機驗證

```sh
npm run build
npm run preview
```

可用 `PAGES_BASE_PATH` 模擬 GitHub Pages 的專案子路徑。建置與預覽時使用相同的路徑：

```sh
PAGES_BASE_PATH=/astral-notes-live/ npm run build
PAGES_BASE_PATH=/astral-notes-live/ npm run preview
```

## GitHub Pages 部署

首次使用時，在 GitHub 儲存庫的 **Settings → Pages → Build and deployment** 將 **Source** 設為 **GitHub Actions**。GitHub Pages 會依網站的可見性設定提供建置後的頁面；這個公開儲存庫的 Pages 網站可公開瀏覽。

PR 會檢查型別、lint 與靜態建置。合併到 `main` 後，GitHub Actions 會讀取 Pages 的實際路徑、建置並發布 `dist/`。也可在 **Actions → GitHub Pages → Run workflow** 選擇 `main` 手動部署。部署完成後，工作流程會顯示網站網址。

首頁顯示最新一期。從網站根目錄可開啟 `archive/` 月份典藏、`months/YYYY-MM/` 月份入口、`live/直播年月/影片ID/` 單場直播及 `signs/` 星座歷月。這些頁面都有獨立的靜態 HTML，可直接開啟或重新整理。
