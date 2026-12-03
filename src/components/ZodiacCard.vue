<script setup>
import { ref } from 'vue'
import { Bookmark, Check, ChevronDown, NotebookPen, Plus, Sun, Sunrise } from 'lucide-vue-next'
import TimeLink from './TimeLink.vue'

const props = defineProps({
  sign: { type: Object, required: true },
  show: { type: Object, required: true },
  note: { type: String, default: '' },
  sun: Boolean,
  rising: Boolean,
  storageIssue: Boolean,
})
const emit = defineEmits(['note', 'sign', 'editing'])
const noteBox = ref(null)
const input = ref(null)

function addReminder(reminder) {
  if (!reminder || props.note.split('\n').includes(reminder)) return
  const separator = props.note && !props.note.endsWith('\n') ? '\n' : ''
  emit('note', props.note + separator + reminder)
  noteBox.value.open = true
  input.value?.focus({ preventScroll: true })
}
</script>

<template>
  <article :id="sign.slug" class="zodiac-card" :aria-labelledby="sign.slug + '-heading'">
    <header class="zc-head">
      <div>
        <div class="zc-title-line"><h3 :id="sign.slug + '-heading'">{{ sign.name }}</h3><span class="zc-element">{{ sign.element }}象</span></div>
        <p class="zc-headline">{{ sign.headline }}</p>
      </div>
      <div class="zc-preferences" :aria-label="sign.name + '標記'">
        <button type="button" :aria-pressed="sun" :aria-label="(sun ? '取消' : '設') + sign.name + '為太陽星座'" @click="emit('sign', 'sun', sun ? '' : sign.slug)"><Sun :size="15" aria-hidden="true" />{{ sun ? '我的太陽' : '設為太陽' }}</button>
        <button type="button" :aria-pressed="rising" :aria-label="(rising ? '取消' : '設') + sign.name + '為上升星座'" @click="emit('sign', 'rising', rising ? '' : sign.slug)"><Sunrise :size="15" aria-hidden="true" />{{ rising ? '我的上升' : '設為上升' }}</button>
      </div>
    </header>

    <div class="zc-emphasis">
      <section v-for="group in [{key:'opportunity', title:'可把握的機會'}, {key:'caution', title:'要留意的事'}]" :key="group.key" :class="'zc-' + group.key">
        <h4>{{ group.title }}</h4>
        <div v-for="point in sign[group.key]" :key="point.title" class="zc-point">
          <p><strong>{{ point.title }}</strong></p>
          <p>{{ point.body }} <TimeLink :show="show" :start="point.start" :label="sign.name + '・' + point.title" /></p>
        </div>
      </section>
    </div>
    <dl v-if="sign.topics.length" class="zc-topics">
      <div v-for="point in sign.topics" :key="point.title + point.start">
        <dt>{{ point.title }}</dt><dd>{{ point.body }} <TimeLink :show="show" :start="point.start" :label="sign.name + '・' + point.title" /></dd>
      </div>
    </dl>
    <div v-if="sign.advice" class="zc-advice">
      <strong><Bookmark :size="17" aria-hidden="true" />本月提醒</strong>
      <p>{{ sign.advice }}</p>
    </div>
    <div class="zc-links">
      <span>本段從 <TimeLink :show="show" :start="sign.start" :label="sign.name + '完整段落'" /> 開始</span>
      <RouterLink :to="'/signs/' + sign.slug + '/'">查看{{ sign.name }}歷月筆記</RouterLink>
      <a href="#sign-index">回星座索引</a>
    </div>
    <details ref="noteBox" class="zc-personal">
      <summary><span><NotebookPen :size="17" aria-hidden="true" />我的筆記</span><span class="zc-note-state"><template v-if="note.trim()"><Check :size="14" aria-hidden="true" />已寫筆記</template><ChevronDown :size="16" class="zc-chevron" aria-hidden="true" /></span></summary>
      <div class="zc-note-body">
        <label :for="sign.slug + '-note'">{{ sign.name }}的私人筆記</label>
        <textarea :id="sign.slug + '-note'" ref="input" rows="3" :value="note" placeholder="記下這個月想提醒自己的事…" @input="emit('note', $event.target.value)" @focus="emit('editing', sign.slug)" @blur="emit('editing', '')" />
        <div class="zc-note-actions">
          <button v-if="sign.advice" type="button" :disabled="note.split('\n').includes(sign.advice)" @click="addReminder(sign.advice)"><Plus :size="15" aria-hidden="true" />把本月提醒加入筆記</button>
          <span>{{ storageIssue ? '無法自動儲存，請匯出備份' : '自動儲存在此瀏覽器' }}</span>
        </div>
        <details v-if="sign.opportunity.length || sign.caution.length" class="zc-suggestions">
          <summary>選取卡片中的機會或提醒</summary>
          <ul>
            <li v-for="point in [...sign.opportunity, ...sign.caution]" :key="point.start + point.title">
              <span>{{ point.title }}</span>
              <button type="button" :disabled="note.split('\n').includes(point.title + '　' + point.body)" :aria-label="'把「' + point.title + '」加入筆記'" @click="addReminder(point.title + '　' + point.body)">{{ note.split('\n').includes(point.title + '　' + point.body) ? '已加入' : '加入' }}</button>
            </li>
          </ul>
        </details>
      </div>
    </details>
  </article>
</template>

<style scoped>
.zodiac-card { --rule: var(--nb-rule, #d7d0c1); --gold: var(--nb-gold, #795e32); color: #222736; background: #fffcf6; border: 1px solid var(--rule); border-radius: 6px; padding: clamp(20px, 3.3vw, 38px); scroll-margin-top: var(--anchor-offset, 84px); }
.zc-head, .zc-title-line, .zc-preferences, .zc-links, .zc-note-actions, .zc-personal summary, .zc-personal summary span, .zc-advice strong, .zc-preferences button, .zc-note-actions button { display:flex; align-items:center; }
.zc-head { justify-content: space-between; gap: 18px; align-items: flex-start; }
.zc-title-line { gap: 12px; }
.zc-title-line h3 { color: #161a30; font: 700 clamp(1.58rem, 2.4vw, 2rem)/1.35 var(--serif, serif); margin: 0; }
.zc-element { color: var(--gold); font: 600 .83rem/1.4 var(--ui, system-ui); border-left: 1px solid var(--rule); padding-left: 11px; }
.zc-headline { margin: 7px 0 0; max-width: 42em; color: #443e36; font: 650 1.09rem/1.65 var(--serif, serif); }
.zc-preferences { gap: 6px; flex-shrink: 0; }
.zc-preferences button, .zc-note-actions button { gap: 5px; color: #585344; background: transparent; border: 1px solid var(--rule); padding: 6px 10px; border-radius: 4px; min-height: 36px; white-space: nowrap; cursor: pointer; font: 550 .86rem/1.35 var(--ui, system-ui); }
.zc-preferences button[aria-pressed=true] { color: #4c3919; background: #eee2cb; border-color: #bda679; }
.zc-preferences button:hover, .zc-note-actions button:hover:enabled { border-color: var(--gold); }
.zc-emphasis { margin-top: 22px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.zc-emphasis section { padding: 13px 17px 16px; border-left: 3px solid; }
.zc-emphasis .zc-opportunity { background: #eff2e8; border-color: #78926f; }
.zc-emphasis .zc-caution { background: #f7ede3; border-color: #b27d58; }
.zc-emphasis h4 { margin: 0 0 9px; font: 700 .9rem/1.55 var(--ui, system-ui); color: #435b41; }
.zc-caution h4 { color: #825038; }
.zc-point + .zc-point { margin-top: 13px; }
.zc-point p, .zc-topics dd, .zc-advice p { margin: 0; font: 400 var(--ep-body-size, 1rem)/1.85 var(--ui, system-ui); overflow-wrap: anywhere; }
.zc-point strong { font-weight: 650; }
.zc-topics { margin: 17px 0 0; }
.zc-topics > div { display: grid; grid-template-columns: 5.65em minmax(0,1fr); gap: 15px; border-bottom: 1px solid #e8e1d4; padding: 11px 0; }
.zc-topics dt { font: 650 .94rem/1.8 var(--ui, system-ui); color: #6a5330; }
.zc-advice { padding: 15px 0 0; }
.zc-advice strong { gap: 5px; color: var(--gold); font: 650 .91rem/1.7 var(--ui, system-ui); }
.zc-links { flex-wrap: wrap; justify-content: space-between; gap: 4px 12px; color: #655e53; font: .86rem/1.7 var(--ui, system-ui); padding: 14px 0; }
.zc-links a { color: #6b512b; text-decoration: underline; text-underline-offset: 3px; }
.zc-personal { border-top: 1px solid var(--rule); }
.zc-personal summary { min-height: 44px; justify-content: space-between; color: #383544; cursor: pointer; padding-top: 5px; list-style: none; font: 650 .95rem/1.4 var(--ui, system-ui); }
.zc-personal summary::-webkit-details-marker { display:none; }
.zc-personal summary span { gap: 7px; }
.zc-note-state { color: #665d50; font-size: .82rem; font-weight: 500; }
.zc-personal[open] .zc-chevron { transform: rotate(180deg); }
.zc-note-body label { display: block; font: .88rem/1.5 var(--ui, system-ui); color: #554f47; padding-top: 7px; }
.zc-note-body textarea { display: block; resize: vertical; width: 100%; min-height: 90px; padding: 10px 12px; border: 1px solid #c9bdab; border-radius: 4px; margin-top: 4px; background: #fffefb; color: #222736; font: 1rem/1.65 var(--ui, system-ui); }
.zc-note-body textarea::placeholder { color: #756c60; }
.zc-note-actions { justify-content: space-between; flex-wrap: wrap; gap: 7px; margin-top: 8px; }
.zc-note-actions span { color: #6c6256; font: .8rem/1.5 var(--ui, system-ui); }
.zc-note-actions button:disabled { opacity: .65; cursor: default; }
.zc-suggestions { margin-top: 7px; }
.zc-personal .zc-suggestions summary { display: list-item; list-style: disclosure-closed; font: 550 .88rem/1.5 var(--ui, system-ui); padding: 9px 0; min-height: 36px; color: #6b512b; }
.zc-personal .zc-suggestions[open] summary { list-style-type: disclosure-open; }
.zc-suggestions ul { list-style: none; margin: 0; padding: 0; }
.zc-suggestions li { display: flex; align-items: center; justify-content: space-between; gap: 9px; padding-block: 5px; border-top: 1px solid #e8e1d4; font: .93rem/1.6 var(--ui, system-ui); }
.zc-suggestions button { flex: none; border: 1px solid var(--rule); border-radius: 3px; padding: 5px 8px; color: #664920; background: #fffcf7; font: .85rem/1.5 var(--ui, system-ui); cursor: pointer; }
.zc-suggestions button:disabled { opacity: .66; cursor: default; }
@media(max-width: 760px) {
  .zc-head { flex-wrap:wrap; gap:10px; }
  .zc-preferences button, .zc-note-actions button { min-height: 40px; }
}
@media(max-width: 580px) {
  .zodiac-card { padding: 16px; }
  .zc-emphasis { grid-template-columns: 1fr; gap: 10px; margin-top: 17px; }
  .zc-emphasis section { padding: 11px 13px 13px; }
  .zc-topics > div { grid-template-columns: 1fr; gap: 2px; }
}
</style>
