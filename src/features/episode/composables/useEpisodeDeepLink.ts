import { onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import type { CatalogItem, EpisodeEdition } from '@/shared/types/content'

export function useEpisodeDeepLink(options: {
  show: () => CatalogItem
  edition: () => EpisodeEdition
  onSeek: (start: number, title: string) => void
  onOpenExport: () => void
}) {
  const route = useRoute()

  function handleHash(hash: string) {
    if (hash === '#my-notes') {
      options.onOpenExport()
    }
  }

  function onHashChange() {
    if (typeof window !== 'undefined') {
      handleHash(window.location.hash)
    }
  }

  function playDeepLink(value: unknown) {
    if (typeof value !== 'string' || !/^\d+$/.test(value)) return
    const start = Number(value)
    const show = options.show()
    if (!Number.isSafeInteger(start) || (show.duration !== null && start > show.duration)) return
    const chapter = options.edition().chapters.findLast(item => item.start <= start)
    options.onSeek(start, chapter?.title || show.title)
  }

  watch(() => route.hash, handleHash)
  watch(() => route.query.t, playDeepLink, { flush: 'post' })

  onMounted(() => {
    handleHash(window.location.hash)
    playDeepLink(route.query.t)
    window.addEventListener('hashchange', onHashChange)
  })

  onUnmounted(() => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('hashchange', onHashChange)
    }
  })
}
