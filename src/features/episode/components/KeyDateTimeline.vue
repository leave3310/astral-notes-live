<script setup lang="ts">
import type { CalendarEvent, CatalogItem } from '@/shared/types/content'
import TimeLink from '@/shared/ui/TimeLink.vue'

defineProps<{
  show: CatalogItem
  items: CalendarEvent[]
}>()
</script>

<template>
  <ol class="m-0 list-none p-0">
    <li
      v-for="(item, index) in items"
      :key="item.date + '-' + index"
      class="relative grid grid-cols-1 gap-1 pb-5 pl-4.5 before:absolute before:bottom-0 before:left-1 before:top-2 sm:grid-cols-[7.75rem_minmax(0,1fr)] before:w-px sm:gap-6 before:bg-line last:pb-0 sm:pb-6 sm:pl-0 before:content-empty sm:before:left-[7.75rem] last:before:hidden"
    >
      <div class="relative text-left text-[0.92rem] text-gold-text font-semibold leading-[1.45] tabular-nums after:absolute after:top-2 after:z-10 after:h-[7px] after:w-[7px] after:rounded-full after:bg-gold sm:pr-4 sm:pt-0.5 sm:text-right after:shadow-[0_0_0_3px_#faf7f0] after:content-empty after:-left-[15px] sm:after:left-auto sm:after:-right-[4px]">
        {{ item.date }}
      </div>
      <div class="min-w-0 sm:pl-2">
        <div class="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h3 class="m-0 break-words text-[calc(var(--ep-body-size,1.03125rem)*1.04)] text-ink font-semibold leading-[1.45]">
            {{ item.title }}
          </h3>
          <TimeLink :show="show" :start="item.start" :label="item.title">來源片段</TimeLink>
        </div>
        <p class="m-0 max-w-[68ch] ep-body text-ink-muted">{{ item.body }}</p>
      </div>
    </li>
  </ol>
</template>
