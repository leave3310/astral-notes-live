import { onMounted, ref } from 'vue'
import type { FontSize } from '@/shared/types/content'

const FONT_STORAGE_KEY = 'astral:episode-font-size'

export const FONT_OPTIONS: ReadonlyArray<{ id: FontSize; label: string }> = [
  { id: 'sm', label: '小' },
  { id: 'md', label: '標準' },
  { id: 'lg', label: '大' },
]

export function useFontSize() {
  const fontSize = ref<FontSize>('md')

  function setFontSize(id: FontSize) {
    if (!FONT_OPTIONS.some(opt => opt.id === id)) return
    fontSize.value = id
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(FONT_STORAGE_KEY, id)
      } catch {
        // 忽略無痕模式或儲存權限受限的情況
      }
    }
  }

  onMounted(() => {
    try {
      const saved = window.localStorage.getItem(FONT_STORAGE_KEY) as FontSize | null
      if (saved && FONT_OPTIONS.some(opt => opt.id === saved)) {
        fontSize.value = saved
      } else {
        const earlier = window.localStorage.getItem('astral:font')
        if (earlier !== null && /^[0-4]$/.test(earlier)) {
          fontSize.value = (['sm', 'md', 'md', 'lg', 'lg'] as FontSize[])[Number(earlier)]
        }
      }
    } catch {
      // 忽略無痕模式或儲存權限受限的情況
    }
  })

  return { fontSize, setFontSize }
}
