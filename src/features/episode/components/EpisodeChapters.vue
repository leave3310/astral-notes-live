<script setup lang="ts">
import type { CatalogItem, ChapterItem } from '@/shared/types/content'
import TimeLink from '@/shared/ui/TimeLink.vue'

defineProps<{
  show: CatalogItem
  chapters: ChapterItem[]
}>()
</script>

<template>
  <ol class="grid grid-cols-1 m-0 list-none gap-x-8 border-t border-line border-solid p-0 sm:grid-cols-[repeat(auto-fill,minmax(17.5rem,1fr))]">
    <li
      v-for="chapter in chapters"
      :id="'video-' + chapter.start"
      :key="chapter.start + '-' + chapter.title"
      class="min-w-0 flex scroll-mt-5 items-center justify-between gap-3 border-b border-line border-solid py-3"
    >
      <span class="min-w-0 flex-1 break-words ep-body text-ink leading-[1.45]">{{ chapter.title }}</span>
      <TimeLink :show="show" :start="chapter.start" :label="chapter.title" />
    </li>
  </ol>
</template>
