<script setup lang="ts">
import { BookOpen } from 'lucide-vue-next'

const emit = defineEmits<{
  openExport: []
}>()

const NAV_LINKS = [
  { href: '#player', label: '直播回看' },
  { href: '#outlook', label: '整體星象' },
  { href: '#calendar', label: '關鍵日期' },
  { href: '#sign-index', label: '找我的星座' },
  { href: '#quick', label: '全星座速查' },
  { href: '#chapters', label: '直播章節' },
] as const
</script>

<template>
  <nav class="border-y border-line border-solid bg-paper" aria-label="月刊導覽">
    <div class="shell flex flex-wrap items-center justify-start gap-x-1.5 gap-y-1 py-2.5 sm:justify-center sm:gap-x-2">
      <a
        v-for="item in NAV_LINKS"
        :key="item.href"
        :href="item.href"
        class="min-h-[36px] inline-flex items-center whitespace-nowrap rounded-[3px] px-2 py-1 text-[0.88rem] text-ink no-underline transition-colors hover:bg-paper-soft sm:px-2.5 sm:text-[0.92rem] hover:text-gold-hover"
      >
        {{ item.label }}
      </a>
      <button
        type="button"
        class="min-h-[36px] inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap border-0 rounded-[3px] bg-transparent px-2 py-1 text-[0.88rem] text-gold-text font-semibold transition-colors hover:bg-paper-hover sm:px-2.5 sm:text-[0.92rem] hover:text-gold-hover"
        @click="emit('openExport')"
      >
        <BookOpen :size="15" aria-hidden="true" />
        <span>匯出我的筆記</span>
      </button>
    </div>
  </nav>
</template>
