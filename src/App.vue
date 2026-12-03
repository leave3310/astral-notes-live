<script setup lang="ts">
import { RouterView, useRoute } from 'vue-router'
import { useHead } from '@unhead/vue'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import type { CatalogItem } from '@/shared/types/content'
import rawCatalog from '@/generated/catalog.json'
import { monthPath } from '@/shared/utils/format'

const route = useRoute()
const catalog = rawCatalog as CatalogItem[]
const origin = 'https://zodi.page'

function canonicalPath(): string {
  if (route.path === '/months/') return '/archive/'
  const show = route.meta.show
  if (show && route.path === show.path && catalog.find(item => item.month === show.month)?.id === show.id) {
    return monthPath(show.month)
  }
  return route.path
}

useHead(() => ({
  htmlAttrs: { lang: 'zh-Hant-TW' },
  meta: [{ name: 'theme-color', content: '#161a30' }],
  link: [{ rel: 'canonical', href: new URL(canonicalPath(), origin).href }],
}))
</script>

<template>
  <DefaultLayout>
    <RouterView v-slot="{ Component, route: page }">
      <component :is="Component" :key="(page.meta.show as CatalogItem | undefined)?.id || page.path" />
    </RouterView>
  </DefaultLayout>
</template>
