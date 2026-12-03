<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useHead } from '@unhead/vue'
import { ArrowUpRight, CalendarDays, Clock3 } from 'lucide-vue-next'
import catalog from './generated/catalog.json'
import { duration, monthName } from './format.js'
import './archives.css'

useHead({
  title: '月份典藏｜星象手記',
  meta: [
    {
      name: 'description',
      content: '依獨立運勢月份與直播日期彙整各場星象解析摘要、日期與片長，前往各場完整節目與星座卡。',
    },
  ],
})

const yearGroups = computed(() => {
  const byMonth = new Map()

  for (const show of catalog) {
    if (!show || !show.month || !show.path) continue
    let group = byMonth.get(show.month)
    if (!group) {
      const [year, num] = show.month.split('-')
      group = {
        month: show.month,
        year,
        monthNumber: Number(num),
        shows: [],
      }
      byMonth.set(show.month, group)
    }
    group.shows.push(show)
  }

  const monthsSorted = Array.from(byMonth.values()).sort((a, b) =>
    b.month.localeCompare(a.month)
  )

  for (const group of monthsSorted) {
    group.shows.sort((a, b) => (b.date || '').localeCompare(a.date || ''))
  }

  const byYear = new Map()
  for (const group of monthsSorted) {
    let yearGroup = byYear.get(group.year)
    if (!yearGroup) {
      yearGroup = { year: group.year, months: [] }
      byYear.set(group.year, yearGroup)
    }
    yearGroup.months.push(group)
  }

  return Array.from(byYear.values()).sort((a, b) =>
    b.year.localeCompare(a.year)
  )
})

function formatDate(date) {
  return date ? date.replaceAll('-', '.') : ''
}
</script>

<template>
  <div class="journal-page">
    <header class="journal-hero">
      <div class="shell">
        <div class="journal-hero-top">
          <p class="journal-kicker">
            月運目錄 <span class="journal-kicker-sep" aria-hidden="true">／</span> 依運勢月份彙整
          </p>
          <RouterLink to="/signs/" class="journal-hero-link">
            <span>依十二星座查閱歷月</span>
            <ArrowUpRight :size="15" aria-hidden="true" />
          </RouterLink>
        </div>
        <h1 class="journal-title">月份典藏</h1>
        <p class="journal-lead">
          依各場直播所屬運勢月份分年收錄。點選任一場次，即可開啟當期月運摘要、時間軸與完整星座解析。
        </p>
      </div>
    </header>

    <div class="journal-main">
      <div class="shell">
        <template v-if="yearGroups.length > 0">
          <nav class="archive-index-nav" aria-label="月份快速索引">
            <h2 class="journal-section-label">月份索引</h2>
            <div class="archive-index-rows">
              <div
                v-for="yg in yearGroups"
                :key="yg.year"
                class="archive-index-row"
              >
                <span class="archive-index-year">{{ yg.year }} 年</span>
                <ul class="archive-index-months">
                  <li v-for="mg in yg.months" :key="mg.month">
                    <a
                      :href="'#month-' + mg.month"
                      class="archive-month-pill"
                      :aria-label="'跳至 ' + monthName(mg.month)"
                    >
                      {{ mg.monthNumber }} 月
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </nav>

          <div class="archive-years">
            <section
              v-for="yg in yearGroups"
              :key="yg.year"
              class="archive-year"
              :aria-labelledby="'year-' + yg.year"
            >
              <h2 :id="'year-' + yg.year" class="archive-year-heading">
                {{ yg.year }} 年
              </h2>

              <section
                v-for="mg in yg.months"
                :key="mg.month"
                :id="'month-' + mg.month"
                class="archive-month-group"
                :aria-labelledby="'heading-month-' + mg.month"
              >
                <div class="archive-month-col">
                  <h3
                    :id="'heading-month-' + mg.month"
                    class="archive-month-title"
                  >
                    {{ mg.monthNumber }} 月
                  </h3>
                  <RouterLink class="archive-month-sub" :to="'/months/' + mg.month + '/'">閱讀本月手記</RouterLink>
                </div>

                <ul class="archive-shows-col">
                  <li
                    v-for="show in mg.shows"
                    :key="show.id"
                    class="archive-show-item"
                  >
                    <RouterLink :to="show.path" class="archive-show-card">
                      <div class="archive-show-header">
                        <h4 class="archive-show-headline">
                          {{ show.headline || show.title }}
                        </h4>
                        <ArrowUpRight
                          class="archive-show-arrow"
                          :size="17"
                          aria-hidden="true"
                        />
                      </div>

                      <p v-if="show.subtitle" class="archive-show-summary">
                        {{ show.subtitle }}
                      </p>

                      <div class="journal-meta">
                        <span v-if="show.date" class="journal-meta-item">
                          <CalendarDays :size="14" aria-hidden="true" />
                          <span>
                            直播
                            <time :datetime="show.date">{{
                              formatDate(show.date)
                            }}</time>
                          </span>
                        </span>
                        <span
                          v-if="show.duration !== null && show.duration !== undefined"
                          class="journal-meta-item"
                        >
                          <Clock3 :size="14" aria-hidden="true" />
                          <span>{{ duration(show.duration) }}</span>
                        </span>
                      </div>
                    </RouterLink>
                  </li>
                </ul>
              </section>
            </section>
          </div>
        </template>

        <div v-else class="journal-empty">
          <p>目前尚未收錄任何月份的星象直播紀錄。</p>
          <RouterLink to="/signs/" class="journal-empty-link">
            查看十二星座索引
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>
