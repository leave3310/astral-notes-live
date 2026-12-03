<script setup>
import { Sparkle } from 'lucide-vue-next'
import { useRoute } from 'vue-router'
import { useHead } from '@unhead/vue'
useHead({ htmlAttrs: { lang: 'zh-Hant-TW' }, meta: [{ name: 'theme-color', content: '#161a30' }] })
const route = useRoute()
</script>
<template>
  <a href="#main" class="skip">跳至主要內容</a>
  <header class="masthead">
    <div class="shell spread">
      <RouterLink to="/" class="brand" aria-label="星象手記首頁"><Sparkle aria-hidden="true" /><strong>星象手記</strong></RouterLink>
      <nav class="topnav row-center" aria-label="主要導覽">
        <RouterLink to="/" :class="{ selected: route.meta.show }">本期手記</RouterLink>
        <RouterLink to="/archive/" :class="{ selected: route.path.startsWith('/archive') || route.path === '/months/' }">月份典藏</RouterLink>
        <RouterLink to="/signs/" :class="{ selected: route.path.startsWith('/signs') }">星座歷月</RouterLink>
      </nav>
    </div>
  </header>
  <main id="main"><RouterView v-slot="{ Component, route: page }">
    <component :is="Component" :key="page.meta.show?.id || page.path" />
  </RouterView></main>
  <footer class="colophon"><div class="shell spread"><span>星象手記</span><RouterLink to="/archive/">月份典藏</RouterLink></div></footer>
</template>
