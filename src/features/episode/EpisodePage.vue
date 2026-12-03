<script setup lang="ts">
import { computed, nextTick, provide, ref } from 'vue'
import { useHead } from '@unhead/vue'
import { CalendarDays, Clock3 } from 'lucide-vue-next'
import LivePlayer from '@/features/player/components/LivePlayer.vue'
import ZodiacNotebook from '@/features/zodiac-notes/components/ZodiacNotebook.vue'
import type { CatalogItem, EpisodeEdition, EpisodePlaybackFn } from '@/shared/types/content'
import PageHero from '@/shared/ui/PageHero.vue'
import SectionHeading from '@/shared/ui/SectionHeading.vue'
import { duration, formatDate, monthName } from '@/shared/utils/format'
import EpisodeChapters from './components/EpisodeChapters.vue'
import EpisodeNav from './components/EpisodeNav.vue'
import EpisodeSource from './components/EpisodeSource.vue'
import FontSizeToggle from './components/FontSizeToggle.vue'
import KeyDateTimeline from './components/KeyDateTimeline.vue'
import OutlookList from './components/OutlookList.vue'
import QuickZodiacTable from './components/QuickZodiacTable.vue'
import { useEpisodeDeepLink } from './composables/useEpisodeDeepLink'
import { useFontSize } from './composables/useFontSize'

const props = defineProps<{
  show: CatalogItem
  edition: EpisodeEdition
}>()

useHead(() => ({
  title: `${props.show.headline}｜星象手記`,
  meta: [{ name: 'description', content: props.show.subtitle }],
}))

const player = ref<InstanceType<typeof LivePlayer> | null>(null)
const notebook = ref<InstanceType<typeof ZodiacNotebook> | null>(null)
const { fontSize, setFontSize } = useFontSize()

const playback: EpisodePlaybackFn = (start, label) => player.value?.seek(start, label) ?? false
provide('episodePlayback', playback)

const outlook = computed(() => props.edition?.outlook ?? [])
const calendar = computed(() => props.edition?.calendar ?? [])
const signs = computed(() => props.edition?.signs ?? [])
const chapters = computed(() => props.edition?.chapters ?? [])

async function openNotesExport() {
  await nextTick()
  notebook.value?.openExport()
}

useEpisodeDeepLink({
  show: () => props.show,
  edition: () => props.edition,
  onSeek: (start, title) => player.value?.seek(start, title),
  onOpenExport: openNotesExport,
})
</script>

<template>
  <article class="overflow-x-clip bg-paper text-ink font-sans" :data-font-size="fontSize">
    <PageHero
      variant="image"
      kicker="月運"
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
    </PageHero>

    <EpisodeNav @open-export="openNotesExport" />

    <div class="shell py-5 pb-11 sm:py-7 sm:pb-14">
      <section id="player" class="scroll-mt-5 pb-6 pt-2 sm:pb-8" aria-labelledby="heading-player">
        <SectionHeading
          id="heading-player"
          title="直播回看"
          :subtitle="show.title"
          align="end"
        >
          <template #action>
            <FontSizeToggle :model-value="fontSize" @update:model-value="setFontSize" />
          </template>
        </SectionHeading>
        <LivePlayer ref="player" :show="show" :chapters="chapters" />
      </section>

      <section
        v-if="outlook.length"
        id="outlook"
        class="scroll-mt-5 border-t border-line border-solid py-6 sm:py-8"
        aria-labelledby="heading-outlook"
      >
        <SectionHeading id="heading-outlook" title="整體星象" />
        <OutlookList :show="show" :items="outlook" />
      </section>

      <section
        v-if="calendar.length"
        id="calendar"
        class="scroll-mt-5 border-t border-line border-solid py-6 sm:py-8"
        aria-labelledby="heading-calendar"
      >
        <SectionHeading id="heading-calendar" title="關鍵日期" />
        <KeyDateTimeline :show="show" :items="calendar" />
      </section>

      <section
        id="sign-index"
        class="scroll-mt-5 border-t border-line border-solid py-6 sm:py-8"
        aria-labelledby="heading-sign-index"
      >
        <SectionHeading id="heading-sign-index" title="十二星座筆記" />
        <div id="my-notes" class="scroll-mt-5">
          <ZodiacNotebook ref="notebook" :show="show" :signs="signs" />
        </div>
      </section>

      <section
        v-if="signs.length"
        id="quick"
        class="scroll-mt-5 border-t border-line border-solid py-6 sm:py-8"
        aria-labelledby="heading-quick"
      >
        <SectionHeading id="heading-quick" title="全星座速查" />
        <QuickZodiacTable :show="show" :signs="signs" />
      </section>

      <section
        v-if="chapters.length"
        id="chapters"
        class="scroll-mt-5 border-t border-line border-solid py-6 sm:py-8"
        aria-labelledby="heading-chapters"
      >
        <SectionHeading id="heading-chapters" title="直播章節" />
        <EpisodeChapters :show="show" :chapters="chapters" />
      </section>

      <section
        id="source"
        class="scroll-mt-5 border-t border-line border-solid py-6 sm:py-8"
        aria-labelledby="heading-source"
      >
        <SectionHeading id="heading-source" title="原片來源" />
        <EpisodeSource :show="show" />
      </section>
    </div>
  </article>
</template>
