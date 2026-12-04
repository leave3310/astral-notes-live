# Repository instructions

本專案統一使用 package.json 指定版本的 pnpm 管理依賴與執行 scripts。

## Commit Message 規範（必須遵循）

安裝依賴後確認 Lefthook 的 Git hooks 已安裝（必要時執行 `pnpm run hooks:install`）。每次提交前須遵守 Conventional Commits，格式為 `type(scope)!: subject`（scope 與 ! 可省略），允許的 type 及 scope 格式見 README。提交主旨及選填內文一律以臺灣繁體中文為主；英文 type、scope、技術名詞、檔名、指令、原始錯誤訊息及標準 footer（如 `BREAKING CHANGE:`）可保留原文。不得以全英文或簡體中文作為提交主旨。本機 Hook 檢查首行格式、中文是否存在及部分常見簡體字；選填內文的語言由作者與 Agent 遵守。禁止透過 `--no-verify`、`LEFTHOOK=0` 或其他方式跳過 hook；若無法使用本機 Git，須明確說明無法驗證 hook，不得聲稱已通過。

## PR 發布規範（必須遵循）

建立任何 PR 前，必須使用本機 PR 發布腳本。不得直接使用 `gh pr create` 或在可執行本機腳本時透過 GitHub API／connector 繞過驗證。不依賴 Agent Skill。

1. 使用 `pnpm --silent run pr --template > /tmp/astral-pr.md` 取得唯一模板。
2. PR 標題及所有敘述均須使用臺灣繁體中文，包括異動摘要、修改前後證據、可逆性說明及影響範圍。Conventional Commits 的英文前綴（如 feat、fix）、技術名詞、指令、檔名、程式碼及原始錯誤訊息可保留原文。不得只用英文或簡體中文撰寫。
3. 執行相關檢查（參考 README），提交並推送 feature branch。不得宣稱未實際執行的測試已通過。
4. 使用 `pnpm run pr --title "feat: 新增功能" --body-file /tmp/astral-pr.md` 發布。僅驗證時加上 `--check`，標題與內文仍必填。

若無法使用本機 shell 或 GitHub CLI，必須告知無法執行規定的發布流程，不得默默繞過。

格式源自 [Matt Pocock 的 PR Skill](https://github.com/mattpocock/skills/tree/main/skills/engineering/pr)，唯一模板位於 `.github/pull_request_template.md`。
