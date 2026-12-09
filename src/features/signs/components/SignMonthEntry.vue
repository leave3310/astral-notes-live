<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowUpRight, CalendarDays, Clock3 } from 'lucide-vue-next'
import type { CatalogItem, SignSummary, ZodiacMeta } from '@/shared/types/content'
import TimeLink from '@/shared/ui/TimeLink.vue'
import { canonicalShowPath } from '@/shared/utils/canonical'
import { clock, duration, formatDate, monthName } from '@/shared/utils/format'

const props = defineProps<{
  show: CatalogItem
  entry: SignSummary
  activeSign: ZodiacMeta
}>()

const hasHighlights = computed(() => Boolean(props.entry.opportunity.length || props.entry.caution.length))
const hasSingleHighlight = computed(
  () => Boolean(props.entry.opportunity.length) !== Boolean(props.entry.caution.length),
)

function playerRoute(start: number) {
  return { path: canonicalShowPath(props.show), query: { t: start }, hash: '#player' }
}
</script>

<template>
  <article class="grid grid-cols-1 gap-x-9 gap-y-4 border-b border-line border-solid py-8 lg:grid-cols-[12rem_minmax(0,1fr)] first:pt-2">
    <div class="flex flex-row flex-wrap items-center justify-between gap-2.5 border-b border-line-soft border-solid pb-3 lg:flex-col lg:flex-nowrap lg:items-start lg:justify-start lg:border-b-0 lg:pb-0">
      <h2 class="m-0 text-[1.25rem] text-navy font-semibold leading-[1.3] font-serif tabular-nums">
        {{ monthName(show.month) }}
      </h2>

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

      <RouterLink
        :to="canonicalShowPath(show) + '#' + activeSign.slug"
        class="inline-flex items-center gap-1 border border-gold rounded-[3px] border-solid px-2.5 py-1 text-[0.84rem] text-gold-text font-medium no-underline transition-colors lg:mt-1.5 hover:bg-paper-hover hover:text-gold-hover"
      >
        <span>回到該月完整星座卡</span>
        <ArrowUpRight :size="14" aria-hidden="true" />
      </RouterLink>
    </div>

    <div class="flex flex-col gap-5">
      <div class="flex flex-col gap-1.5">
        <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5">
          <h3 v-if="entry.headline" class="m-0 text-[1.28rem] text-navy font-semibold leading-[1.45] font-serif">
            {{ entry.headline }}
          </h3>
          <TimeLink
            :to="playerRoute(entry.start)"
            :start="entry.start"
            :label="activeSign.name + '總段落'"
            :aria-label="`前往 ${monthName(show.month)} 播放器播放${activeSign.name}總段落，從 ${clock(entry.start)} 開始`"
          >
            <span>本座開講</span>
          </TimeLink>
        </div>
        <p v-if="show.headline || show.title" class="m-0 text-[0.85rem] text-ink-muted">
          {{ show.headline || show.title }}
        </p>
      </div>

      <div
        v-if="hasHighlights"
        class="grid gap-x-6 gap-y-4 border border-line border-solid bg-paper-tint px-4.5 py-4"
        :class="hasSingleHighlight ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'"
      >
        <section v-if="entry.opportunity.length" class="flex flex-col gap-2.5">
          <h4 class="section-label">本月把握</h4>
          <ul class="m-0 flex flex-col list-none gap-3.5 p-0">
            <li v-for="(op, idx) in entry.opportunity" :key="idx">
              <p v-if="op.title" class="m-0 text-[0.98rem] text-navy font-semibold leading-[1.5] font-serif">
                {{ op.title }}
              </p>
              <p v-if="op.body" class="m-0 mb-1.5 mt-1 text-[0.9rem] text-ink-body leading-[1.72]">
                {{ op.body }}
              </p>
              <TimeLink
                :to="playerRoute(op.start)"
                :start="op.start"
                :label="op.title || '本月把握'"
                :aria-label="`前往 ${monthName(show.month)} 播放器播放「${op.title || '本月把握'}」，從 ${clock(op.start)} 開始`"
              >
                <span>定位至播放器</span>
              </TimeLink>
            </li>
          </ul>
        </section>

        <section v-if="entry.caution.length" class="flex flex-col gap-2.5">
          <h4 class="m-0 text-[0.82rem] text-ink font-semibold tracking-[0.08em] font-sans">留意重點</h4>
          <ul class="m-0 flex flex-col list-none gap-3.5 p-0">
            <li v-for="(ca, idx) in entry.caution" :key="idx">
              <p v-if="ca.title" class="m-0 text-[0.98rem] text-navy font-semibold leading-[1.5] font-serif">
                {{ ca.title }}
              </p>
              <p v-if="ca.body" class="m-0 mb-1.5 mt-1 text-[0.9rem] text-ink-body leading-[1.72]">
                {{ ca.body }}
              </p>
              <TimeLink
                :to="playerRoute(ca.start)"
                :start="ca.start"
                :label="ca.title || '留意重點'"
                :aria-label="`前往 ${monthName(show.month)} 播放器播放「${ca.title || '留意重點'}」，從 ${clock(ca.start)} 開始`"
              >
                <span>定位至播放器</span>
              </TimeLink>
            </li>
          </ul>
        </section>
      </div>

      <section v-if="entry.topics.length" class="flex flex-col gap-2.5">
        <h4 class="section-label">實例與分項提醒</h4>
        <ul class="m-0 list-none border-t border-line border-solid p-0">
          <li
            v-for="(topic, idx) in entry.topics"
            :key="idx"
            class="grid grid-cols-1 gap-x-5 gap-y-1 border-b border-line-soft border-solid py-3.5 sm:grid-cols-[7.5rem_minmax(0,1fr)]"
          >
            <h5 class="m-0 text-[0.95rem] text-ink font-semibold leading-[1.6] font-serif">
              {{ topic.title }}
            </h5>
            <div class="flex flex-col items-start gap-1.5">
              <p v-if="topic.body" class="m-0 text-[0.92rem] text-ink-body leading-[1.74]">
                {{ topic.body }}
              </p>
              <TimeLink
                :to="playerRoute(topic.start)"
                :start="topic.start"
                :label="topic.title || '實例'"
                :aria-label="`前往 ${monthName(show.month)} 播放器播放「${topic.title || '實例'}」，從 ${clock(topic.start)} 開始`"
              >
                <span>定位至播放器</span>
              </TimeLink>
            </div>
          </li>
        </ul>
      </section>

      <blockquote
        v-if="entry.advice"
        class="m-0 border-l-2 border-gold border-solid py-2 pl-4 text-[0.96rem] text-ink leading-[1.7] font-serif"
      >
        {{ entry.advice }}
      </blockquote>
    </div>
  </article>
</template>
