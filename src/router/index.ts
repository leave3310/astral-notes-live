import { nextTick } from 'vue'
import type { Component } from 'vue'
import type { RouteRecordRaw, Router, RouterScrollBehavior } from 'vue-router'
import HomePage from '@/features/home/HomePage.vue'
import ArchivePage from '@/features/archive/ArchivePage.vue'
import EpisodePage from '@/features/episode/EpisodePage.vue'
import SignIndexPage from '@/features/signs/SignIndexPage.vue'
import SignDetailPage from '@/features/signs/SignDetailPage.vue'
import rawCatalog from '@/generated/catalog.json'
import { ZODIAC } from '@/shared/constants/zodiac'
import type { CatalogItem, EpisodeEdition, SignHistoryItem, ZodiacMeta } from '@/shared/types/content'
import { monthPath } from '@/shared/utils/format'

declare module 'vue-router' {
  interface RouteMeta {
    show?: CatalogItem
    edition?: EpisodeEdition
    sign?: ZodiacMeta
    history?: SignHistoryItem[]
  }
}

const catalog = rawCatalog as CatalogItem[]
const editions = import.meta.glob<EpisodeEdition>('../generated/episodes/*.json', { import: 'default' })
const histories = import.meta.glob<SignHistoryItem[]>('../generated/signs/*.json', { import: 'default' })

function episodeRoute(path: string, show: CatalogItem, component: Component = EpisodePage): RouteRecordRaw {
  return {
    path,
    component,
    meta: { show },
    props: route => ({ show, edition: route.meta.edition }),
  }
}

const months = [...new Set(catalog.map(show => show.month))]

export const routes: RouteRecordRaw[] = [
  episodeRoute('/', catalog[0], HomePage),
  ...['/archive/', '/months/'].map(path => ({ path, component: ArchivePage })),
  ...months.map(month => {
    const show = catalog.find(item => item.month === month)!
    return episodeRoute(monthPath(month), show)
  }),
  ...catalog.map(show => episodeRoute(show.path, show)),
  { path: '/signs/', component: SignIndexPage },
  ...ZODIAC.map(sign => ({
    path: `/signs/${sign.slug}/`,
    component: SignDetailPage,
    meta: { sign },
    props: (route: { meta: { history?: SignHistoryItem[] } }) => ({
      sign,
      items: route.meta.history ?? [],
    }),
  })),
]

export const scrollBehavior: RouterScrollBehavior = async (to, _from, saved) => {
  if (saved) return saved
  if (to.hash) {
    await nextTick()
    let el = document.getElementById(to.hash.slice(1))
    const legacyChapter = /^#chapter-(\d+)$/.exec(to.hash)
    if (legacyChapter && to.meta.edition) {
      const stamp = Number(legacyChapter[1])
      const sign = to.meta.edition.signs.find(item => item.start === stamp)
      el = document.getElementById(sign?.slug || `video-${stamp}`) || el
    }
    if (el) {
      return { el, top: parseFloat(getComputedStyle(el).scrollMarginTop) || 0 }
    }
  }
  return { top: 0 }
}

export function attachRouteDataLoaders(router: Router): void {
  router.beforeResolve(async to => {
    if (to.meta.show) {
      const loader = editions[`../generated/episodes/${to.meta.show.id}.json`]
      if (loader) to.meta.edition = await loader()
    }
    if (to.meta.sign) {
      const loader = histories[`../generated/signs/${to.meta.sign.slug}.json`]
      if (loader) to.meta.history = await loader()
    }
  })
}
