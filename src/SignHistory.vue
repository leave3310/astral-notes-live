<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useHead } from '@unhead/vue'
import { ArrowUpRight, CalendarDays, Clock3, Play } from 'lucide-vue-next'
import catalog from './generated/catalog.json'
import { zodiac } from './zodiac.js'
import { clock, duration, monthName } from './format.js'
import './archives.css'

const props = defineProps({
  sign: { type: Object, default: null },
  items: { type: Array, default: () => [] },
})

const zodiacBySlug = new Map(zodiac.map((z) => [z.slug, z]))
const catalogById = new Map(catalog.map((show) => [show.id, show]))

const activeSign = computed(() => {
  if (!props.sign) return null
  const base = zodiacBySlug.get(props.sign.slug)
  return base ? { ...base, ...props.sign } : props.sign
})

const entries = computed(() => {
  if (!activeSign.value || !Array.isArray(props.items)) return []

  const joined = []
  for (const item of props.items) {
    if (!item || !item.id || !item.sign) continue
    const show = catalogById.get(item.id)
    if (!show || !show.path) continue
    joined.push({ show, entry: item.sign })
  }

  joined.sort((a, b) => {
    const monthDiff = (b.show.month || '').localeCompare(a.show.month || '')
    if (monthDiff !== 0) return monthDiff
    return (b.show.date || '').localeCompare(a.show.date || '')
  })

  return joined
})

useHead({
  title: computed(() =>
    activeSign.value
      ? `${activeSign.value.name} 歷月運勢索引｜星象手記`
      : '十二星座歷月索引｜星象手記'
  ),
  meta: [
    {
      name: 'description',
      content: computed(() =>
        activeSign.value
          ? `彙整${activeSign.value.name}於各月星象直播中的重點提醒、實例與時間戳，快速回到對應月份播放器與完整星座卡。`
          : '依十二星座與四象元素索引歷月星象直播，快速查閱各星座在不同月份的把握與留意重點。'
      ),
    },
  ],
})

function glyphText(glyph) {
  return glyph ? glyph + '\uFE0E' : ''
}

function formatDate(date) {
  return date ? date.replaceAll('-', '.') : ''
}

function playerRoute(path, start) {
  return { path, query: { t: start }, hash: '#player' }
}

function hasHighlights(entry) {
  return Boolean(entry.opportunity?.length || entry.caution?.length)
}

function hasSingleHighlight(entry) {
  return Boolean(entry.opportunity?.length) !== Boolean(entry.caution?.length)
}
</script>

<template>
  <div class="journal-page">
    <!-- 狀態一：/signs/ 十二星座總覽 -->
    <template v-if="!activeSign">
      <header class="journal-hero">
        <div class="shell">
          <div class="journal-hero-top">
            <p class="journal-kicker">
              十二星座 <span class="journal-kicker-sep" aria-hidden="true">／</span> 歷月索引
            </p>
          </div>
          <h1 class="journal-title">依星座查閱歷月運勢</h1>
          <p class="journal-lead">
            選一個星座，回顧不同月份老師提到的機會與提醒。
          </p>
        </div>
      </header>

      <div class="journal-main">
        <div class="shell">
          <div class="sign-index-header">
            <h2 class="journal-section-label">全部十二星座</h2>
          </div>

          <nav aria-label="十二星座索引">
            <div class="sign-grid">
              <RouterLink
                v-for="z in zodiac"
                :key="z.slug"
                :to="'/signs/' + z.slug + '/'"
                class="sign-tile"
              >
                <span class="sign-tile-glyph" aria-hidden="true">{{
                  glyphText(z.glyph)
                }}</span>
                <span class="sign-tile-meta">
                  <span class="sign-tile-name">{{ z.name }}</span>
                  <span class="sign-tile-element">{{ z.element }}象</span>
                </span>
              </RouterLink>
            </div>
          </nav>
        </div>
      </div>
    </template>

    <!-- 狀態二：/signs/:slug 單一星座歷月頁面 -->
    <template v-else>
      <header class="journal-hero">
        <div class="shell">
          <div class="journal-hero-top">
            <p class="journal-kicker">
              {{ activeSign.element }}象星座
              <span class="journal-kicker-sep" aria-hidden="true">／</span>
              歷月彙整
            </p>
            <RouterLink to="/signs/" class="journal-hero-link">
              <span>返回十二星座總覽</span>
              <ArrowUpRight :size="15" aria-hidden="true" />
            </RouterLink>
          </div>
          <h1 class="journal-title">
            <span
              v-if="activeSign.glyph"
              class="journal-title-glyph"
              aria-hidden="true"
              >{{ glyphText(activeSign.glyph) }}</span
            >
            <span>{{ activeSign.name }}</span>
          </h1>
          <p class="journal-lead">
            從最新一期往回讀，追蹤{{ activeSign.name }}每個月的轉折。
          </p>
        </div>
      </header>

      <div class="journal-main">
        <div class="shell">
          <nav class="sign-switcher" aria-label="快速切換十二星座">
            <h2 class="journal-section-label">快速切換星座</h2>
            <div class="sign-switcher-grid">
              <RouterLink
                v-for="z in zodiac"
                :key="z.slug"
                :to="'/signs/' + z.slug + '/'"
                class="sign-switch-link"
                :class="{ 'is-active': z.slug === activeSign.slug }"
                :aria-current="z.slug === activeSign.slug ? 'page' : undefined"
              >
                <span class="sign-switch-glyph" aria-hidden="true">{{
                  glyphText(z.glyph)
                }}</span>
                <span class="sign-switch-name">{{ z.name }}</span>
              </RouterLink>
            </div>
          </nav>

          <div v-if="entries.length > 0" class="sign-history-list">
            <article
              v-for="{ show, entry } in entries"
              :key="show.id"
              class="sign-month-entry"
            >
              <div class="sign-entry-rail">
                <h2 class="sign-entry-month">
                  {{ monthName(show.month) }}
                </h2>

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

                <RouterLink
                  :to="show.path + '#' + activeSign.slug"
                  class="sign-card-link"
                >
                  <span>回到該月完整星座卡</span>
                  <ArrowUpRight :size="14" aria-hidden="true" />
                </RouterLink>
              </div>

              <div class="sign-entry-body">
                <div class="sign-entry-head">
                  <div class="sign-entry-title-row">
                    <h3 v-if="entry.headline" class="sign-entry-headline">
                      {{ entry.headline }}
                    </h3>
                    <RouterLink
                      v-if="typeof entry.start === 'number'"
                      :to="playerRoute(show.path, entry.start)"
                      class="time-jump"
                      :aria-label="
                        '前往 ' +
                        monthName(show.month) +
                        ' 播放器播放' +
                        activeSign.name +
                        '總段，從 ' +
                        clock(entry.start) +
                        ' 開始'
                      "
                    >
                      <Play :size="11" fill="currentColor" aria-hidden="true" />
                      <span>本座開講</span>
                      <span class="time-jump-digits">{{
                        clock(entry.start)
                      }}</span>
                    </RouterLink>
                  </div>
                  <p
                    v-if="show.headline || show.title"
                    class="sign-entry-show-title"
                  >
                    {{ show.headline || show.title }}
                  </p>
                </div>

                <div
                  v-if="hasHighlights(entry)"
                  class="sign-highlights"
                  :class="{ 'is-single': hasSingleHighlight(entry) }"
                >
                  <section
                    v-if="entry.opportunity?.length"
                    class="sign-highlight-group"
                  >
                    <h4 class="sign-highlight-label">本月把握</h4>
                    <ul class="sign-point-list">
                      <li
                        v-for="(op, idx) in entry.opportunity"
                        :key="idx"
                      >
                        <p v-if="op.title" class="sign-point-title">
                          {{ op.title }}
                        </p>
                        <p v-if="op.body" class="sign-point-body">
                          {{ op.body }}
                        </p>
                        <RouterLink
                          v-if="typeof op.start === 'number'"
                          :to="playerRoute(show.path, op.start)"
                          class="time-jump"
                          :aria-label="
                            '前往 ' +
                            monthName(show.month) +
                            ' 播放器播放「' +
                            (op.title || '本月把握') +
                            '」，從 ' +
                            clock(op.start) +
                            ' 開始'
                          "
                        >
                          <Play
                            :size="11"
                            fill="currentColor"
                            aria-hidden="true"
                          />
                          <span>定位至播放器</span>
                          <span class="time-jump-digits">{{
                            clock(op.start)
                          }}</span>
                        </RouterLink>
                      </li>
                    </ul>
                  </section>

                  <section
                    v-if="entry.caution?.length"
                    class="sign-highlight-group"
                  >
                    <h4 class="sign-highlight-label is-caution">留意重點</h4>
                    <ul class="sign-point-list">
                      <li v-for="(ca, idx) in entry.caution" :key="idx">
                        <p v-if="ca.title" class="sign-point-title">
                          {{ ca.title }}
                        </p>
                        <p v-if="ca.body" class="sign-point-body">
                          {{ ca.body }}
                        </p>
                        <RouterLink
                          v-if="typeof ca.start === 'number'"
                          :to="playerRoute(show.path, ca.start)"
                          class="time-jump"
                          :aria-label="
                            '前往 ' +
                            monthName(show.month) +
                            ' 播放器播放「' +
                            (ca.title || '留意重點') +
                            '」，從 ' +
                            clock(ca.start) +
                            ' 開始'
                          "
                        >
                          <Play
                            :size="11"
                            fill="currentColor"
                            aria-hidden="true"
                          />
                          <span>定位至播放器</span>
                          <span class="time-jump-digits">{{
                            clock(ca.start)
                          }}</span>
                        </RouterLink>
                      </li>
                    </ul>
                  </section>
                </div>

                <section v-if="entry.topics?.length" class="sign-topics">
                  <h4 class="journal-section-label">實例與分項提醒</h4>
                  <ul class="sign-topic-list">
                    <li
                      v-for="(topic, idx) in entry.topics"
                      :key="idx"
                      class="sign-topic-item"
                    >
                      <h5 class="sign-topic-title">{{ topic.title }}</h5>
                      <div class="sign-topic-content">
                        <p v-if="topic.body" class="sign-topic-body">
                          {{ topic.body }}
                        </p>
                        <RouterLink
                          v-if="typeof topic.start === 'number'"
                          :to="playerRoute(show.path, topic.start)"
                          class="time-jump"
                          :aria-label="
                            '前往 ' +
                            monthName(show.month) +
                            ' 播放器播放「' +
                            (topic.title || '實例') +
                            '」，從 ' +
                            clock(topic.start) +
                            ' 開始'
                          "
                        >
                          <Play
                            :size="11"
                            fill="currentColor"
                            aria-hidden="true"
                          />
                          <span>定位至播放器</span>
                          <span class="time-jump-digits">{{
                            clock(topic.start)
                          }}</span>
                        </RouterLink>
                      </div>
                    </li>
                  </ul>
                </section>

                <blockquote v-if="entry.advice" class="sign-advice">
                  {{ entry.advice }}
                </blockquote>
              </div>
            </article>
          </div>

          <div v-else class="journal-empty">
            <p>目前尚未收錄{{ activeSign.name }}的歷月紀錄。</p>
            <RouterLink to="/signs/" class="journal-empty-link">
              查看其他星座
            </RouterLink>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
