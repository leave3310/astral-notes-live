<script setup lang="ts">
import { computed } from 'vue'
import { ExternalLink } from 'lucide-vue-next'
import type { CatalogItem } from '@/shared/types/content'
import { duration, formatDate, watchUrl } from '@/shared/utils/format'

const props = defineProps<{
  show: CatalogItem
}>()

const formattedDate = computed(() => formatDate(props.show.date))
const formattedDuration = computed(() => duration(props.show.duration))
const sourceUrl = computed(() => (props.show.id ? watchUrl(props.show.id, 0) : ''))
</script>

<template>
  <dl class="m-0 border-t border-line border-solid ep-body leading-[1.65]">
    <div v-if="show.title" class="grid grid-cols-1 gap-x-4 gap-y-0.5 border-b border-line border-solid py-2.5 sm:grid-cols-[7rem_minmax(0,1fr)]">
      <dt class="text-[0.9rem] text-ink-muted font-semibold">原片標題</dt>
      <dd class="m-0 min-w-0 break-words text-ink">{{ show.title }}</dd>
    </div>
    <div v-if="show.channel" class="grid grid-cols-1 gap-x-4 gap-y-0.5 border-b border-line border-solid py-2.5 sm:grid-cols-[7rem_minmax(0,1fr)]">
      <dt class="text-[0.9rem] text-ink-muted font-semibold">頻道</dt>
      <dd class="m-0 min-w-0 break-words text-ink">{{ show.channel }}</dd>
    </div>
    <div v-if="formattedDate" class="grid grid-cols-1 gap-x-4 gap-y-0.5 border-b border-line border-solid py-2.5 sm:grid-cols-[7rem_minmax(0,1fr)]">
      <dt class="text-[0.9rem] text-ink-muted font-semibold">直播日期</dt>
      <dd class="m-0 min-w-0 text-ink tabular-nums"><time :datetime="show.date">{{ formattedDate }}</time></dd>
    </div>
    <div v-if="formattedDuration" class="grid grid-cols-1 gap-x-4 gap-y-0.5 border-b border-line border-solid py-2.5 sm:grid-cols-[7rem_minmax(0,1fr)]">
      <dt class="text-[0.9rem] text-ink-muted font-semibold">片長</dt>
      <dd class="m-0 min-w-0 text-ink tabular-nums">{{ formattedDuration }}</dd>
    </div>
    <div v-if="sourceUrl" class="grid grid-cols-1 gap-x-4 gap-y-0.5 border-b border-line border-solid py-2.5 sm:grid-cols-[7rem_minmax(0,1fr)]">
      <dt class="text-[0.9rem] text-ink-muted font-semibold">原片連結</dt>
      <dd class="m-0 min-w-0">
        <a
          :href="sourceUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 rounded-[3px] text-gold-text font-semibold underline underline-offset-[3px] hover:text-gold-hover"
        >
          <span>前往 YouTube 觀看完整原片</span>
          <ExternalLink :size="14" aria-hidden="true" />
        </a>
      </dd>
    </div>
  </dl>
</template>
