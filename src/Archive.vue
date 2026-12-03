<script setup>
import { useHead } from '@unhead/vue'
import { CalendarDays, Clock3 } from 'lucide-vue-next'
import catalog from './generated/catalog.json'
import { duration } from './format.js'
useHead({ title: '月份典藏｜星象手記' })
const years = new Map()
for (const show of catalog) {
  const [year, month] = show.date.split('-')
  if (!years.has(year)) years.set(year, new Map())
  const months = years.get(year)
  if (!months.has(month)) months.set(month, [])
  months.get(month).push(show)
}
</script>
<template>
  <div class="archive-page">
    <h1>月份典藏</h1>
    <section v-for="[year, months] in years" :key="year" class="archive-year">
      <h2>{{ year }} 年</h2>
      <section v-for="[month, shows] in months" :key="month" class="archive-month">
        <h3>{{ Number(month) }} 月</h3>
        <RouterLink v-for="show in shows" :key="show.id" :to="show.path" class="archive-item surface">
          <span class="archive-image" aria-hidden="true"></span>
          <div><div class="row-center gap-2 archive-meta"><CalendarDays :size="18" aria-hidden="true" /><time :datetime="show.date">{{ show.date.replaceAll('-', '.') }}</time></div>
          <h4>{{ show.headline }}</h4>
          <p class="archive-excerpt">{{ show.subtitle }}</p><div class="row-center gap-3 archive-meta"><template v-if="show.duration !== null"><Clock3 :size="18" aria-hidden="true" />{{ duration(show.duration) }} 原片</template></div></div>
        </RouterLink>
      </section>
    </section>
  </div>
</template>
