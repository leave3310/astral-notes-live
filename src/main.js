import { ViteSSG } from 'vite-ssg'
import App from './App.vue'
import Episode from './Episode.vue'
import Archive from './Archive.vue'
import catalog from './generated/catalog.json'
import 'virtual:uno.css'
import './style.css'

const editions = import.meta.glob('./generated/episodes/*.json', { import: 'default' })
function episodeRoute(path, show) {
  return { path, component: Episode, meta: { show }, props: route => ({ show, edition: route.meta.edition }) }
}
const routes = [
  episodeRoute('/', catalog[0]),
  { path: '/archive/', component: Archive },
  ...catalog.map(show => episodeRoute(show.path, show)),
]
export const createApp = ViteSSG(App, {
  routes,
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (/^(#chapter-\d+|#sign-index)$/.test(to.hash)) {
      const target = document.getElementById(to.hash.slice(1))
      if (target) return { el: target, top: parseFloat(getComputedStyle(target).scrollMarginTop) || 0 }
    }
    return { top: 0 }
  },
}, ({ router }) => {
  router.beforeResolve(async to => {
    if (to.meta.show) {
      to.meta.edition = await editions['./generated/episodes/' + to.meta.show.id + '.json']()
    }
  })
}, { hydration: !import.meta.env.DEV })
