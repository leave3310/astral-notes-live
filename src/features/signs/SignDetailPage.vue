<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useHead } from '@unhead/vue'
import { ArrowUpRight } from 'lucide-vue-next'
import rawCatalog from '@/generated/catalog.json'
import { ZODIAC_BY_SLUG, glyphText } from '@/shared/constants/zodiac'
import type { CatalogItem, SignHistoryItem, SignSummary, ZodiacMeta } from '@/shared/types/content'
import PageHero from '@/shared/ui/PageHero.vue'
import ZodiacGrid from '@/shared/ui/ZodiacGrid.vue'
import SignMonthEntry from './components/SignMonthEntry.vue'

const props = defineProps<{
  sign: ZodiacMeta
  items: SignHistoryItem[]
}>()

const catalog = rawCatalog as CatalogItem[]
const catalogById = new Map(catalog.map(show => [show.id, show]))

const activeSign = computed<ZodiacMeta>(() => {
  const base = ZODIAC_BY_SLUG.get(props.sign.slug)
  return base ? { ...base, ...props.sign } : props.sign
})

const entries = computed<Array<{ show: CatalogItem; entry: SignSummary }>>(() => {
  const joined: Array<{ show: CatalogItem; entry: SignSummary }> = []
  for (const item of props.items) {
    if (!item?.id || !item.sign) continue
    const show = catalogById.get(item.id)
    if (!show?.path) continue
    joined.push({ show, entry: item.sign })
  }
  joined.sort(
    (a, b) =>
      (b.show.month || '').localeCompare(a.show.month || '') ||
      (b.show.date || '').localeCompare(a.show.date || ''),
  )
  return joined
})

useHead({
  title: computed(() => `${activeSign.value.name} 歷月運勢索引｜星象手記`),
  meta: [
    {
      name: 'description',
      content: computed(
        () =>
          `彙整${activeSign.value.name}於各月星象直播中的重點提醒、實例與時間戳，快速回到對應月份播放器與完整星座卡。`,
      ),
    },
  ],
})
</script>

<template>
  <div class="min-h-full bg-paper text-ink font-sans">
    <PageHero
      :kicker="`${activeSign.element}象星座`"
      kicker-detail="歷月彙整"
      :title="activeSign.name"
      :glyph="glyphText(activeSign.glyph)"
      :lead="`從最新一期往回讀，追蹤${activeSign.name}每個月的轉折。`"
    >
      <template #topRight>
        <RouterLink
          to="/signs/"
          class="inline-flex items-center gap-1 border-b border-gold-light/45 border-solid pb-0.5 text-[0.875rem] text-[#e9dec8] no-underline transition-colors hover:border-gold-light hover:text-white"
        >
          <span>返回十二星座總覽</span>
          <ArrowUpRight :size="15" aria-hidden="true" />
        </RouterLink>
      </template>
    </PageHero>

    <div class="py-7 pb-14 sm:py-9 sm:pb-18">
      <div class="shell">
        <div class="mb-8 border-b border-line border-solid pb-6">
          <h2 class="section-label mb-3">快速切換星座</h2>
          <ZodiacGrid
            variant="switcher"
            :active-slug="activeSign.slug"
            aria-label="快速切換十二星座"
          />
        </div>

        <div v-if="entries.length > 0" class="flex flex-col">
          <SignMonthEntry
            v-for="{ show, entry } in entries"
            :key="show.id"
            :show="show"
            :entry="entry"
            :active-sign="activeSign"
          />
        </div>

        <div v-else class="mt-6 border border-line border-solid bg-paper-tint px-6 py-10 text-center text-ink-muted">
          <p class="m-0 text-[1.05rem] leading-[1.7] font-serif">目前尚未收錄{{ activeSign.name }}的歷月紀錄。</p>
          <RouterLink to="/signs/" class="mt-4 btn-outline no-underline">查看其他星座</RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>
