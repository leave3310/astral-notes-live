<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { CalendarDays, Clock3, Play } from 'lucide-vue-next'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useHead } from '@unhead/vue'
import rawCatalog from '@/generated/catalog.json'
import { ZODIAC } from '@/shared/constants/zodiac'
import type { CatalogItem, EpisodeEdition } from '@/shared/types/content'
import PageHero from '@/shared/ui/PageHero.vue'
import SectionHeading from '@/shared/ui/SectionHeading.vue'
import ZodiacGrid from '@/shared/ui/ZodiacGrid.vue'
import { canonicalShowPath } from '@/shared/utils/canonical'
import { duration, formatDate, monthName, monthPath } from '@/shared/utils/format'

const props = defineProps<{
  show: CatalogItem
  edition: EpisodeEdition
}>()

const catalog = rawCatalog as CatalogItem[]
const route = useRoute()
const router = useRouter()
const latestPath = monthPath(props.show.month)
const recentShows = catalog.slice(0, 4)
const previousAnchors = new Set([
  'player', 'outlook', 'calendar', 'sign-index', 'quick', 'chapters', 'source', 'my-notes',
  ...ZODIAC.map(sign => sign.slug),
])

function openPreviousLink() {
  if (route.path !== '/') return
  const id = route.hash.slice(1)
  if (previousAnchors.has(id) || /^(chapter|video)-\d+$/.test(id) || 't' in route.query) {
    router.replace({ path: latestPath, hash: route.hash, query: route.query })
  }
}

onMounted(openPreviousLink)
watch(() => route.fullPath, openPreviousLink)

useHead({
  title: '星象手記｜唐綺陽月運直播整理',
  meta: [{ name: 'description', content: '閱讀唐綺陽最新一期月運直播筆記，查閱本月關鍵日期、十二星座重點與歷月紀錄。' }],
})
</script>

<template>
  <PageHero
    variant="image"
    kicker="最新一期"
    :kicker-detail="monthName(show.month)"
    :title-lines="show.headline.split('｜')"
    :lead="show.subtitle"
  >
    <div class="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[0.82rem] text-[#e8e3dc] font-sans sm:mt-5 sm:text-[0.92rem]">
      <span class="inline-flex items-center gap-2">
        <CalendarDays :size="16" class="text-[#e0c395]" :stroke-width="1.5" aria-hidden="true" />
        <span>直播 <time :datetime="show.date">{{ formatDate(show.date) }}</time></span>
      </span>
      <span
        v-if="show.duration !== null"
        class="inline-flex items-center gap-2 border-l border-[#8d8577] border-solid pl-3 sm:pl-5"
      >
        <Clock3 :size="16" class="text-[#e0c395]" :stroke-width="1.5" aria-hidden="true" />
        <span>{{ duration(show.duration) }}</span>
      </span>
    </div>

    <div class="mt-5 flex flex-wrap items-center gap-3">
      <RouterLink :to="latestPath" class="btn-hero-primary no-underline">閱讀本月手記</RouterLink>
      <RouterLink :to="{ path: latestPath, hash: '#player' }" class="btn-hero-secondary no-underline">
        <Play :size="15" aria-hidden="true" />
        <span>回看直播</span>
      </RouterLink>
    </div>
  </PageHero>

  <div class="shell pt-[clamp(1.4rem,4vw,3.25rem)]">
    <div class="grid grid-cols-1 gap-[clamp(1.75rem,5vw,4.5rem)] md:grid-cols-[0.95fr_1.05fr]">
      <section aria-labelledby="home-calendar-title">
        <SectionHeading id="home-calendar-title" title="本月關鍵日">
          <template #action>
            <RouterLink :to="{ path: latestPath, hash: '#calendar' }" class="text-link">完整時間軸</RouterLink>
          </template>
        </SectionHeading>
        <ul class="m-0 list-none border-t border-line border-solid p-0">
          <li
            v-for="event in edition.calendar.slice(0, 6)"
            :key="event.date + event.title"
            class="grid grid-cols-[6.5em_minmax(0,1fr)] items-baseline gap-2 border-b border-line border-solid px-0.5 py-2.5 sm:grid-cols-[minmax(5.3rem,0.45fr)_1fr]"
          >
            <span class="text-[0.87rem] text-gold-text font-semibold leading-[1.5] font-sans tabular-nums">
              {{ event.date }}
            </span>
            <strong class="text-[0.99rem] text-ink font-semibold leading-[1.5]">{{ event.title }}</strong>
          </li>
        </ul>
      </section>

      <section aria-labelledby="home-signs-title">
        <SectionHeading id="home-signs-title" title="選你的星座">
          <template #action>
            <RouterLink to="/signs/" class="text-link">星座歷月</RouterLink>
          </template>
        </SectionHeading>
        <ZodiacGrid variant="home" aria-label="十二星座歷月索引" />
      </section>
    </div>

    <section class="mt-[clamp(1.75rem,4vw,3.5rem)]" aria-labelledby="home-archive-title">
      <SectionHeading id="home-archive-title" title="月份典藏">
        <template #action>
          <RouterLink to="/archive/" class="text-link">全部月份</RouterLink>
        </template>
      </SectionHeading>
      <ul class="m-0 list-none border-t border-line border-solid p-0">
        <li v-for="item in recentShows" :key="item.id">
          <RouterLink
            :to="canonicalShowPath(item)"
            class="group grid grid-cols-[1fr_auto] items-baseline gap-x-2.5 gap-y-1.5 border-b border-line border-solid px-0.5 py-3 text-ink no-underline md:grid-cols-[minmax(7.75rem,0.25fr)_1fr_auto] md:gap-x-6"
          >
            <time :datetime="item.month" class="text-[0.87rem] text-gold-text font-semibold leading-[1.5] font-sans tabular-nums">
              {{ monthName(item.month) }}
            </time>
            <strong class="col-span-2 row-start-2 font-semibold leading-[1.5] underline-offset-[0.2em] md:col-span-1 md:row-start-auto group-hover:text-gold-text group-hover:underline">
              {{ item.headline.replaceAll('｜', '\u3000') }}
            </strong>
            <span class="text-[0.85rem] text-ink-subtle leading-[1.45] font-sans">
              直播 {{ formatDate(item.date) }}
            </span>
          </RouterLink>
        </li>
      </ul>
    </section>
  </div>
</template>
