<script setup>
import { CalendarDays, Clock3, Play, ArrowDown } from 'lucide-vue-next'
import { duration, watchUrl } from '../format.js'
defineProps({ show: { type: Object, required: true }, hasIndex: Boolean })
</script>
<template>
  <header class="episode-hero">
    <div class="hero-meta row-center">
      <span class="row-center"><CalendarDays aria-hidden="true" /><time :datetime="show.date">{{ show.date.replaceAll('-', '.') }}</time></span>
      <span v-if="show.duration !== null" class="row-center"><Clock3 aria-hidden="true" />直播 {{ duration(show.duration) }}</span>
    </div>
    <h1><span v-for="line in show.headline.split('｜')" :key="line">{{ line }}</span></h1>
    <p class="hero-intro">{{ show.subtitle }}</p>
    <div class="hero-actions flex flex-wrap items-center gap-3">
      <RouterLink v-if="hasIndex" :to="{ path: show.path, hash: '#sign-index' }" class="watch row-center"><ArrowDown aria-hidden="true" />找我的星座</RouterLink>
      <a :href="watchUrl(show.id)" target="_blank" rel="noopener noreferrer" class="hero-original row-center"><Play :size="14" aria-hidden="true" />觀看原片</a>
    </div>
  </header>
</template>
