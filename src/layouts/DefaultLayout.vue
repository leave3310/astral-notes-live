<script setup lang="ts">
import { useRoute, RouterLink } from 'vue-router'
import rawCatalog from '@/generated/catalog.json'
import type { CatalogItem } from '@/shared/types/content'
import { monthPath } from '@/shared/utils/format'

const catalog = rawCatalog as CatalogItem[]
const route = useRoute()
const logoUrl = `${import.meta.env.BASE_URL}logo.svg`
const latestPath = monthPath(catalog[0].month)

function navClass(active: boolean): string {
  return [
    'relative inline-flex min-h-[44px] items-center whitespace-nowrap text-[0.85rem] sm:text-[1rem] font-sans sm:font-serif tracking-[0.02em] sm:tracking-[0.08em] no-underline transition-colors hover:text-[#ead4ab]',
    active
      ? 'text-[#ead4ab] after:content-empty after:absolute after:bottom-1.5 sm:after:bottom-2 after:inset-x-0.5 after:h-0.5 after:bg-[#c7a56a]'
      : 'text-paper',
  ].join(' ')
}
</script>

<template>
  <a
    href="#main"
    class="absolute left-3 z-20 bg-white px-4 py-2 text-navy font-sans no-underline -top-20 focus:top-1.5"
  >
    跳至主要內容
  </a>

  <header class="border-b border-[#5a554d] border-solid bg-navy-bar text-paper">
    <div class="shell min-h-[54px] flex flex-wrap items-center justify-between gap-2 py-1.5 sm:min-h-[63px] sm:flex-nowrap sm:py-0">
      <RouterLink
        to="/"
        class="inline-flex items-center gap-1.5 whitespace-nowrap text-paper no-underline sm:gap-3"
        aria-label="星象手記首頁"
      >
        <img :src="logoUrl" alt="" aria-hidden="true" width="32" height="32" class="h-7 w-7 sm:h-9 sm:w-9" />
        <strong class="text-[1.25rem] font-bold leading-[1.1] tracking-[0.08em] font-serif sm:text-[1.72rem] sm:tracking-[0.13em]">
          星象手記
        </strong>
      </RouterLink>

      <nav class="w-full flex items-center justify-between gap-3 sm:w-auto sm:justify-end sm:gap-[clamp(16px,2.6vw,38px)]" aria-label="主要導覽">
        <RouterLink to="/" :class="navClass(route.path === '/')">首頁</RouterLink>
        <RouterLink
          :to="latestPath"
          :class="navClass(route.path !== '/' && (route.meta.show as CatalogItem | undefined)?.month === catalog[0].month)"
        >
          本期手記
        </RouterLink>
        <RouterLink
          to="/archive/"
          :class="navClass(route.path.startsWith('/archive') || route.path === '/months/')"
        >
          月份典藏
        </RouterLink>
        <RouterLink to="/signs/" :class="navClass(route.path.startsWith('/signs'))">星座歷月</RouterLink>
      </nav>
    </div>
  </header>

  <main id="main">
    <slot />
  </main>

  <footer class="mt-11 border-t border-line border-solid text-ink-subtle">
    <div class="shell min-h-[65px] spread text-[0.9rem] leading-[1.6] font-sans">
      <span class="text-[1.05rem] text-ink font-semibold tracking-[0.12em] font-serif">星象手記</span>
      <RouterLink to="/archive/" class="text-ink-subtle no-underline hover:underline">月份典藏</RouterLink>
    </div>
  </footer>
</template>
