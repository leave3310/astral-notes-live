<script setup lang="ts">
import { ChevronDown } from 'lucide-vue-next'
import type { CatalogItem, NotePoint } from '@/shared/types/content'
import TimeLink from '@/shared/ui/TimeLink.vue'
import { clock } from '@/shared/utils/format'

defineProps<{
  show: CatalogItem
  items: NotePoint[]
}>()
</script>

<template>
  <div class="border-t border-line border-solid">
    <details
      v-for="(item, index) in items"
      :key="item.start + '-' + index"
      class="group border-b border-line border-solid"
      :open="index === 0"
    >
      <summary class="flex cursor-pointer list-none items-baseline justify-between gap-3 py-3.5 text-[calc(var(--ep-body-size,1.03125rem)*1.04)] text-ink font-semibold leading-[1.5]">
        <span class="min-w-0 flex-1 break-words transition-colors group-hover:text-gold-hover">
          {{ item.title }}
        </span>
        <span class="inline-flex shrink-0 items-center gap-1.5 text-[0.8rem] text-gold-text tabular-nums">
          <span>{{ clock(item.start) }}</span>
          <ChevronDown :size="16" class="text-ink-muted transition-transform group-open:rotate-180" aria-hidden="true" />
        </span>
      </summary>
      <div class="max-w-[68ch] pb-4.5 ep-body text-ink">
        <p class="m-0 mb-2.5">{{ item.body }}</p>
        <TimeLink :show="show" :start="item.start" :label="item.title">回看這段</TimeLink>
      </div>
    </details>
  </div>
</template>
