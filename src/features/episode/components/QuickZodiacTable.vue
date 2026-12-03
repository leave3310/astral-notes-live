<script setup lang="ts">
import { computed } from 'vue'
import { ZODIAC_BY_SLUG, glyphText } from '@/shared/constants/zodiac'
import type { CatalogItem, SignSummary } from '@/shared/types/content'
import TimeLink from '@/shared/ui/TimeLink.vue'

const props = defineProps<{
  show: CatalogItem
  signs: SignSummary[]
}>()

const rows = computed(() =>
  props.signs.map(sign => {
    const meta = ZODIAC_BY_SLUG.get(sign.slug)
    return {
      slug: sign.slug,
      name: sign.name || meta?.name || sign.slug,
      glyph: glyphText(meta?.glyph),
      headline: sign.headline || '',
      start: sign.start ?? 0,
      opportunities: sign.opportunity ?? [],
      cautions: sign.caution ?? [],
    }
  }),
)
</script>

<template>
  <table class="w-full border-collapse border-t border-line border-solid ep-body leading-[1.6]">
    <caption class="sr-only">十二星座本月重點、把握與留意及段落起點一覽</caption>
    <thead class="sr-only md:not-sr-only">
      <tr>
        <th scope="col" class="whitespace-nowrap border-b border-line border-solid py-2.5 pr-3 text-left text-[0.84rem] text-ink-muted font-semibold">星座</th>
        <th scope="col" class="whitespace-nowrap border-b border-line border-solid px-3 py-2.5 text-left text-[0.84rem] text-ink-muted font-semibold">本月關鍵</th>
        <th scope="col" class="whitespace-nowrap border-b border-line border-solid px-3 py-2.5 text-left text-[0.84rem] text-ink-muted font-semibold">把握與留意</th>
        <th scope="col" class="whitespace-nowrap border-b border-line border-solid py-2.5 pl-3 text-right text-[0.84rem] text-ink-muted font-semibold">段落起點</th>
      </tr>
    </thead>
    <tbody class="block md:table-row-group">
      <tr
        v-for="row in rows"
        :key="row.slug"
        class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 border-b border-line border-solid py-3.5 md:table-row md:py-0"
      >
        <td class="block min-w-0 whitespace-nowrap md:table-cell md:border-b md:border-line md:border-solid md:py-3.5 md:pr-3 md:align-top">
          <a
            :href="'#' + row.slug"
            class="inline-flex items-baseline gap-1 rounded-[3px] px-1 py-0.5 text-[1.06rem] text-ink font-semibold font-serif no-underline transition-colors -ml-1 hover:bg-paper-soft hover:text-gold-hover"
          >
            <span v-if="row.glyph" class="text-[0.88rem] text-gold-text font-sans" aria-hidden="true">{{ row.glyph }}</span>
            <span>{{ row.name }}</span>
          </a>
        </td>

        <td class="order-3 col-span-2 block min-w-0 text-ink font-medium md:order-none md:col-span-1 md:min-w-[12rem] md:table-cell md:border-b md:border-line md:border-solid md:px-3 md:py-3.5 md:align-top">
          {{ row.headline }}
        </td>

        <td class="order-4 col-span-2 block min-w-0 md:order-none md:col-span-1 md:min-w-[14rem] md:table-cell md:border-b md:border-line md:border-solid md:px-3 md:py-3.5 md:align-top">
          <div class="flex flex-col gap-1">
            <div
              v-for="(opp, i) in row.opportunities"
              :key="'opp-' + i"
              class="flex items-baseline gap-2 text-[0.94em] text-ink-muted"
            >
              <span class="badge-opportunity">把握</span>
              <span>{{ opp.title }}</span>
            </div>
            <div
              v-for="(cau, i) in row.cautions"
              :key="'cau-' + i"
              class="flex items-baseline gap-2 text-[0.94em] text-ink-muted"
            >
              <span class="badge-caution">留意</span>
              <span>{{ cau.title }}</span>
            </div>
          </div>
        </td>

        <td class="order-2 block whitespace-nowrap text-right md:order-none md:table-cell md:border-b md:border-line md:border-solid md:py-3.5 md:pl-3 md:align-top">
          <span class="mr-1 text-[0.78rem] text-ink-muted md:hidden" aria-hidden="true">起點</span>
          <TimeLink :show="show" :start="row.start" :label="`${row.name}段落`" />
        </td>
      </tr>
    </tbody>
  </table>
</template>
