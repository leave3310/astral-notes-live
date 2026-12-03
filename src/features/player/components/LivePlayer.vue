<script setup lang="ts">
import { computed, ref } from 'vue'
import { ExternalLink, Headphones, Maximize2, Play, X } from 'lucide-vue-next'
import type { CatalogItem, ChapterItem } from '@/shared/types/content'
import TimeLink from '@/shared/ui/TimeLink.vue'
import { clock, watchUrl } from '@/shared/utils/format'
import { ordinaryClick } from '@/shared/utils/playback'
import { useYouTubePlayer } from '../composables/useYouTubePlayer'

const props = withDefaults(
  defineProps<{
    show: CatalogItem
    chapters?: ChapterItem[]
  }>(),
  {
    chapters: () => [],
  },
)

const well = ref<HTMLElement | null>(null)
const frame = ref<HTMLIFrameElement | null>(null)

const {
  stamp,
  label,
  frameUrl,
  active,
  blocked,
  hint,
  floating,
  seek,
  backToPlayer,
  closeMini,
} = useYouTubePlayer(() => props.show, well, frame)

const signHeading = /^(?:牡羊|金牛|雙子|巨蟹|獅子|處女|天秤|天蠍|射手|摩羯|魔羯|水瓶|雙魚)座$/
const jumps = computed(() => props.chapters.filter(chapter => !signHeading.test(chapter.title)))

function openCover(event: MouseEvent) {
  if (ordinaryClick(event) && seek(stamp.value, label.value || props.show.title)) {
    event.preventDefault()
  }
}

defineExpose({ seek })
</script>

<template>
  <div class="grid grid-cols-1 items-start gap-4 md:grid-cols-[minmax(0,1fr)_minmax(13rem,26%)] md:gap-[clamp(18px,2vw,32px)]">
    <div class="min-w-0">
      <div
        ref="well"
        tabindex="-1"
        class="relative aspect-video min-h-[200px] rounded-[7px] bg-navy"
      >
        <div
          v-if="floating"
          class="h-full min-h-[200px] w-full flex flex-col items-center justify-center gap-3 text-paper"
        >
          <Headphones :size="24" aria-hidden="true" />
          <span>小窗播放中</span>
          <button
            type="button"
            class="min-h-[44px] inline-flex cursor-pointer items-center gap-1.5 border border-[#b19971] rounded-[4px] border-solid bg-[#f5eddb] px-3.5 py-1.5 text-[#26283c]"
            @click="backToPlayer"
          >
            回到播放器
          </button>
        </div>

        <div
          :class="
            floating
              ? 'fixed bottom-[max(8px,env(safe-area-inset-bottom))] right-[max(8px,env(safe-area-inset-right))] sm:bottom-[max(15px,env(safe-area-inset-bottom))] sm:right-[max(16px,env(safe-area-inset-right))] z-[85] flex w-[min(260px,calc(100vw-24px))] sm:w-[min(356px,calc(100vw-32px))] flex-col overflow-hidden rounded-[7px] border border-solid border-[#94835f] bg-navy-screen text-paper shadow-[0_9px_35px_#14182744]'
              : 'absolute inset-0 flex flex-col overflow-hidden rounded-[7px] bg-navy-screen text-paper'
          "
        >
          <div
            v-if="floating"
            class="min-h-[38px] flex shrink-0 items-center bg-navy pl-2.5 text-[0.84rem] font-medium leading-[1.4] font-sans"
          >
            <span class="min-w-0 flex-1 truncate">{{ label || show.title }}</span>
            <button
              type="button"
              aria-label="回到播放器"
              title="回到播放器"
              class="grid h-[38px] w-[40px] cursor-pointer place-items-center border-0 bg-transparent text-inherit"
              @click="backToPlayer"
            >
              <Maximize2 :size="16" />
            </button>
            <button
              type="button"
              aria-label="關閉小窗並暫停"
              title="關閉小窗並暫停"
              class="grid h-[38px] w-[40px] cursor-pointer place-items-center border-0 bg-transparent text-inherit"
              @click="closeMini"
            >
              <X :size="18" />
            </button>
          </div>

          <a
            v-if="!active"
            :href="watchUrl(show.id, stamp)"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="'播放原片，' + show.title"
            class="group relative h-full min-h-[200px] w-full flex flex-col items-center justify-center gap-3 bg-[75%_center] bg-[url(/lunar-atlas.webp)] bg-navy bg-cover bg-no-repeat text-white no-underline"
            @click="openCover"
          >
            <span class="grid h-[62px] w-[62px] place-items-center border border-[#ede6d8] rounded-full border-solid bg-[#f6eedf] text-[#20263b] transition-transform group-hover:scale-105 group-hover:bg-white">
              <Play :size="23" fill="currentColor" class="ml-0.5" aria-hidden="true" />
            </span>
            <span class="max-w-[calc(100%-24px)] rounded-[2px] bg-navy/80 px-2.5 py-0.5 text-center text-[clamp(0.9rem,1.6vw,1.15rem)] text-white font-semibold tracking-[0.045em]">
              {{ show.title }}
            </span>
          </a>

          <iframe
            v-else
            v-show="!blocked"
            ref="frame"
            :title="show.title"
            :src="frameUrl"
            referrerpolicy="strict-origin-when-cross-origin"
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowfullscreen
            :class="
              floating
                ? 'block aspect-video h-auto w-full shrink-0 border-0'
                : 'block h-full min-h-[200px] w-full flex-1 border-0'
            "
          ></iframe>

          <div
            v-if="blocked"
            role="status"
            class="h-full min-h-[200px] w-full flex flex-col items-center justify-center gap-3 text-paper"
          >
            <span>{{ hint }}</span>
            <a
              :href="watchUrl(show.id, stamp)"
              target="_blank"
              rel="noopener noreferrer"
              class="min-h-[44px] inline-flex items-center gap-1.5 border border-[#b19971] rounded-[4px] border-solid bg-[#f5eddb] px-3.5 py-1.5 text-[#26283c] no-underline"
            >
              <Play :size="13" fill="currentColor" aria-hidden="true" />
              <span>從 {{ clock(stamp) }} 在 YouTube 播放</span>
            </a>
          </div>
        </div>
      </div>

      <div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 pt-2 text-[0.84rem] text-[#645e53] leading-[1.6] font-sans">
        <span aria-live="polite">
          {{ active ? (hint || `已選段落\u3000${clock(stamp)}\u3000${label}`) : '點選時間戳，即可在本頁聆聽對應段落。' }}
        </span>
        <a
          :href="watchUrl(show.id, stamp)"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1 text-[#795d30] underline underline-offset-[3px]"
        >
          <span>在 YouTube 觀看</span>
          <ExternalLink :size="13" aria-hidden="true" />
        </a>
      </div>
    </div>

    <nav v-if="jumps.length" aria-label="段落捷徑">
      <h3 class="m-0 border-b border-[#bba98d] border-solid pb-2 text-[1.1rem] text-[#373139]">段落捷徑</h3>
      <ul class="grid grid-cols-2 m-0 list-none gap-x-3 p-0 md:block">
        <li
          v-for="chapter in jumps"
          :key="chapter.start"
          class="border-b border-line border-solid"
          :class="active && chapter.start === stamp ? 'bg-[#ede6d7]' : ''"
        >
          <TimeLink :show="show" :start="chapter.start" :label="chapter.title" stacked>
            <span class="px-0.5 text-[0.91rem] text-[#3a3740] leading-[1.45]">{{ chapter.title }}</span>
          </TimeLink>
        </li>
      </ul>
    </nav>
  </div>
</template>
