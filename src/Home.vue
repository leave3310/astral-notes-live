<script setup>
import { onMounted, watch } from 'vue'
import { CalendarDays, Clock3, Play } from 'lucide-vue-next'
import { useRoute, useRouter } from 'vue-router'
import { useHead } from '@unhead/vue'
import catalog from './generated/catalog.json'
import { duration, monthName, monthPath } from './format.js'
import { zodiac } from './zodiac.js'

const props = defineProps({
  show: { type: Object, required: true },
  edition: { type: Object, required: true },
})

const route = useRoute()
const router = useRouter()
const latestPath = monthPath(props.show.month)
const recentShows = catalog.slice(0, 4)
const previousAnchors = new Set([
  'player', 'outlook', 'calendar', 'sign-index', 'quick', 'chapters', 'source', 'my-notes',
  ...zodiac.map(sign => sign.slug),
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
  <header class="issue-hero home-hero">
    <div class="shell">
      <p class="issue-month">最新一期 <span aria-hidden="true">／</span> {{ monthName(show.month) }}</p>
      <h1><span v-for="line in show.headline.split('｜')" :key="line">{{ line }}</span></h1>
      <p class="issue-lead">{{ show.subtitle }}</p>
      <div class="issue-meta flex flex-wrap items-center">
        <span><CalendarDays aria-hidden="true" />直播 <time :datetime="show.date">{{ show.date.replaceAll('-', '.') }}</time></span>
        <span v-if="show.duration !== null"><Clock3 aria-hidden="true" />{{ duration(show.duration) }}</span>
      </div>
      <div class="home-actions flex flex-wrap items-center gap-3">
        <RouterLink :to="latestPath" class="home-primary">閱讀本月手記</RouterLink>
        <RouterLink :to="{ path: latestPath, hash: '#player' }" class="home-secondary"><Play :size="15" aria-hidden="true" />回看直播</RouterLink>
      </div>
    </div>
  </header>

  <div class="shell home-body">
    <div class="home-panels grid">
      <section aria-labelledby="home-calendar-title">
        <div class="home-section-head spread">
          <h2 id="home-calendar-title">本月關鍵日</h2>
          <RouterLink :to="{ path: latestPath, hash: '#calendar' }" class="home-text-link">完整時間軸</RouterLink>
        </div>
        <ul class="home-calendar">
          <li v-for="event in edition.calendar.slice(0, 6)" :key="event.date + event.title">
            <span>{{ event.date }}</span>
            <strong>{{ event.title }}</strong>
          </li>
        </ul>
      </section>

      <section aria-labelledby="home-signs-title">
        <div class="home-section-head spread">
          <h2 id="home-signs-title">選你的星座</h2>
          <RouterLink to="/signs/" class="home-text-link">星座歷月</RouterLink>
        </div>
        <nav class="home-zodiac grid" aria-label="十二星座歷月索引">
          <RouterLink v-for="sign in zodiac" :key="sign.slug" :to="'/signs/' + sign.slug + '/'">
            <span class="home-glyph" aria-hidden="true">{{ sign.glyph + '\uFE0E' }}</span>{{ sign.name }}
          </RouterLink>
        </nav>
      </section>
    </div>

    <section class="home-archive" aria-labelledby="home-archive-title">
      <div class="home-section-head spread">
        <h2 id="home-archive-title">月份典藏</h2>
        <RouterLink to="/archive/" class="home-text-link">全部月份</RouterLink>
      </div>
      <ul>
        <li v-for="item in recentShows" :key="item.id">
          <RouterLink :to="item.path" class="home-issue-row grid">
            <time :datetime="item.month">{{ monthName(item.month) }}</time>
            <strong>{{ item.headline.replaceAll('｜', '　') }}</strong>
            <span class="home-archive-date">直播 {{ item.date.replaceAll('-', '.') }}</span>
          </RouterLink>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.home-actions { margin-top: 1.25rem; font: 650 .94rem/1.4 var(--ui); }
.home-primary, .home-secondary { display: inline-flex; gap: .5rem; align-items: center; min-height: 44px; border: 1px solid #dcc197; border-radius: 3px; padding: .6rem .95rem; }
.home-primary { background: #e9d3ab; color: #26212a; }
.home-primary:hover { background: #f4e3c5; }
.home-secondary { color: #faf7f0; background: #161a30a3; border-color: #887655; }
.home-secondary:hover { color: #ffe2af; border-color: #dcc197; }
.home-body { padding-top: clamp(1.4rem, 4vw, 3.25rem); }
.home-panels { grid-template-columns: .95fr 1.05fr; gap: clamp(1.75rem, 5vw, 4.5rem); }
.home-section-head { align-items: center; gap: .75rem; margin-bottom: .9rem; }
.home-section-head h2 { font: 700 clamp(1.38rem, 2.45vw, 1.95rem)/1.3 var(--serif); border-inline-start: 3px solid var(--gold); padding-inline-start: .65rem; }
.home-text-link { min-height: 44px; display: inline-flex; align-items: center; color: #71572d; text-decoration: underline; text-underline-offset: .25em; white-space: nowrap; font: 620 .86rem/1.4 var(--ui); }
.home-text-link:hover { color: #3e2b10; }
.home-calendar, .home-archive ul { list-style: none; padding: 0; border-top: 1px solid var(--line); }
.home-calendar li { display: grid; grid-template-columns: minmax(5.3rem, .45fr) 1fr; gap: .55rem; align-items: baseline; padding: .58rem .15rem; border-bottom: 1px solid var(--line); }
.home-calendar li span, .home-issue-row time { color: #71572d; font: 620 .87rem/1.5 var(--ui); font-variant-numeric: tabular-nums; }
.home-calendar strong { font-size: .99rem; line-height: 1.5; font-weight: 650; }
.home-zodiac { grid-template-columns: repeat(4, minmax(0, 1fr)); border-top: 1px solid var(--line); border-inline-start: 1px solid var(--line); }
.home-zodiac a { display: grid; justify-items: center; align-content: center; min-height: 75px; padding: .45rem .1rem; border-bottom: 1px solid var(--line); border-inline-end: 1px solid var(--line); background: #fffaf2; font-size: .98rem; font-weight: 650; }
.home-zodiac a:hover { background: #f0e5cf; }
.home-glyph { font: 1.35rem/1.15 Georgia, "Apple Symbols", "Segoe UI Symbol", serif; color: #795d2e; margin-bottom: .15rem; }
.home-archive { margin-top: clamp(1.75rem, 4vw, 3.5rem); }
.home-issue-row { grid-template-columns: minmax(7.75rem, .25fr) 1fr auto; align-items: baseline; gap: .55rem 1.5rem; padding: .8rem .15rem; border-bottom: 1px solid var(--line); }
.home-issue-row:hover strong { color: #765a2c; text-decoration: underline; text-underline-offset: .2em; }
.home-issue-row strong { line-height: 1.5; }
.home-archive-date { font: .85rem/1.45 var(--ui); color: var(--muted); }
@media (max-width: 760px) {
  .home-panels { grid-template-columns: minmax(0, 1fr); }
  .home-calendar li { grid-template-columns: 6.5em minmax(0, 1fr); }
  .home-issue-row { grid-template-columns: 1fr auto; gap: .35rem .6rem; }
  .home-issue-row strong { grid-column: 1 / -1; grid-row: 2; }
}
</style>
