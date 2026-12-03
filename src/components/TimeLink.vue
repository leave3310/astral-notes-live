<script setup>
import { inject } from 'vue'
import { Play } from 'lucide-vue-next'
import { clock, watchUrl } from '../format.js'
import { ordinaryClick } from '../playback.js'

const props = defineProps({
  show: { type: Object, required: true },
  start: { type: Number, required: true },
  label: { type: String, required: true },
})
const play = inject('episodePlayback', null)

function activate(event) {
  if (ordinaryClick(event) && play?.(props.start, props.label) === true) event.preventDefault()
}
</script>

<template>
  <a class="time-link" :href="watchUrl(show.id, start)" target="_blank" rel="noopener noreferrer"
    :aria-label="'播放' + label + '，從 ' + clock(start) + ' 開始'" @click="activate">
    <Play :size="11" fill="currentColor" aria-hidden="true" />
    <slot></slot><span class="time-digits">{{ clock(start) }}</span>
  </a>
</template>

<style scoped>
.time-link { display: inline-flex; align-items: center; gap: .34rem; width: fit-content; min-height: 28px; border-radius: 3px; padding: .12rem .32rem; color: #765a2c; vertical-align: baseline; text-decoration: none; white-space: nowrap; }
.time-link:hover, .time-link:focus-visible { color: #4c391b; background: #eee6d6; }
.time-link:focus-visible { outline: 2px solid #927038; outline-offset: 2px; }
.time-link svg { flex: none; }
.time-digits { font: 600 .78rem/1.4 ui-monospace, "SFMono-Regular", Menlo, monospace; letter-spacing: .025em; font-variant-numeric: tabular-nums; }
</style>
