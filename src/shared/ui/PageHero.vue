<script setup lang="ts">
withDefaults(
  defineProps<{
    kicker?: string
    kickerDetail?: string
    title?: string
    titleLines?: string[]
    glyph?: string
    lead?: string
    variant?: 'editorial' | 'image'
  }>(),
  {
    kicker: '',
    kickerDetail: '',
    title: '',
    titleLines: () => [],
    glyph: '',
    lead: '',
    variant: 'editorial',
  },
)
</script>

<template>
  <header
    :class="
      variant === 'image'
        ? 'bg-navy-deep bg-[url(/december-sky.webp)] bg-cover bg-[61%_center] sm:bg-center bg-no-repeat text-[#fffcf4]'
        : 'bg-navy text-paper border-b border-solid border-line/20'
    "
  >
    <div
      class="shell"
      :class="
        variant === 'image'
          ? 'py-6 sm:py-[clamp(29px,3.8vw,56px)]'
          : 'py-8 sm:py-10'
      "
    >
      <div
        v-if="kicker || $slots.topRight"
        class="mb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2"
      >
        <p
          v-if="kicker"
          class="m-0 flex items-center gap-2 tracking-[0.1em] font-sans"
          :class="
            variant === 'image'
              ? 'text-[0.86rem] sm:text-[0.96rem] font-medium text-gold-pale after:content-empty after:w-11 after:h-px after:bg-[#aa8a55] after:ml-1'
              : 'text-[0.84rem] text-gold-light'
          "
        >
          <span>{{ kicker }}</span>
          <template v-if="kickerDetail">
            <span class="opacity-65" aria-hidden="true">／</span>
            <span>{{ kickerDetail }}</span>
          </template>
        </p>
        <slot name="topRight" />
      </div>

      <h1
        v-if="titleLines.length"
        class="m-0 my-3 max-w-full text-balance text-[clamp(1.64rem,6.2vw,2.35rem)] font-bold leading-[1.34] tracking-[0.035em] font-serif sm:max-w-[76%] sm:text-[clamp(2.16rem,4vw,3.55rem)] sm:leading-[1.24]"
      >
        <span v-for="line in titleLines" :key="line" class="block">{{ line }}</span>
      </h1>
      <h1
        v-else-if="title"
        class="m-0 flex flex-wrap items-baseline gap-2 text-[clamp(1.75rem,3.2vw,2.5rem)] text-paper font-semibold leading-[1.28] tracking-[0.02em] font-serif"
      >
        <span v-if="glyph" class="text-gold-light font-normal font-glyph" aria-hidden="true">{{ glyph }}</span>
        <span>{{ title }}</span>
      </h1>

      <p
        v-if="lead"
        class="m-0 mt-3.5"
        :class="
          variant === 'image'
            ? 'max-w-[min(100%,35em)] sm:max-w-[min(64%,680px)] text-[0.99rem] sm:text-[clamp(1rem,1.32vw,1.13rem)] leading-[1.7] sm:leading-[1.85] tracking-[0.035em] text-[#f6f0e6] drop-shadow-[0_1px_5px_#0c1220] sm:drop-shadow-none'
            : 'max-w-[44rem] font-sans text-[0.98rem] leading-[1.75] text-paper/85'
        "
      >
        {{ lead }}
      </p>

      <slot />
    </div>
  </header>
</template>
