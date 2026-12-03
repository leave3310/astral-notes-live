<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { Bookmark, Check, ChevronDown, NotebookPen, Plus, Sun, Sunrise } from 'lucide-vue-next'
import type { CatalogItem, SignSummary, ZodiacSlug } from '@/shared/types/content'
import TimeLink from '@/shared/ui/TimeLink.vue'

const props = withDefaults(
  defineProps<{
    sign: SignSummary
    show: CatalogItem
    note?: string
    sun?: boolean
    rising?: boolean
    storageIssue?: boolean
  }>(),
  {
    note: '',
    sun: false,
    rising: false,
    storageIssue: false,
  },
)

const emit = defineEmits<{
  note: [value: string]
  sign: [type: 'sun' | 'rising', slug: ZodiacSlug | '']
  editing: [slug: ZodiacSlug | '']
}>()

const noteBox = ref<HTMLDetailsElement | null>(null)
const input = ref<HTMLTextAreaElement | null>(null)

function addReminder(reminder: string) {
  if (!reminder || props.note.split('\n').includes(reminder)) return
  const separator = props.note && !props.note.endsWith('\n') ? '\n' : ''
  emit('note', `${props.note}${separator}${reminder}`)
  if (noteBox.value) noteBox.value.open = true
  input.value?.focus({ preventScroll: true })
}
</script>

<template>
  <article
    :id="sign.slug"
    class="scroll-mt-[84px] surface-card p-4 text-ink sm:p-[clamp(20px,3.3vw,38px)]"
    :aria-labelledby="sign.slug + '-heading'"
  >
    <header class="flex flex-wrap items-start justify-between gap-2.5 sm:flex-nowrap sm:gap-4.5">
      <div>
        <div class="flex items-center gap-3">
          <h3
            :id="sign.slug + '-heading'"
            class="m-0 text-[clamp(1.58rem,2.4vw,2rem)] text-navy font-bold leading-[1.35] font-serif"
          >
            {{ sign.name }}
          </h3>
          <span class="border-l border-line border-solid pl-3 text-[0.83rem] text-gold-text font-semibold font-sans">
            {{ sign.element }}象
          </span>
        </div>
        <p class="m-0 mt-1.5 max-w-[42em] text-[1.09rem] text-[#443e36] font-semibold leading-[1.65] font-serif">
          {{ sign.headline }}
        </p>
      </div>

      <div class="flex shrink-0 items-center gap-1.5" :aria-label="sign.name + '標記'">
        <button
          type="button"
          :aria-pressed="sun"
          :aria-label="`${sun ? '取消' : '設'}${sign.name}為太陽星座`"
          class="min-h-[40px] inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap border rounded-[4px] border-solid px-2.5 py-1.5 text-[0.86rem] font-medium font-sans transition-colors sm:min-h-[36px]"
          :class="
            sun
              ? 'border-[#bda679] bg-[#eee2cb] text-[#4c3919]'
              : 'border-line bg-transparent text-[#585344] hover:border-gold'
          "
          @click="emit('sign', 'sun', sun ? '' : sign.slug)"
        >
          <Sun :size="15" aria-hidden="true" />
          <span>{{ sun ? '我的太陽' : '設為太陽' }}</span>
        </button>

        <button
          type="button"
          :aria-pressed="rising"
          :aria-label="`${rising ? '取消' : '設'}${sign.name}為上升星座`"
          class="min-h-[40px] inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap border rounded-[4px] border-solid px-2.5 py-1.5 text-[0.86rem] font-medium font-sans transition-colors sm:min-h-[36px]"
          :class="
            rising
              ? 'border-[#bda679] bg-[#eee2cb] text-[#4c3919]'
              : 'border-line bg-transparent text-[#585344] hover:border-gold'
          "
          @click="emit('sign', 'rising', rising ? '' : sign.slug)"
        >
          <Sunrise :size="15" aria-hidden="true" />
          <span>{{ rising ? '我的上升' : '設為上升' }}</span>
        </button>
      </div>
    </header>

    <div class="grid grid-cols-1 mt-4 gap-2.5 sm:grid-cols-2 sm:mt-5.5 sm:gap-3.5">
      <section class="border-l-3 border-opportunity-border border-solid bg-opportunity-bg px-3.5 py-3 sm:px-4.5 sm:py-4">
        <h4 class="m-0 mb-2 text-[0.9rem] text-[#435b41] font-bold leading-[1.55] font-sans">可把握的機會</h4>
        <div v-for="(point, idx) in sign.opportunity" :key="point.title" :class="idx > 0 ? 'mt-3' : ''">
          <p class="m-0 break-words ep-body font-sans"><strong class="font-semibold">{{ point.title }}</strong></p>
          <p class="m-0 break-words ep-body font-sans">
            {{ point.body }}
            <TimeLink :show="show" :start="point.start" :label="`${sign.name}・${point.title}`" />
          </p>
        </div>
      </section>

      <section class="border-l-3 border-caution-border border-solid bg-caution-bg px-3.5 py-3 sm:px-4.5 sm:py-4">
        <h4 class="m-0 mb-2 text-[0.9rem] text-[#825038] font-bold leading-[1.55] font-sans">要留意的事</h4>
        <div v-for="(point, idx) in sign.caution" :key="point.title" :class="idx > 0 ? 'mt-3' : ''">
          <p class="m-0 break-words ep-body font-sans"><strong class="font-semibold">{{ point.title }}</strong></p>
          <p class="m-0 break-words ep-body font-sans">
            {{ point.body }}
            <TimeLink :show="show" :start="point.start" :label="`${sign.name}・${point.title}`" />
          </p>
        </div>
      </section>
    </div>

    <dl v-if="sign.topics.length" class="m-0 mt-4">
      <div
        v-for="point in sign.topics"
        :key="point.title + point.start"
        class="grid grid-cols-1 gap-0.5 border-b border-[#e8e1d4] border-solid py-2.5 sm:grid-cols-[5.65em_minmax(0,1fr)] sm:gap-4"
      >
        <dt class="text-[0.94rem] text-[#6a5330] font-semibold leading-[1.8] font-sans">{{ point.title }}</dt>
        <dd class="m-0 break-words ep-body font-sans">
          {{ point.body }}
          <TimeLink :show="show" :start="point.start" :label="`${sign.name}・${point.title}`" />
        </dd>
      </div>
    </dl>

    <div v-if="sign.advice" class="pt-4">
      <strong class="flex items-center gap-1.5 text-[0.91rem] text-gold-text font-semibold leading-[1.7] font-sans">
        <Bookmark :size="17" aria-hidden="true" />
        <span>本月提醒</span>
      </strong>
      <p class="m-0 break-words ep-body font-sans">{{ sign.advice }}</p>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3.5 text-[0.86rem] text-[#655e53] leading-[1.7] font-sans">
      <span>
        本段從 <TimeLink :show="show" :start="sign.start" :label="`${sign.name}完整段落`" /> 開始
      </span>
      <RouterLink :to="`/signs/${sign.slug}/`" class="text-[#6b512b] underline underline-offset-[3px]">
        查看{{ sign.name }}歷月筆記
      </RouterLink>
      <a href="#sign-index" class="text-[#6b512b] underline underline-offset-[3px]">回星座索引</a>
    </div>

    <details ref="noteBox" class="group border-t border-line border-solid">
      <summary class="min-h-[44px] flex cursor-pointer list-none items-center justify-between pt-1 text-[0.95rem] text-[#383544] font-semibold font-sans">
        <span class="flex items-center gap-2">
          <NotebookPen :size="17" aria-hidden="true" />
          <span>我的筆記</span>
        </span>
        <span class="flex items-center gap-1.5 text-[0.82rem] text-[#665d50] font-medium">
          <template v-if="note.trim()">
            <Check :size="14" aria-hidden="true" />
            <span>已寫筆記</span>
          </template>
          <ChevronDown :size="16" class="transition-transform group-open:rotate-180" aria-hidden="true" />
        </span>
      </summary>

      <div class="pt-1.5">
        <label :for="sign.slug + '-note'" class="block text-[0.88rem] text-[#554f47] leading-[1.5] font-sans">
          {{ sign.name }}的私人筆記
        </label>
        <textarea
          :id="sign.slug + '-note'"
          ref="input"
          rows="3"
          :value="note"
          placeholder="記下這個月想提醒自己的事…"
          class="mt-1 block min-h-[90px] w-full resize-y border border-line-strong rounded-[4px] border-solid bg-[#fffefb] px-3 py-2.5 text-[1rem] text-ink leading-[1.65] font-sans placeholder:text-[#756c60]"
          @input="emit('note', ($event.target as HTMLTextAreaElement).value)"
          @focus="emit('editing', sign.slug)"
          @blur="emit('editing', '')"
        ></textarea>

        <div class="mt-2 flex flex-wrap items-center justify-between gap-2">
          <button
            v-if="sign.advice"
            type="button"
            :disabled="note.split('\n').includes(sign.advice)"
            class="btn-outline cursor-pointer text-[0.86rem]"
            @click="addReminder(sign.advice)"
          >
            <Plus :size="15" aria-hidden="true" />
            <span>把本月提醒加入筆記</span>
          </button>
          <span class="text-[0.8rem] text-[#6c6256] font-sans">
            {{ storageIssue ? '無法自動儲存，請匯出備份' : '自動儲存在此瀏覽器' }}
          </span>
        </div>

        <details v-if="sign.opportunity.length || sign.caution.length" class="mt-2">
          <summary class="min-h-[36px] cursor-pointer py-2 text-[0.88rem] text-[#6b512b] font-medium font-sans">
            選取卡片中的機會或提醒
          </summary>
          <ul class="m-0 list-none p-0">
            <li
              v-for="point in [...sign.opportunity, ...sign.caution]"
              :key="point.start + point.title"
              class="flex items-center justify-between gap-2.5 border-t border-[#e8e1d4] border-solid py-1.5 text-[0.93rem] leading-[1.6] font-sans"
            >
              <span>{{ point.title }}</span>
              <button
                type="button"
                :disabled="note.split('\n').includes(`${point.title}\u3000${point.body}`)"
                :aria-label="`把「${point.title}」加入筆記`"
                class="shrink-0 cursor-pointer border border-line rounded-[3px] border-solid bg-[#fffcf7] px-2 py-1 text-[0.85rem] text-[#664920] font-sans disabled:cursor-default disabled:opacity-65"
                @click="addReminder(`${point.title}\u3000${point.body}`)"
              >
                {{ note.split('\n').includes(`${point.title}\u3000${point.body}`) ? '已加入' : '加入' }}
              </button>
            </li>
          </ul>
        </details>
      </div>
    </details>
  </article>
</template>
