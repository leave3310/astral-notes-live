<script setup lang="ts">
import { RouterLink } from 'vue-router'
import type { RouteLocationRaw } from 'vue-router'
import { Check } from 'lucide-vue-next'
import type { ZodiacMeta, ZodiacSlug } from '@/shared/types/content'
import { ZODIAC, glyphText } from '@/shared/constants/zodiac'

withDefaults(
  defineProps<{
    items?: readonly ZodiacMeta[]
    variant?: 'home' | 'cards' | 'switcher' | 'notebook'
    ariaLabel?: string
    activeSlug?: ZodiacSlug | ''
    markedSlugs?: Set<ZodiacSlug>
    toBuilder?: (sign: ZodiacMeta) => RouteLocationRaw
  }>(),
  {
    items: () => ZODIAC,
    variant: 'home',
    ariaLabel: '十二星座索引',
    activeSlug: '',
    markedSlugs: () => new Set<ZodiacSlug>(),
    toBuilder: (sign: ZodiacMeta) => `/signs/${sign.slug}/`,
  },
)
</script>

<template>
  <nav :aria-label="ariaLabel">
    <div
      v-if="variant === 'home'"
      class="grid grid-cols-4 border-l border-t border-line border-solid"
    >
      <RouterLink
        v-for="sign in items"
        :key="sign.slug"
        :to="toBuilder(sign)"
        class="grid min-h-[75px] content-center justify-items-center border-b border-r border-line border-solid bg-paper-warm px-1 py-2 text-[0.98rem] text-ink font-semibold no-underline transition-colors hover:bg-[#f0e5cf]"
      >
        <span class="mb-0.5 text-[1.35rem] text-[#795d2e] leading-[1.15] font-glyph" aria-hidden="true">
          {{ glyphText(sign.glyph) }}
        </span>
        <span>{{ sign.name }}</span>
      </RouterLink>
    </div>

    <div
      v-else-if="variant === 'cards'"
      class="grid grid-cols-3 border-l border-t border-line border-solid lg:grid-cols-6 sm:grid-cols-4"
    >
      <RouterLink
        v-for="sign in items"
        :key="sign.slug"
        :to="toBuilder(sign)"
        class="group flex flex-col items-start justify-between gap-2.5 border-b border-r border-line border-solid bg-paper px-3 py-4 text-ink no-underline transition-colors sm:gap-3.5 hover:bg-paper-soft sm:px-4 sm:py-5"
      >
        <span class="text-[1.55rem] text-gold leading-none font-serif" aria-hidden="true">
          {{ glyphText(sign.glyph) }}
        </span>
        <span class="flex flex-col gap-0.5">
          <span class="text-[1.08rem] text-navy font-semibold leading-[1.35] font-serif transition-colors group-hover:text-gold-text">
            {{ sign.name }}
          </span>
          <span class="text-[0.8rem] text-ink-muted font-sans">{{ sign.element }}象</span>
        </span>
      </RouterLink>
    </div>

    <div
      v-else-if="variant === 'switcher'"
      class="grid grid-cols-3 gap-1.5 lg:grid-cols-6 sm:grid-cols-4"
    >
      <RouterLink
        v-for="sign in items"
        :key="sign.slug"
        :to="toBuilder(sign)"
        :aria-current="sign.slug === activeSlug ? 'page' : undefined"
        class="min-h-[38px] flex items-center gap-1.5 border rounded-[3px] border-solid px-2.5 py-1.5 text-[0.88rem] no-underline transition-colors"
        :class="
          sign.slug === activeSlug
            ? 'bg-navy border-navy text-paper'
            : 'bg-paper border-line text-ink hover:border-gold hover:bg-paper-soft hover:text-gold-hover'
        "
      >
        <span
          class="text-[0.95rem] leading-none font-glyph"
          :class="sign.slug === activeSlug ? 'text-gold-light' : 'text-gold'"
          aria-hidden="true"
        >
          {{ glyphText(sign.glyph) }}
        </span>
        <span class="whitespace-nowrap font-medium font-serif">{{ sign.name }}</span>
      </RouterLink>
    </div>

    <div
      v-else
      class="grid grid-cols-4 border-l border-t border-line border-solid sm:grid-cols-6"
    >
      <RouterLink
        v-for="sign in items"
        :key="sign.slug"
        :to="toBuilder(sign)"
        class="relative grid min-h-[61px] place-content-center border-b border-r border-line border-solid bg-[#fcf9f2] text-center text-[0.99rem] text-[#37363a] font-semibold leading-[1.45] font-serif no-underline transition-colors hover:bg-[#efe7d8]"
      >
        <span class="text-[1.22rem] text-gold-text leading-[1.4] font-glyph" aria-hidden="true">
          {{ glyphText(sign.glyph) }}
        </span>
        <span>{{ sign.name }}</span>
        <span
          v-if="markedSlugs.has(sign.slug)"
          class="absolute right-1 top-1 text-gold-text"
          aria-label="已標記的星座"
        >
          <Check :size="12" aria-hidden="true" />
        </span>
      </RouterLink>
    </div>
  </nav>
</template>
