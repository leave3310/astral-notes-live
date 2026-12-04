# 星象手記

唐綺陽每月直播的繁體中文閱讀筆記，以 Vue 3、vite-ssg 與 UnoCSS 製作。可從月份找整場手記，也可以挑一個星座回顧歷月重點。

## 本機預覽

使用 Node.js 24.15 以上的 24.x 版本，以及 package.json 指定的 pnpm 版本。可使用 Corepack 啟用 pnpm。

```sh
pnpm install --frozen-lockfile
pnpm run dev
```

開啟終端機顯示的 Local 網址。

## 每月收錄

1. 每場直播在 `content/` 建立同名的 `.video.json` 和 `.summary.json`。影片資料填 `id`（YouTube 影片 ID）、`date`（直播日期）、`title`（原片標題）、`channel`（頻道）與 `duration`（片長秒數，可填 `null`）。
2. 用原片核對時間後，把總論、時段與分星座的閱讀筆記寫進摘要檔。原始逐字稿請儲存在儲存庫外。 以十二月為範例，用 `month` 指定運勢所屬月份。`.chapters.json` 可收錄原片章節。
3. 執行 `pnpm run dev` 或 `pnpm run build`。建置會檢查資料格式與時間戳，並更新網站索引。

## 播放和個人筆記

時間戳可在月運頁的 YouTube 播放器定位；影片不允許嵌入時可用原片連結開啟對應秒數。太陽／上升選擇跨月共用，每則筆記依影片與星座分開儲存在目前瀏覽器。匯出功能會將本期已標記或寫過筆記的星座及原片時間連結整理成 Markdown。

## 建置與本機驗證

```sh
pnpm run build
pnpm run preview
```

可用 `PAGES_BASE_PATH` 模擬 GitHub Pages 的專案子路徑。建置與預覽時使用相同的路徑：

```sh
PAGES_BASE_PATH=/astral-notes-live/ pnpm run build
PAGES_BASE_PATH=/astral-notes-live/ pnpm run preview
```

## 程式碼檢查

```sh
pnpm run lint       # Oxlint 檢查 JS、TS 與 Vue SFC 的 script
pnpm run lint:fix   # 執行 Oxlint 自動修正
pnpm run check      # 型別、lint 與靜態建置
```

Oxlint 是唯一的 linter，使用內建 TypeScript 與 Vue plugins；Vue template 仍由 vue-tsc 與 Vite 進行型別及編譯驗證，但不再執行原有 ESLint template lint 或 UnoCSS class 排序檢查。元件請繼續使用 UnoCSS utility classes 或 `uno.config.ts` shortcuts，避免在 SFC 中新增 `<style>`；此規範目前由 code review 確認，不再由 linter 強制。

## Commit Message 規範

本專案透過 Lefthook 的 `commit-msg` hook 在本機檢查 Conventional Commits，不新增 CI gate。執行 `pnpm install --frozen-lockfile` 安裝依賴時，Lefthook 的 postinstall 會嘗試自動安裝 Git hooks；若未安裝成功，請執行 `pnpm run hooks:install`。若 Git 已設定 `core.hooksPath` 或已有其他 hook，先確認設定及既有 hook，不要直接強制覆蓋。

格式為 `type(scope)!: subject`，scope 與 breaking-change 標記 `!` 可省略。允許的 type 為 feat、fix、docs、style、refactor、perf、test、build、ci、chore、revert；scope 使用小寫英數、點、底線、連字號或斜線。提交主旨及選填內文以臺灣繁體中文為主，英文 type、scope、技術名詞、檔名、指令、原始錯誤訊息及標準 footer（如 `BREAKING CHANGE:`）可保留原文。Hook 只檢查首行的格式、中文是否存在及部分常見簡體字，拒絕全英文主旨或含常見簡體字的主旨；此語言檢查屬啟發式，無法百分之百辨識繁簡或判定語言比例。後續多行內文與 footer 可正常使用，其語言規範由作者與 Agent 遵守。PR 標題及內文亦須遵循繁體中文規範。預設的 Merge、Revert、fixup!、squash! 等未符合此格式的訊息也會被拒絕，請改成符合規範的訊息。

本機驗收（請先確認工作樹與暫存區乾淨，在測試分支執行，不要推送測試提交）：

```sh
pnpm install --frozen-lockfile
pnpm run hooks:install
git switch -c test/commit-hook
git commit --allow-empty -m "update readme" # 預期失敗，不產生 commit
git commit --allow-empty -m "docs: update README" # 預期失敗：全英文主旨
git commit --allow-empty -m "fix: 修复路由错误" # 預期失敗：常見簡體字
git commit --allow-empty -m "chore: 驗證 commit hook" # 預期成功
git commit --allow-empty -m "fix(router): 修正 Vue Router 路由" # 預期成功
git commit --allow-empty -m "feat(router)!: 調整路由" -m "BREAKING CHANGE: 路由結構已更新" # 預期成功
git switch -
git branch -D test/commit-hook
```

以上最後兩行只用於清除這次專用測試分支。不得使用 `--no-verify`、`LEFTHOOK=0` 或其他方式繞過本機驗證。注意 Git hooks 無法攔截 GitHub 網頁或 API 直接建立的 commit。

## 本機發布 PR

PR 內容採用 [Matt Pocock 的 PR 格式](https://github.com/mattpocock/skills/tree/main/skills/engineering/pr)：異動摘要、驗證證據（修改前／修改後）、合併風險（可逆性／影響範圍）。唯一模板為 `.github/pull_request_template.md`。安裝 GitHub CLI（`gh`）並完成 `gh auth login` 後，在已推送的 feature branch 執行：

```sh
pnpm --silent run pr --template > /tmp/astral-pr.md
# 編輯 /tmp/astral-pr.md，填入實際異動、驗證證據及風險
pnpm run pr --check --title "feat: 新增功能" --body-file /tmp/astral-pr.md
pnpm run pr --title "feat: 新增功能" --body-file /tmp/astral-pr.md
```

`--check` 只驗證，不發布；加上 `--draft` 可發布 Draft PR。PR 標題及各欄位一律使用臺灣繁體中文，英文類型前綴、技術名詞、程式碼及指令可保留。腳本會檢查中文是否存在及部分常見簡體字；這是啟發式檢查，無法完整辨識繁簡或保證語言品質。發布指令本身也會驗證格式及語言，欄位不完整或語言檢查不通過時以非零狀態結束，不呼叫 GitHub CLI。這是本機發布流程，不增加 CI 檢查或分支保護。直接使用 GitHub UI、API 或原生 `gh pr create` 仍能繞過本機腳本，因此專案貢獻者與 Agent 應統一使用此入口。

## GitHub Pages 部署

首次使用時，在 GitHub 儲存庫的 **Settings → Pages → Build and deployment** 將 **Source** 設為 **GitHub Actions**。GitHub Pages 會依網站的可見性設定提供建置後的頁面；這個公開儲存庫的 Pages 網站可公開瀏覽。

PR 會檢查型別、lint 與靜態建置。合併到 `main` 後，GitHub Actions 會讀取 Pages 的實際路徑、建置並發布 `dist/`。也可在 **Actions → GitHub Pages → Run workflow** 選擇 `main` 手動部署。部署完成後，工作流程會顯示網站網址。

首頁顯示最新一期。從網站根目錄可開啟 `archive/` 月份典藏、`months/YYYY-MM/` 月份入口、`live/直播年月/影片ID/` 單場直播及 `signs/` 星座歷月。這些頁面都有獨立的靜態 HTML，可直接開啟或重新整理。

## Google Analytics 4

- 在 GA4 建立 `https://zodi.page` 的 Web 資料串流，取得 Measurement ID（`G-...`）。此 ID 是公開的前端識別碼，不是 API secret。
- 正式部署：在 GitHub Repository 的 **Settings → Secrets and variables → Actions → Variables** 新增 Repository variable `VITE_GA_MEASUREMENT_ID`。GitHub Actions 會在建置時注入此變數，並檢查生成的 HTML 是否包含設定值。更新變數後需要重新建置及部署（可手動執行 GitHub Pages workflow）。
- 本機設定：若需要設定環境變數，可將 `.env.example` 複製為 `.env.local`；實際 `.env`、`.env.*` 均不進版控，只有 `.env.example` 是範本。本機及非正式網域不會送出 GA4 事件。
- 只有 HTTPS 的 `zodi.page` 會啟用 Google tag；空值、本機開發和其他網域不載入追蹤。GA4 使用加強型評估的瀏覽器歷史記錄變更追蹤 SPA 頁面瀏覽，不另外手動發送 `page_view`，避免重複追蹤。
- 在 GA4 資料串流確認加強型評估的網頁瀏覽及歷史記錄變更設定已啟用。建議關閉表單互動等不需要的自動事件；不要將個人筆記或其他個人資料放入追蹤事件或 URL。程式碼不傳送筆記內容，也不啟用 Google signals 或廣告個人化。
- 上線後透過 GA4 即時報表或 Tag Assistant 驗證首頁與內部路由的網頁瀏覽事件；正式收集資料前應依實際服務對象設定隱私告知及必要的同意管理。
