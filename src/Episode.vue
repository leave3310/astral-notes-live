<script setup>
import { computed, nextTick, onMounted, onUnmounted, provide, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useHead } from '@unhead/vue'
import { BookOpen, ChevronDown, ExternalLink } from 'lucide-vue-next'
import EpisodeHero from './components/EpisodeHero.vue'
import LivePlayer from './components/LivePlayer.vue'
import TimeLink from './components/TimeLink.vue'
import ZodiacNotebook from './components/ZodiacNotebook.vue'
import { clock, duration, watchUrl } from './format.js'
import { zodiac } from './zodiac.js'
import './episode.css'

const props = defineProps({
  show: { type: Object, required: true },
  edition: { type: Object, required: true },
})

useHead(() => ({ title: props.show.headline + '｜星象手記', meta: [{ name: 'description', content: props.show.subtitle }] }))

const player = ref(null)
const notebook = ref(null)

provide('episodePlayback', (start, label) => player.value?.seek(start, label))

const NAV_LINKS = [
  { href: '#player', label: '直播回看' },
  { href: '#outlook', label: '整體星象' },
  { href: '#calendar', label: '關鍵日期' },
  { href: '#sign-index', label: '找我的星座' },
  { href: '#quick', label: '全星座速查' },
  { href: '#chapters', label: '直播章節' },
]

const FONT_STORAGE_KEY = 'astral:episode-font-size'
const FONT_OPTIONS = [
  { id: 'sm', short: '小', label: '小' },
  { id: 'md', short: '標準', label: '標準' },
  { id: 'lg', short: '大', label: '大' },
]

const fontSize = ref('md')

function setFontSize(id) {
  if (!FONT_OPTIONS.some(opt => opt.id === id)) return
  fontSize.value = id
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(FONT_STORAGE_KEY, id)
    } catch {
      // 忽略無痕模式或儲存權限受限的情況
    }
  }
}

const zodiacBySlug = Object.fromEntries(zodiac.map(item => [item.slug, item]))

const outlook = computed(() => props.edition?.outlook ?? [])
const calendar = computed(() => props.edition?.calendar ?? [])
const signs = computed(() => props.edition?.signs ?? [])
const chapters = computed(() => props.edition?.chapters ?? [])

const quickSigns = computed(() =>
  signs.value.map((sign) => {
    const meta = zodiacBySlug[sign.slug] ?? {}
    return {
      slug: sign.slug,
      name: sign.name || meta.name || sign.slug,
      glyph: meta.glyph ? meta.glyph + '\uFE0E' : '',
      headline: sign.headline || '',
      start: sign.start ?? 0,
      opportunities: sign.opportunity ?? [],
      cautions: sign.caution ?? [],
    }
  }),
)

const formattedDate = computed(() => (props.show?.date ? props.show.date.replaceAll('-', '.') : ''))
const formattedDuration = computed(() => (props.show?.duration != null ? duration(props.show.duration) : ''))
const sourceUrl = computed(() => (props.show?.id ? watchUrl(props.show.id, 0) : ''))

async function openNotesExport() {
  await nextTick()
  notebook.value?.openExport?.()
}

function handleHash(hash) {
  if (hash === '#my-notes') {
    openNotesExport()
  }
}

function onHashChange() {
  if (typeof window !== 'undefined') {
    handleHash(window.location.hash)
  }
}

const route = useRoute()
watch(() => route.hash, handleHash)
function playDeepLink(value) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return
  const start = Number(value)
  if (!Number.isSafeInteger(start) || (props.show.duration !== null && start > props.show.duration)) return
  const chapter = props.edition.chapters.findLast(item => item.start <= start)
  player.value?.seek(start, chapter?.title || props.show.title)
}
watch(() => route.query.t, playDeepLink, { flush: 'post' })

onMounted(() => {
  try {
    const saved = window.localStorage.getItem(FONT_STORAGE_KEY)
    if (FONT_OPTIONS.some(opt => opt.id === saved)) {
      fontSize.value = saved
    } else {
      const earlier = window.localStorage.getItem('astral:font')
      if (earlier !== null && /^[0-4]$/.test(earlier)) fontSize.value = ['sm', 'md', 'md', 'lg', 'lg'][Number(earlier)]
    }
  } catch {
    // 忽略無痕模式或儲存權限受限的情況
  }
  handleHash(window.location.hash)
  playDeepLink(route.query.t)
  window.addEventListener('hashchange', onHashChange)
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('hashchange', onHashChange)
  }
})
</script>

<template>
  <article class="episode-page" :data-font-size="fontSize">
    <EpisodeHero :show="show" />

    <nav class="issue-nav" aria-label="月刊導覽">
      <div class="shell issue-nav-inner">
        <a
          v-for="item in NAV_LINKS"
          :key="item.href"
          :href="item.href"
          class="issue-nav-link"
        >
          {{ item.label }}
        </a>
        <button
          type="button"
          class="issue-nav-action"
          @click="openNotesExport"
        >
          <BookOpen :size="15" aria-hidden="true" />
          <span>匯出我的筆記</span>
        </button>
      </div>
    </nav>

    <div class="shell ep-main">
      <section id="player" class="ep-section" aria-labelledby="heading-player">
        <div class="ep-section-head spread flex items-end justify-between">
          <div class="ep-title-group">
            <h2 id="heading-player" class="ep-heading">直播回看</h2>
            <p v-if="show.title" class="ep-stream-title">{{ show.title }}</p>
          </div>
          <div class="ep-font-control row-center" role="group" aria-label="內文字級調整">
            <span class="ep-font-label">字級</span>
            <div class="ep-font-group">
              <button
                v-for="opt in FONT_OPTIONS"
                :key="opt.id"
                type="button"
                class="ep-font-btn"
                :aria-pressed="fontSize === opt.id"
                :aria-label="'內文字級設為' + opt.label"
                @click="setFontSize(opt.id)"
              >
                {{ opt.short }}
              </button>
            </div>
          </div>
        </div>
        <LivePlayer ref="player" :show="show" :chapters="chapters" />
      </section>

      <section v-if="outlook.length" id="outlook" class="ep-section" aria-labelledby="heading-outlook">
        <div class="ep-section-head">
          <h2 id="heading-outlook" class="ep-heading">整體星象</h2>
        </div>
        <div class="outlook-list">
          <details
            v-for="(item, index) in outlook"
            :key="item.start + '-' + index"
            class="outlook-item"
            :open="index === 0"
          >
            <summary class="outlook-summary">
              <span class="outlook-summary-title">{{ item.title }}</span>
              <span class="outlook-summary-meta">
                <span>{{ clock(item.start) }}</span>
                <ChevronDown :size="16" class="outlook-chevron" aria-hidden="true" />
              </span>
            </summary>
            <div class="outlook-body">
              <p>{{ item.body }}</p>
              <TimeLink :show="show" :start="item.start" :label="item.title">回看這段</TimeLink>
            </div>
          </details>
        </div>
      </section>

      <section v-if="calendar.length" id="calendar" class="ep-section" aria-labelledby="heading-calendar">
        <div class="ep-section-head">
          <h2 id="heading-calendar" class="ep-heading">關鍵日期</h2>
        </div>
        <ol class="timeline">
          <li
            v-for="(item, index) in calendar"
            :key="item.date + '-' + index"
            class="timeline-item"
          >
            <div class="timeline-date">{{ item.date }}</div>
            <div class="timeline-content">
              <div class="timeline-head">
                <h3 class="timeline-title">{{ item.title }}</h3>
                <TimeLink :show="show" :start="item.start" :label="item.title">來源片段</TimeLink>
              </div>
              <p class="timeline-body">{{ item.body }}</p>
            </div>
          </li>
        </ol>
      </section>

      <section id="sign-index" class="ep-section" aria-labelledby="heading-sign-index">
        <div class="ep-section-head">
          <h2 id="heading-sign-index" class="ep-heading">十二星座筆記</h2>
        </div>
        <div id="my-notes">
          <ZodiacNotebook ref="notebook" :show="show" :signs="signs" />
        </div>
      </section>

      <section v-if="quickSigns.length" id="quick" class="ep-section" aria-labelledby="heading-quick">
        <div class="ep-section-head">
          <h2 id="heading-quick" class="ep-heading">全星座速查</h2>
        </div>
        <table class="quick-table">
          <caption class="ep-sr-only">十二星座本月重點、把握與留意及段落起點一覽</caption>
          <thead>
            <tr>
              <th scope="col">星座</th>
              <th scope="col">本月關鍵</th>
              <th scope="col">把握與留意</th>
              <th scope="col">段落起點</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in quickSigns" :key="row.slug">
              <td class="quick-sign-cell">
                <a :href="'#' + row.slug" class="quick-sign-link">
                  <span v-if="row.glyph" class="quick-glyph" aria-hidden="true">{{ row.glyph }}</span>
                  <span>{{ row.name }}</span>
                </a>
              </td>
              <td class="quick-headline">{{ row.headline }}</td>
              <td class="quick-highlights">
                <div
                  v-for="(opp, i) in row.opportunities"
                  :key="'opp-' + i"
                  class="quick-point"
                >
                  <span class="quick-tag is-opportunity">把握</span>
                  <span>{{ opp.title }}</span>
                </div>
                <div
                  v-for="(cau, i) in row.cautions"
                  :key="'cau-' + i"
                  class="quick-point"
                >
                  <span class="quick-tag is-caution">留意</span>
                  <span>{{ cau.title }}</span>
                </div>
              </td>
              <td>
                <span class="quick-mobile-label" aria-hidden="true">起點</span>
                <TimeLink :show="show" :start="row.start" :label="row.name + '段落'" />
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <section v-if="chapters.length" id="chapters" class="ep-section" aria-labelledby="heading-chapters">
        <div class="ep-section-head">
          <h2 id="heading-chapters" class="ep-heading">直播章節</h2>
        </div>
        <ol class="chapters-list">
          <li
            v-for="chapter in chapters"
            :key="chapter.start + '-' + chapter.title"
            :id="'video-' + chapter.start"
            class="chapter-item"
          >
            <span class="chapter-title">{{ chapter.title }}</span>
            <TimeLink :show="show" :start="chapter.start" :label="chapter.title" />
          </li>
        </ol>
      </section>

      <section id="source" class="ep-section" aria-labelledby="heading-source">
        <div class="ep-section-head">
          <h2 id="heading-source" class="ep-heading">原片來源</h2>
        </div>
        <dl class="source-list">
          <div v-if="show.title" class="source-row">
            <dt>原片標題</dt>
            <dd>{{ show.title }}</dd>
          </div>
          <div v-if="show.channel" class="source-row">
            <dt>頻道</dt>
            <dd>{{ show.channel }}</dd>
          </div>
          <div v-if="formattedDate" class="source-row">
            <dt>直播日期</dt>
            <dd><time :datetime="show.date">{{ formattedDate }}</time></dd>
          </div>
          <div v-if="formattedDuration" class="source-row">
            <dt>片長</dt>
            <dd>{{ formattedDuration }}</dd>
          </div>
          <div v-if="sourceUrl" class="source-row">
            <dt>原片連結</dt>
            <dd>
              <a
                :href="sourceUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="source-link"
              >
                <span>前往 YouTube 觀看完整原片</span>
                <ExternalLink :size="14" aria-hidden="true" />
              </a>
            </dd>
          </div>
        </dl>
      </section>
    </div>
  </article>
</template>
