<script setup>
import { CalendarDays, Clock3 } from 'lucide-vue-next'
import { duration, monthName } from '../format.js'
defineProps({ show: { type: Object, required: true } })
</script>
<template>
  <header class="issue-hero">
    <div class="shell">
      <p class="issue-month">月運 <span aria-hidden="true">／</span> {{ monthName(show.month) }}</p>
      <h1><span v-for="line in show.headline.split('｜')" :key="line">{{ line }}</span></h1>
      <p class="issue-lead">{{ show.subtitle }}</p>
      <div class="issue-meta flex flex-wrap items-center">
        <span><CalendarDays aria-hidden="true" />直播 <time :datetime="show.date">{{ show.date.replaceAll('-', '.') }}</time></span>
        <span v-if="show.duration !== null"><Clock3 aria-hidden="true" />{{ duration(show.duration) }}</span>
      </div>
    </div>
  </header>
</template>
