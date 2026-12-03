<script setup lang="ts">
import { useHead } from '@unhead/vue'
import PageHero from '@/shared/ui/PageHero.vue'
import ZodiacGrid from '@/shared/ui/ZodiacGrid.vue'

useHead({
  title: '十二星座歷月索引｜星象手記',
  meta: [
    {
      name: 'description',
      content: '依十二星座與四象元素索引歷月星象直播，快速查閱各星座在不同月份的把握與留意重點。',
    },
  ],
})
</script>

<template>
  <div class="min-h-full bg-paper text-ink font-sans">
    <PageHero
      kicker="十二星座"
      kicker-detail="歷月索引"
      title="依星座查閱歷月運勢"
      lead="選一個星座，回顧不同月份老師提到的機會與提醒。"
    />

    <div class="py-7 pb-14 sm:py-9 sm:pb-18">
      <div class="shell">
        <div class="mb-5">
          <h2 class="section-label">全部十二星座</h2>
        </div>
        <ZodiacGrid variant="cards" aria-label="十二星座索引" />
      </div>
    </div>
  </div>
</template>
