import { ViteSSG } from 'vite-ssg'
import App from '@/App.vue'
import { attachRouteDataLoaders, routes, scrollBehavior } from '@/router'
import '@unocss/reset/tailwind-compat.css'
import 'virtual:uno.css'
import '@/styles/base.css'

export const createApp = ViteSSG(
  App,
  { routes, scrollBehavior },
  ({ router }) => {
    attachRouteDataLoaders(router)
  },
  { hydration: !import.meta.env.DEV },
)
