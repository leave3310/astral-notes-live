<script setup lang="ts">
withDefaults(
  defineProps<{
    id?: string
    title: string
    subtitle?: string
    align?: 'center' | 'end'
  }>(),
  {
    id: undefined,
    subtitle: '',
    align: 'center',
  },
)
</script>

<template>
  <div
    class="mb-5 flex flex-wrap justify-between gap-x-5 gap-y-3"
    :class="align === 'end' ? 'items-end' : 'items-center'"
  >
    <div class="min-w-0 flex-[1_1_16rem]">
      <h2 :id="id" class="section-heading">{{ title }}</h2>
      <p
        v-if="subtitle"
        class="m-0 ml-3.5 mt-1.5 break-words text-[0.93rem] text-ink-muted leading-[1.5] font-sans"
      >
        {{ subtitle }}
      </p>
    </div>
    <slot name="action" />
  </div>
</template>
