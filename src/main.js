import { nextTick } from 'vue'
import { ViteSSG } from 'vite-ssg'
import App from './App.vue'
import Episode from './Episode.vue'
import Home from './Home.vue'
import Archive from './Archive.vue'
import SignHistory from './SignHistory.vue'
import catalog from './generated/catalog.json'
import { monthPath } from './format.js'
import { zodiac } from './zodiac.js'
import 'virtual:uno.css'
import './style.css'

const editions = import.meta.glob('./generated/episodes/*.json', { import: 'default' })
const histories = import.meta.glob('./generated/signs/*.json', { import: 'default' })
function episodeRoute(path, show, component = Episode) {
  return { path, component, meta: { show }, props: route => ({ show, edition: route.meta.edition }) }
}
const months = [...new Set(catalog.map(show => show.month))]
const routes = [
  episodeRoute('/', catalog[0], Home),
  ...['/archive/', '/months/'].map(path => ({ path, component: Archive })),
  ...months.map(month => episodeRoute(monthPath(month), catalog.find(show => show.month === month))),
  ...catalog.map(show => episodeRoute(show.path, show)),
  { path: '/signs/', component: SignHistory },
  ...zodiac.map(sign => ({
    path: '/signs/' + sign.slug + '/', component: SignHistory, meta: { sign },
    props: route => ({ sign, items: route.meta.history }),
  })),
]
export const createApp = ViteSSG(App, {
  routes,
  async scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.hash) {
      await nextTick()
      let el = document.getElementById(to.hash.slice(1))
      const old = /^#chapter-(\d+)$/.exec(to.hash)
      if (old && to.meta.edition) {
        const stamp = Number(old[1])
        const sign = to.meta.edition.signs.find(s => s.start === stamp)
        el = document.getElementById(sign?.slug || ('video-' + stamp)) || el
      }
      if (el) return { el, top: parseFloat(getComputedStyle(el).scrollMarginTop) || 0 }
    }
    return { top: 0 }
  },
}, ({ router }) => {
  router.beforeResolve(async to => {
    if (to.meta.show) to.meta.edition = await editions['./generated/episodes/' + to.meta.show.id + '.json']()
    if (to.meta.sign) to.meta.history = await histories['./generated/signs/' + to.meta.sign.slug + '.json']()
  })
}, { hydration: !import.meta.env.DEV })
