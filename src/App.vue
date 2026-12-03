<script setup lang="ts">
import { RouterView } from 'vue-router'
import { useHead } from '@unhead/vue'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import type { CatalogItem } from '@/shared/types/content'

useHead({
  htmlAttrs: { lang: 'zh-Hant-TW' },
  meta: [{ name: 'theme-color', content: '#161a30' }],
})
</script>

<template>
  <DefaultLayout>
    <RouterView v-slot="{ Component, route: page }">
      <component :is="Component" :key="(page.meta.show as CatalogItem | undefined)?.id || page.path" />
    </RouterView>
  </DefaultLayout>
</template>
