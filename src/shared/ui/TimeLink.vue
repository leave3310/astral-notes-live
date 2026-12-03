<script setup lang="ts">
import { computed, inject } from 'vue'
import { RouterLink } from 'vue-router'
import type { RouteLocationRaw } from 'vue-router'
import { Play } from 'lucide-vue-next'
import type { CatalogItem, EpisodePlaybackFn } from '@/shared/types/content'
import { clock, watchUrl } from '@/shared/utils/format'
import { ordinaryClick } from '@/shared/utils/playback'

const props = withDefaults(
  defineProps<{
    show?: CatalogItem
    to?: RouteLocationRaw
    start: number
    label: string
    ariaLabel?: string
    hideIcon?: boolean
    stacked?: boolean
  }>(),
  {
    show: undefined,
    to: undefined,
    ariaLabel: '',
    hideIcon: false,
    stacked: false,
  },
)

const play = inject<EpisodePlaybackFn | null>('episodePlayback', null)

const computedAriaLabel = computed(
  () => props.ariaLabel || `播放${props.label}，從 ${clock(props.start)} 開始`,
)

function activate(event: MouseEvent) {
  if (ordinaryClick(event) && play?.(props.start, props.label) === true) {
    event.preventDefault()
  }
}
</script>

<template>
  <RouterLink
    v-if="to"
    :to="to"
    class="time-chip text-[0.82rem] font-sans -ml-1.5"
    :aria-label="computedAriaLabel"
  >
    <Play v-if="!hideIcon" :size="11" fill="currentColor" class="shrink-0" aria-hidden="true" />
    <slot />
    <span class="text-[0.78rem] font-semibold leading-[1.4] tracking-[0.025em] font-mono tabular-nums">
      {{ clock(start) }}
    </span>
  </RouterLink>

  <a
    v-else-if="show"
    :href="watchUrl(show.id, start)"
    target="_blank"
    rel="noopener noreferrer"
    :aria-label="computedAriaLabel"
    :class="
      stacked
        ? 'grid grid-cols-1 md:grid-cols-[max-content_minmax(0,1fr)] items-center gap-1 md:gap-2.5 w-full min-h-[52px] md:min-h-[39px] px-1 py-1.5 rounded-[3px] text-gold-text no-underline whitespace-normal hover:text-gold-hover hover:bg-paper-hover transition-colors'
        : 'time-chip align-baseline font-sans text-[0.84rem]'
    "
    @click="activate"
  >
    <Play v-if="!hideIcon && !stacked" :size="11" fill="currentColor" class="shrink-0" aria-hidden="true" />
    <span
      v-if="stacked"
      class="text-[0.75rem] font-semibold leading-[1.4] tracking-[0.025em] font-mono tabular-nums md:text-[0.78rem]"
    >
      {{ clock(start) }}
    </span>
    <slot />
    <span
      v-if="!stacked"
      class="text-[0.78rem] font-semibold leading-[1.4] tracking-[0.025em] font-mono tabular-nums"
    >
      {{ clock(start) }}
    </span>
  </a>
</template>
