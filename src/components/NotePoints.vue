<script setup>
import { Play } from 'lucide-vue-next'
import { clock, watchUrl } from '../format.js'
defineProps({ points: Array, videoId: String })
</script>
<template>
  <dl class="note-points">
    <div v-for="point in points" :key="point.start" class="note-point">
      <dt>{{ point.title }}</dt>
      <dd>{{ point.body }} <a class="citation" :href="watchUrl(videoId, point.start)" target="_blank" rel="noopener noreferrer" :aria-label="point.title + '，從 ' + clock(point.start) + ' 觀看原片（另開分頁）'"><Play aria-hidden="true" fill="currentColor" :size="10" />{{ clock(point.start) }}</a></dd>
    </div>
  </dl>
</template>
