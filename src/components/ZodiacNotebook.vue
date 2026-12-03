<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { BookOpen, Check, Copy, Download, X } from 'lucide-vue-next'
import { useZodiacNotes } from '../useZodiacNotes.js'
import ZodiacCard from './ZodiacCard.vue'
import { zodiac } from '../zodiac.js'
const glyphs = Object.fromEntries(zodiac.map(item => [item.slug, item.glyph + '\uFE0E']))

const props = defineProps({
  show: { type: Object, required: true },
  signs: { type: Array, required: true },
})
const route = useRoute()
const { notes, sun, rising, personal, annotated, chosen, markdown, storageIssue, setNote, setSign } = useZodiacNotes(props)
const mode = ref('all')
const editing = ref('')
const dialog = ref(null)
const preview = ref(null)
const copyMessage = ref('')
const tabs = [
  { value: 'all', label: '全部星座' },
  { value: 'personal', label: '我的太陽／上升' },
  { value: 'annotated', label: '已寫筆記' },
]
const visible = computed(() => {
  if (mode.value === 'personal') return personal.value
  if (mode.value === 'annotated') return props.signs.filter(sign => notes.value[sign.slug]?.trim() || sign.slug === editing.value)
  return props.signs
})
function filter(value) {
  editing.value = ''
  mode.value = value
}
async function reveal(hash) {
  const sign = props.signs.find(item => '#' + item.slug === hash)
  if (!sign || visible.value.includes(sign)) return
  filter('all')
  await nextTick()
  document.getElementById(sign.slug)?.scrollIntoView({ block: 'start' })
}
// 原生錨點、重複點到同一個 hash，以及由其他元件觸發的 RouterLink 都能揭露卡片。
function onAnchor(event) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const a = event.target.closest?.('a[href]')
  if (!a || a.target === '_blank') return
  const url = new URL(a.href, window.location.href)
  if (url.origin === location.origin && url.pathname === location.pathname) reveal(url.hash)
}
function onHash() { reveal(window.location.hash) }
watch(() => route.hash, hash => {
  if (typeof document !== 'undefined') reveal(hash)
}, { flush: 'post' })
watch(() => props.show.id, () => {
  filter('all')
  if (dialog.value?.open) dialog.value.close()
})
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
  copyMessage.value = ''
  if (dialog.value && !dialog.value.open) dialog.value.showModal()
}
async function copyMarkdown() {
  try {
    await navigator.clipboard.writeText(markdown.value)
    copyMessage.value = '已複製 Markdown'
  } catch {
    preview.value.focus()
    preview.value.select()
    copyMessage.value = '已選取全文，可使用裝置的複製功能。'
  }
}
function downloadMarkdown() {
  const href = URL.createObjectURL(new Blob([markdown.value], { type: 'text/markdown;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = href
  link.download = '星象手記-' + props.show.month + '-' + props.show.id + '.md'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(href), 1500)
}
defineExpose({ openExport })
</script>

<template>
  <div class="zodiac-notebook">
    <nav class="zn-index" aria-label="跳至本月星座卡">
      <RouterLink v-for="sign in signs" :key="sign.slug" :to="{ path: route.path, hash: '#' + sign.slug }">
        <span class="zn-glyph" aria-hidden="true">{{ glyphs[sign.slug] }}</span>{{ sign.name }}<span v-if="personal.includes(sign)" class="zn-mark" aria-label="已標記的星座"><Check :size="12" aria-hidden="true" /></span>
      </RouterLink>
    </nav>
    <div class="zn-toolbar">
      <div class="zn-filters" role="group" aria-label="篩選本月星座筆記">
        <button v-for="tab in tabs" :key="tab.value" type="button" :aria-pressed="mode === tab.value" @click="filter(tab.value)">{{ tab.label }}</button>
      </div>
      <button type="button" class="zn-export" @click="openExport"><Download :size="16" aria-hidden="true" />匯出我的筆記</button>
    </div>
    <div v-if="mode === 'personal'" class="zn-prefs">
      <label>太陽星座<select :value="sun" @change="setSign('sun', $event.target.value)"><option value="">尚未設定</option><option v-for="sign in signs" :key="sign.slug" :value="sign.slug">{{ sign.name }}</option></select></label>
      <label>上升星座<select :value="rising" @change="setSign('rising', $event.target.value)"><option value="">尚未設定</option><option v-for="sign in signs" :key="sign.slug" :value="sign.slug">{{ sign.name }}</option></select></label>
    </div>
    <p v-if="storageIssue" class="zn-warning" role="status">此瀏覽器目前無法儲存筆記，請在離開頁面前匯出。</p>
    <div v-if="!visible.length" class="zn-empty" role="status">
      <BookOpen :size="23" aria-hidden="true" />
      <p>{{ mode === 'personal' ? '選擇上方的太陽或上升星座，即可在這裡閱讀。' : '這一期還沒有個人筆記。展開星座卡底部的「我的筆記」，就能寫下第一則。' }}</p>
      <button type="button" @click="filter('all')">查看全部星座</button>
    </div>
    <div class="zn-cards">
      <ZodiacCard v-for="sign in visible" :key="sign.slug" :show="show" :sign="sign" :sun="sun === sign.slug" :rising="rising === sign.slug" :note="notes[sign.slug] || ''" :storage-issue="storageIssue" @editing="editing = $event" @note="setNote(sign.slug, $event)" @sign="setSign" />
    </div>

    <dialog ref="dialog" class="zn-dialog" aria-labelledby="zn-export-title" @click.self="dialog.close()">
      <div class="zn-dialog-body">
        <header><h3 id="zn-export-title">匯出我的筆記</h3><button type="button" aria-label="關閉匯出" @click="dialog.close()"><X :size="21" aria-hidden="true" /></button></header>
        <template v-if="chosen.length">
          <p>本期共收錄 {{ chosen.length }} 個星座，包含你的太陽、上升及寫過筆記的星座。</p>
          <label class="zn-preview-label" for="zn-export-preview">Markdown 預覽</label>
          <textarea id="zn-export-preview" ref="preview" readonly :value="markdown" rows="9" />
          <div class="zn-export-actions"><button type="button" @click="copyMarkdown"><Copy :size="16" aria-hidden="true" />複製 Markdown</button><button type="button" @click="downloadMarkdown"><Download :size="16" aria-hidden="true" />下載 .md</button></div>
          <p v-if="copyMessage" class="zn-copy-status" role="status">{{ copyMessage }}</p>
        </template>
        <p v-else>本期還沒有可匯出的星座。設定太陽、上升，或在任一張星座卡寫下筆記，就可以匯出。</p>
        <footer>筆記與星座偏好儲存在這個瀏覽器。換裝置或清除瀏覽資料前，可以先匯出備份。</footer>
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.zodiac-notebook { --nb-rule: #d7d0c1; --nb-gold: #76572d; min-width: 0; }
.zn-index { display: grid; grid-template-columns: repeat(6,minmax(0,1fr)); border-top: 1px solid var(--nb-rule); border-left: 1px solid var(--nb-rule); margin: 0 0 19px; }
.zn-index a { position: relative; display: grid; place-content: center; border-right: 1px solid var(--nb-rule); border-bottom: 1px solid var(--nb-rule); min-height: 46px; background: #fcf9f2; color: #37363a; font: 600 .99rem/1.45 var(--serif, serif); text-decoration: none; }
.zn-index a { min-height: 61px; text-align: center; }
.zn-glyph { color: var(--nb-gold); font: 1.22rem/1.4 Georgia, 'Apple Symbols', 'Segoe UI Symbol', serif; }
.zn-index a:hover, .zn-index a:focus-visible { background: #efe7d8; }
.zn-mark { position: absolute; top: 3px; right: 3px; color: var(--nb-gold); }
.zn-toolbar, .zn-filters, .zn-export, .zn-prefs, .zn-export-actions, .zn-export-actions button { display: flex; align-items: center; }
.zn-toolbar { flex-wrap: wrap; justify-content: space-between; gap: 8px 15px; margin: 0 0 16px; }
.zn-filters { flex-wrap: wrap; gap: 3px; }
.zn-toolbar button, .zn-empty button, .zn-export-actions button { font: 600 .9rem/1.4 var(--ui, system-ui); cursor: pointer; border: 1px solid transparent; border-radius: 4px; min-height: 40px; padding: 6px 12px; }
.zn-filters button { background: transparent; color: #514d45; }
.zn-filters button:hover, .zn-empty button:hover { background: #eee7d9; }
.zn-filters button[aria-pressed=true] { background: #212439; color: #fffdf5; }
.zn-export, .zn-empty button, .zn-export-actions button { background: #fffaf0; color: var(--nb-gold); border-color: var(--nb-rule) !important; gap: 7px; }
.zn-export:hover, .zn-export-actions button:hover { background: #f2e6d2; }
.zn-prefs { flex-wrap: wrap; gap: 10px 18px; background: #eee8dc; border-radius: 4px; padding: 11px 14px; margin-bottom: 15px; }
.zn-prefs label { display:flex; align-items:center; gap: 8px; font: 600 .88rem/1.5 var(--ui, system-ui); }
.zn-prefs select { color: #272737; background: #fffcf7; border: 1px solid #c5baa7; border-radius: 3px; min-height: 38px; padding: 4px 8px; font: 1rem/1.4 var(--ui, system-ui); }
.zn-empty { display:grid; justify-items:center; gap: 9px; padding: 28px 16px; border: 1px dashed #c8bba8; border-radius: 4px; text-align:center; color: #645949; }
.zn-empty p, .zn-warning, .zn-dialog p { margin: 0; font: 1rem/1.75 var(--ui, system-ui); }
.zn-warning { color:#834927; margin-bottom: 12px; }
.zn-cards { display:grid; gap: 22px; }
.zn-dialog { margin: auto; padding: 0; width: min(560px, calc(100% - 28px)); max-height: min(85vh, 740px); max-height: min(85dvh, 740px); color: #222736; background:#fcf9f2; border: 1px solid #c6bca8; border-radius: 7px; }
.zn-dialog::backdrop { background: rgba(17,18,30,.56); }
.zn-dialog-body { padding: clamp(18px,4vw,28px); }
.zn-dialog header { display:flex; align-items:center; justify-content:space-between; gap: 15px; margin-bottom: 10px; }
.zn-dialog header h3 { font: 700 1.45rem/1.4 var(--serif, serif); }
.zn-dialog header button { display:grid; place-items:center; width:40px; height:40px; background:transparent; border:1px solid var(--nb-rule); border-radius:4px; cursor:pointer; }
.zn-preview-label { display:block; margin-top:14px; color: var(--nb-gold); font: 600 .9rem/1.5 var(--ui, system-ui); }
.zn-dialog textarea { width: 100%; min-width: 0; border: 1px solid #c9bda9; background: #fffdfa; border-radius: 4px; margin: 5px 0 12px; padding: 10px 12px; color: #363334; font: .95rem/1.6 ui-monospace, monospace; resize: vertical; }
.zn-export-actions { flex-wrap:wrap; gap:8px; }
.zn-export-actions button:first-child { color:#fffaf0; background:#222538; }
.zn-dialog footer { margin-top: 18px; padding-top: 13px; border-top: 1px solid var(--nb-rule); color: #645f54; font: .88rem/1.65 var(--ui, system-ui); }
.zn-dialog .zn-copy-status { margin-top: 8px; font-size: .9rem; color: #435b41; }
@media(max-width: 640px) {
  .zn-index { grid-template-columns:repeat(4,minmax(0,1fr)); }
  .zn-toolbar button, .zn-empty button, .zn-export-actions button { min-height: 44px; padding-inline: 9px; }
  .zn-cards { gap: 15px; }
  .zn-prefs { align-items: flex-start; }
  .zn-dialog textarea { font-size: 1rem; }
}
</style>
