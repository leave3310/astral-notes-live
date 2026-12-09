<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useHead } from '@unhead/vue'
import { ArrowUpRight, CalendarDays, Clock3 } from 'lucide-vue-next'
import rawCatalog from '@/generated/catalog.json'
import type { CatalogItem } from '@/shared/types/content'
import PageHero from '@/shared/ui/PageHero.vue'
import { canonicalShowPath } from '@/shared/utils/canonical'
import { duration, formatDate, monthName } from '@/shared/utils/format'

interface MonthGroup {
  month: string
  year: string
  monthNumber: number
  shows: CatalogItem[]
}

interface YearGroup {
  year: string
  months: MonthGroup[]
}

const catalog = rawCatalog as CatalogItem[]

useHead({
  title: '月份典藏｜星象手記',
  meta: [
    {
      name: 'description',
      content: '依獨立運勢月份與直播日期彙整各場星象解析摘要、日期與片長，前往各場完整節目與星座卡。',
    },
  ],
})

const yearGroups = computed<YearGroup[]>(() => {
  const byMonth = new Map<string, MonthGroup>()

  for (const show of catalog) {
    if (!show?.month || !show.path) continue
    let group = byMonth.get(show.month)
    if (!group) {
      const [year, num] = show.month.split('-')
      group = { month: show.month, year, monthNumber: Number(num), shows: [] }
      byMonth.set(show.month, group)
    }
    group.shows.push(show)
  }

  const monthsSorted = Array.from(byMonth.values()).sort((a, b) => b.month.localeCompare(a.month))
  for (const group of monthsSorted) {
    group.shows.sort((a, b) => (b.date || '').localeCompare(a.date || ''))
  }

  const byYear = new Map<string, YearGroup>()
  for (const group of monthsSorted) {
    let yearGroup = byYear.get(group.year)
    if (!yearGroup) {
      yearGroup = { year: group.year, months: [] }
      byYear.set(group.year, yearGroup)
    }
    yearGroup.months.push(group)
  }

  return Array.from(byYear.values()).sort((a, b) => b.year.localeCompare(a.year))
})
</script>

<template>
  <div class="min-h-full bg-paper text-ink font-sans">
    <PageHero
      kicker="月運目錄"
      kicker-detail="依運勢月份彙整"
      title="月份典藏"
      lead="依各場直播所屬運勢月份分年收錄。點選任一場次，即可開啟當期月運摘要、時間軸與完整星座解析。"
    >
      <template #topRight>
        <RouterLink
          to="/signs/"
          class="inline-flex items-center gap-1 border-b border-gold-light/45 border-solid pb-0.5 text-[0.875rem] text-[#e9dec8] no-underline transition-colors hover:border-gold-light hover:text-white"
        >
          <span>依十二星座查閱歷月</span>
          <ArrowUpRight :size="15" aria-hidden="true" />
        </RouterLink>
      </template>
    </PageHero>

    <div class="py-7 pb-14 sm:py-9 sm:pb-18">
      <div class="shell">
        <template v-if="yearGroups.length > 0">
          <nav class="mb-9 border-b border-line border-solid pb-5" aria-label="月份快速索引">
            <h2 class="section-label">月份索引</h2>
            <div class="mt-3.5 flex flex-col gap-2.5">
              <div
                v-for="yg in yearGroups"
                :key="yg.year"
                class="grid grid-cols-1 items-baseline gap-x-4 gap-y-1.5 sm:grid-cols-[5.5rem_minmax(0,1fr)]"
              >
                <span class="text-[0.95rem] text-ink font-semibold font-serif tabular-nums">
                  {{ yg.year }} 年
                </span>
                <ul class="m-0 flex flex-wrap list-none gap-1.5 p-0">
                  <li v-for="mg in yg.months" :key="mg.month">
                    <a
                      :href="'#month-' + mg.month"
                      class="pill-link no-underline"
                      :aria-label="'跳至 ' + monthName(mg.month)"
                    >
                      {{ mg.monthNumber }} 月
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </nav>

          <div class="flex flex-col gap-11">
            <section
              v-for="yg in yearGroups"
              :key="yg.year"
              :aria-labelledby="'year-' + yg.year"
            >
              <h2
                :id="'year-' + yg.year"
                class="m-0 mb-1 border-b border-ink border-solid pb-2.5 text-[1.3rem] text-navy font-semibold tracking-[0.04em] font-serif tabular-nums"
              >
                {{ yg.year }} 年
              </h2>

              <section
                v-for="mg in yg.months"
                :id="'month-' + mg.month"
                :key="mg.month"
                class="grid grid-cols-1 scroll-mt-20 gap-x-8 gap-y-3 border-b border-line border-solid py-5 sm:grid-cols-[10.5rem_minmax(0,1fr)] sm:py-6"
                :aria-labelledby="'heading-month-' + mg.month"
              >
                <div class="pt-0.5">
                  <h3
                    :id="'heading-month-' + mg.month"
                    class="m-0 text-[1.2rem] text-ink font-semibold font-serif tabular-nums"
                  >
                    {{ mg.monthNumber }} 月
                  </h3>
                  <RouterLink
                    :to="'/months/' + mg.month + '/'"
                    class="mt-1 inline-block text-[0.8rem] text-ink-muted no-underline hover:text-gold-text hover:underline"
                  >
                    閱讀本月手記
                  </RouterLink>
                </div>

                <ul class="m-0 flex flex-col list-none p-0">
                  <li
                    v-for="(show, idx) in mg.shows"
                    :key="show.id"
                    :class="idx > 0 ? 'mt-5 border-t border-solid border-line-soft pt-5' : ''"
                  >
                    <RouterLink
                      :to="canonicalShowPath(show)"
                      class="group block rounded-[3px] px-3.5 py-3 text-inherit no-underline transition-colors -mx-3.5 -my-3 hover:bg-paper-soft"
                    >
                      <div class="flex items-start justify-between gap-3">
                        <h4 class="m-0 text-[1.15rem] text-navy font-semibold leading-[1.48] font-serif transition-colors group-hover:text-gold-text">
                          {{ show.headline || show.title }}
                        </h4>
                        <ArrowUpRight
                          class="mt-1 shrink-0 text-gold opacity-75 transition-all group-hover:translate-x-0.5 group-hover:opacity-100 group-hover:-translate-y-0.5"
                          :size="17"
                          aria-hidden="true"
                        />
                      </div>

                      <p v-if="show.subtitle" class="m-0 my-2.5 text-[0.94rem] text-ink-body leading-[1.75]">
                        {{ show.subtitle }}
                      </p>

                      <div class="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[0.84rem] text-ink-muted tabular-nums">
                        <span v-if="show.date" class="inline-flex items-center gap-1.5">
                          <CalendarDays :size="14" class="shrink-0 text-gold" aria-hidden="true" />
                          <span>直播 <time :datetime="show.date">{{ formatDate(show.date) }}</time></span>
                        </span>
                        <span v-if="show.duration !== null" class="inline-flex items-center gap-1.5">
                          <Clock3 :size="14" class="shrink-0 text-gold" aria-hidden="true" />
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

        <div v-else class="mt-6 border border-line border-solid bg-paper-tint px-6 py-10 text-center text-ink-muted">
          <p class="m-0 text-[1.05rem] leading-[1.7] font-serif">目前尚未收錄任何月份的星象直播紀錄。</p>
          <RouterLink to="/signs/" class="mt-4 btn-outline no-underline">查看十二星座索引</RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>
