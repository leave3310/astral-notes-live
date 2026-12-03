<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { BookOpen, Download } from 'lucide-vue-next'
import { ZODIAC } from '@/shared/constants/zodiac'
import type { CatalogItem, SignSummary, ZodiacMeta, ZodiacSlug } from '@/shared/types/content'
import ZodiacGrid from '@/shared/ui/ZodiacGrid.vue'
import { useZodiacNotes } from '../composables/useZodiacNotes'
import ExportNotesDialog from './ExportNotesDialog.vue'
import ZodiacCard from './ZodiacCard.vue'

type FilterMode = 'all' | 'personal' | 'annotated'

const props = defineProps<{
  show: CatalogItem
  signs: SignSummary[]
}>()

const route = useRoute()
const { notes, sun, rising, personal, chosen, markdown, storageIssue, setNote, setSign } = useZodiacNotes(props)

const mode = ref<FilterMode>('all')
const editing = ref<ZodiacSlug | ''>('')
const exportDialog = ref<InstanceType<typeof ExportNotesDialog> | null>(null)

const tabs: ReadonlyArray<{ value: FilterMode; label: string }> = [
  { value: 'all', label: '全部星座' },
  { value: 'personal', label: '我的太陽／上升' },
  { value: 'annotated', label: '已寫筆記' },
]

const markedSlugs = computed(() => new Set<ZodiacSlug>(personal.value.map(item => item.slug)))

const visible = computed(() => {
  if (mode.value === 'personal') return personal.value
  if (mode.value === 'annotated') {
    return props.signs.filter(sign => notes.value[sign.slug]?.trim() || sign.slug === editing.value)
  }
  return props.signs
})

function filter(value: FilterMode) {
  editing.value = ''
  mode.value = value
}

async function reveal(hash: string) {
  const sign = props.signs.find(item => `#${item.slug}` === hash)
  if (!sign || visible.value.includes(sign)) return
  filter('all')
  await nextTick()
  document.getElementById(sign.slug)?.scrollIntoView({ block: 'start' })
}

function onAnchor(event: MouseEvent) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const target = event.target as HTMLElement | null
  const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null
  if (!anchor || anchor.target === '_blank') return
  const url = new URL(anchor.href, window.location.href)
  if (url.origin === location.origin && url.pathname === location.pathname) reveal(url.hash)
}

function onHash() {
  reveal(window.location.hash)
}

watch(
  () => route.hash,
  hash => {
    if (typeof document !== 'undefined') reveal(hash)
  },
  { flush: 'post' },
)

watch(
  () => props.show.id,
  () => {
    filter('all')
    exportDialog.value?.close()
  },
)

onMounted(() => {
  document.addEventListener('click', onAnchor, true)
  window.addEventListener('hashchange', onHash)
  onHash()
})

onBeforeUnmount(() => {
  if (typeof document === 'undefined') return
  document.removeEventListener('click', onAnchor, true)
  window.removeEventListener('hashchange', onHash)
})

function openExport() {
  exportDialog.value?.open()
}

function signAnchor(sign: ZodiacMeta) {
  return { path: route.path, hash: `#${sign.slug}` }
}

defineExpose({ openExport })
</script>

<template>
  <div class="min-w-0">
    <div class="mb-5">
      <ZodiacGrid
        variant="notebook"
        :items="ZODIAC"
        :marked-slugs="markedSlugs"
        :to-builder="signAnchor"
        aria-label="跳至本月星座卡"
      />
    </div>

    <div class="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <div class="flex flex-wrap items-center gap-1" role="group" aria-label="篩選本月星座筆記">
        <button
          v-for="tab in tabs"
          :key="tab.value"
          type="button"
          :aria-pressed="mode === tab.value"
          class="min-h-[44px] cursor-pointer border border-transparent rounded-[4px] border-solid px-2.5 py-1.5 text-[0.9rem] font-semibold font-sans transition-colors sm:min-h-[40px] sm:px-3"
          :class="
            mode === tab.value
              ? 'bg-[#212439] text-[#fffdf5]'
              : 'bg-transparent text-[#514d45] hover:bg-[#eee7d9]'
          "
          @click="filter(tab.value)"
        >
          {{ tab.label }}
        </button>
      </div>

      <button type="button" class="btn-outline min-h-[44px] cursor-pointer sm:min-h-[40px]" @click="openExport">
        <Download :size="16" aria-hidden="true" />
        <span>匯出我的筆記</span>
      </button>
    </div>

    <div
      v-if="mode === 'personal'"
      class="mb-4 flex flex-wrap items-start gap-x-4.5 gap-y-2.5 rounded-[4px] bg-paper-muted px-3.5 py-2.5 sm:items-center"
    >
      <label class="flex items-center gap-2 text-[0.88rem] font-semibold font-sans">
        <span>太陽星座</span>
        <select
          :value="sun"
          class="min-h-[38px] border border-[#c5baa7] rounded-[3px] border-solid bg-[#fffcf7] px-2 py-1 text-[1rem] text-[#272737] font-sans"
          @change="setSign('sun', ($event.target as HTMLSelectElement).value as ZodiacSlug | '')"
        >
          <option value="">尚未設定</option>
          <option v-for="sign in signs" :key="sign.slug" :value="sign.slug">{{ sign.name }}</option>
        </select>
      </label>

      <label class="flex items-center gap-2 text-[0.88rem] font-semibold font-sans">
        <span>上升星座</span>
        <select
          :value="rising"
          class="min-h-[38px] border border-[#c5baa7] rounded-[3px] border-solid bg-[#fffcf7] px-2 py-1 text-[1rem] text-[#272737] font-sans"
          @change="setSign('rising', ($event.target as HTMLSelectElement).value as ZodiacSlug | '')"
        >
          <option value="">尚未設定</option>
          <option v-for="sign in signs" :key="sign.slug" :value="sign.slug">{{ sign.name }}</option>
        </select>
      </label>
    </div>

    <p v-if="storageIssue" role="status" class="m-0 mb-3 text-[1rem] text-[#834927] leading-[1.75] font-sans">
      此瀏覽器目前無法儲存筆記，請在離開頁面前匯出。
    </p>

    <div
      v-if="!visible.length"
      role="status"
      class="grid justify-items-center gap-2.5 border border-[#c8bba8] rounded-[4px] border-dashed px-4 py-7 text-center text-[#645949]"
    >
      <BookOpen :size="23" aria-hidden="true" />
      <p class="m-0 text-[1rem] leading-[1.75] font-sans">
        {{
          mode === 'personal'
            ? '選擇上方的太陽或上升星座，即可在這裡閱讀。'
            : '這一期還沒有個人筆記。展開星座卡底部的「我的筆記」，就能寫下第一則。'
        }}
      </p>
      <button type="button" class="btn-outline cursor-pointer" @click="filter('all')">查看全部星座</button>
    </div>

    <div class="grid gap-4 sm:gap-5.5">
      <ZodiacCard
        v-for="sign in visible"
        :key="sign.slug"
        :show="show"
        :sign="sign"
        :sun="sun === sign.slug"
        :rising="rising === sign.slug"
        :note="notes[sign.slug] || ''"
        :storage-issue="storageIssue"
        @editing="editing = $event"
        @note="setNote(sign.slug, $event)"
        @sign="setSign"
      />
    </div>

    <ExportNotesDialog
      ref="exportDialog"
      :show="show"
      :chosen-count="chosen.length"
      :markdown="markdown"
    />
  </div>
</template>
