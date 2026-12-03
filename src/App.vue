<script setup>
import { Archive as ArchiveIcon } from 'lucide-vue-next'
import { useRoute } from 'vue-router'
import { useHead } from '@unhead/vue'
import catalog from './generated/catalog.json'
useHead({ htmlAttrs: { lang: 'zh-Hant-TW' } })
const route = useRoute()
</script>

<template>
  <a href="#main" class="skip">跳至主要內容</a>
  <header class="masthead">
    <div class="shell spread">
      <RouterLink to="/" class="brand row-center" aria-label="星象手記首頁">
        <img src="/orbit.webp" alt="" width="74" height="50">
        <span><strong>星象手記</strong><small>ASTRAL NOTES</small></span>
      </RouterLink>
      <nav class="topnav row-center" aria-label="主要導覽">
        <RouterLink to="/" :class="{ current: route.meta.show?.id === catalog[0].id }">本期手記</RouterLink>
        <RouterLink to="/archive/" :class="{ current: route.path.startsWith('/archive') }"><ArchiveIcon aria-hidden="true" />月份典藏</RouterLink>
      </nav>
    </div>
  </header>
  <main id="main" class="shell">
    <RouterView v-slot="{ Component, route: page }">
      <component :is="Component" :key="page.meta.show?.id || page.path" />
    </RouterView>
  </main>
</template>
