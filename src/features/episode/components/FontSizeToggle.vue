<script setup lang="ts">
import type { FontSize } from '@/shared/types/content'
import { FONT_OPTIONS } from '../composables/useFontSize'

defineProps<{
  modelValue: FontSize
}>()

const emit = defineEmits<{
  'update:modelValue': [value: FontSize]
}>()
</script>

<template>
  <div class="inline-flex shrink-0 items-center gap-1.5" role="group" aria-label="內文字級調整">
    <span class="whitespace-nowrap text-[0.84rem] text-ink-muted">字級</span>
    <div class="inline-flex items-center overflow-hidden border border-line rounded-[4px] border-solid bg-paper">
      <button
        v-for="(opt, idx) in FONT_OPTIONS"
        :key="opt.id"
        type="button"
        :aria-pressed="modelValue === opt.id"
        :aria-label="'內文字級設為' + opt.label"
        class="min-h-[32px] min-w-[34px] cursor-pointer border-0 px-2 py-1 text-[0.84rem] transition-colors"
        :class="[
          idx < FONT_OPTIONS.length - 1 ? 'border-r border-solid border-line' : '',
          modelValue === opt.id
            ? 'bg-ink font-semibold text-paper'
            : 'bg-transparent text-ink-muted hover:bg-paper-soft hover:text-ink',
        ]"
        @click="emit('update:modelValue', opt.id)"
      >
        {{ opt.label }}
      </button>
    </div>
  </div>
</template>
