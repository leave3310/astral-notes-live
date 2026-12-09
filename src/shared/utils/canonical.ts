import rawCatalog from '@/generated/catalog.json'
import type { CatalogItem } from '@/shared/types/content'
import { monthPath } from '@/shared/utils/format'

const catalog = rawCatalog as CatalogItem[]

/** 每月在 catalog 中的第一集，其內容即 `/months/YYYY-MM/` 月份頁。 */
const monthLeadIds = new Set(
  [...new Set(catalog.map(show => show.month))].map(
    month => catalog.find(show => show.month === month)!.id,
  ),
)

/**
 * 回傳節目的標準網址路徑。
 * 月份代表集以 `/months/YYYY-MM/` 為標準網址，其餘集數維持 `/live/...`。
 * 站內連結與 `<link rel="canonical">` 皆應使用此函式，避免 Google 收到不一致的訊號。
 */
export function canonicalShowPath(show: CatalogItem): string {
  return monthLeadIds.has(show.id) ? monthPath(show.month) : show.path
}
