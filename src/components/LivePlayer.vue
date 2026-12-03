<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ExternalLink, Headphones, Maximize2, Play, X } from 'lucide-vue-next'
import { clock, watchUrl } from '../format.js'
import { loadYouTubeApi, ordinaryClick } from '../playback.js'
import TimeLink from './TimeLink.vue'

const props = defineProps({
  show: { type: Object, required: true },
  chapters: { type: Array, default: () => [] },
})
const well = ref(null)
const frame = ref(null)
const stamp = ref(0)
const label = ref('')
const frameUrl = ref('')
const active = ref(false)
const playing = ref(false)
const inView = ref(true)
const blocked = ref(false)
const hint = ref('')
const floating = computed(() => active.value && playing.value && !inView.value && !blocked.value)
const signHeading = /^(?:牡羊|金牛|雙子|巨蟹|獅子|處女|天秤|天蠍|射手|摩羯|魔羯|水瓶|雙魚)座$/
const jumps = computed(() => props.chapters.filter(chapter => !signHeading.test(chapter.title)))
let observer
let video
let generation = 0
let ready = false
let manualTimer = 0
let frameStart = 0

function embedUrl(start) {
  const query = new URLSearchParams({
    autoplay: '1', enablejsapi: '1', origin: window.location.origin,
    start: String(start), playsinline: '1', hl: 'zh-TW', rel: '0',
  })
  return 'https://www.youtube.com/embed/' + props.show.id + '?' + query
}

function backToPlayer() {
  well.value?.scrollIntoView({ behavior: 'instant', block: 'center' })
  well.value?.focus({ preventScroll: true })
}
function manualPlayback() {
  if (!active.value || playing.value || blocked.value) return
  hint.value = '可點影片播放，或在 YouTube 開啟這一段。'
  if (!inView.value) backToPlayer()
}
function scheduleManualPlayback() {
  clearTimeout(manualTimer)
  manualTimer = window.setTimeout(manualPlayback, 7000)
}
function showFallback() {
  clearTimeout(manualTimer)
  blocked.value = true
  playing.value = false
  hint.value = '這部影片目前無法在站內播放。'
  if (!inView.value) backToPlayer()
}

async function attachPlayer() {
  const current = generation
  await nextTick()
  try {
    const api = await loadYouTubeApi()
    if (generation !== current || !frame.value || blocked.value) return
    video = new api.Player(frame.value, {
      events: {
        onReady(event) {
          if (current !== generation) return
          ready = true
          if (frameStart !== stamp.value) event.target.seekTo(stamp.value, true)
          event.target.playVideo()
        },
        onStateChange(event) {
          if (current !== generation || blocked.value) return
          // 緩衝期間沿用既有畫面位置，避免小窗短暫跳回頁首。
          if (event.data === api.PlayerState.BUFFERING) return
          playing.value = event.data === api.PlayerState.PLAYING
          if (playing.value) {
            clearTimeout(manualTimer)
            hint.value = ''
          }
        },
        onAutoplayBlocked() { if (current === generation) manualPlayback() },
        onError() { if (current === generation) showFallback() },
      },
    })
  } catch {
    // 瀏覽器可能只准許 iframe。保留原生控制列與含秒數的 YouTube 連結。
    if (current === generation) manualPlayback()
  }
}

function seek(start, title) {
  stamp.value = start
  label.value = title
  if (blocked.value) return false
  hint.value = ''
  scheduleManualPlayback()
  if (ready && video) {
    try {
      video.seekTo(start, true)
      video.playVideo()
      return true
    } catch {
      showFallback()
      return false
    }
  }
  // 等待 API 就緒時仍以網址直接定位；較新的點選永遠優先。
  if (!video) {
    frameStart = start
    frameUrl.value = embedUrl(start)
  }
  if (!active.value) {
    active.value = true
    attachPlayer()
  }
  return true
}
defineExpose({ seek })

function openCover(event) {
  if (ordinaryClick(event) && seek(stamp.value, label.value || props.show.title)) event.preventDefault()
}
function closeMini() {
  video?.pauseVideo()
  playing.value = false
}
function onPolicyViolation(event) {
  if (active.value && ['frame-src', 'child-src'].includes(event.effectiveDirective)
    && /^https:\/\/www\.youtube\.com(?:\/|$)/.test(event.blockedURI)) showFallback()
}
function resetPlayer() {
  generation++
  clearTimeout(manualTimer)
  video?.destroy()
  video = undefined
  ready = false
  active.value = false
  playing.value = false
  blocked.value = false
  stamp.value = 0
  frameStart = 0
  frameUrl.value = ''
  label.value = ''
  hint.value = ''
}
watch(() => props.show.id, resetPlayer)
onMounted(() => {
  document.addEventListener('securitypolicyviolation', onPolicyViolation)
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(([entry]) => { inView.value = entry.isIntersecting }, { threshold: 0 })
    observer.observe(well.value)
  }
})
onBeforeUnmount(() => {
  observer?.disconnect()
  document.removeEventListener('securitypolicyviolation', onPolicyViolation)
  resetPlayer()
})
</script>

<template>
  <div class="broadcast-layout">
    <div class="screen-column">
      <div ref="well" class="broadcast-well" tabindex="-1">
        <div v-if="floating" class="broadcast-placeholder">
          <Headphones :size="24" aria-hidden="true" />
          <span>小窗播放中</span>
          <button type="button" @click="backToPlayer">回到播放器</button>
        </div>
        <div class="broadcast-screen" :class="{ 'is-floating': floating }">
          <div v-if="floating" class="mini-controls">
            <span>{{ label || show.title }}</span>
            <button type="button" aria-label="回到播放器" title="回到播放器" @click="backToPlayer"><Maximize2 :size="16" /></button>
            <button type="button" aria-label="關閉小窗並暫停" title="關閉小窗並暫停" @click="closeMini"><X :size="18" /></button>
          </div>
          <a v-if="!active" class="broadcast-cover" :href="watchUrl(show.id, stamp)" target="_blank"
            rel="noopener noreferrer" :aria-label="'播放原片，' + show.title" @click="openCover">
            <span class="cover-play"><Play :size="23" fill="currentColor" aria-hidden="true" /></span>
            <span class="cover-title">{{ show.title }}</span>
          </a>
          <iframe v-else v-show="!blocked" ref="frame" class="broadcast-frame" :title="show.title"
            :src="frameUrl" referrerpolicy="strict-origin-when-cross-origin"
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>
          <div v-if="blocked" class="broadcast-offsite" role="status">
            <span>{{ hint }}</span>
            <a :href="watchUrl(show.id, stamp)" target="_blank" rel="noopener noreferrer"><Play :size="13" fill="currentColor" aria-hidden="true" />從 {{ clock(stamp) }} 在 YouTube 播放</a>
          </div>
        </div>
      </div>
      <div class="broadcast-caption">
        <span aria-live="polite">{{ active ? (hint || ('已選段落　' + clock(stamp) + '　' + label)) : '點選時間戳，即可在本頁聆聽對應段落。' }}</span>
        <a :href="watchUrl(show.id, stamp)" target="_blank" rel="noopener noreferrer">在 YouTube 觀看<ExternalLink :size="13" aria-hidden="true" /></a>
      </div>
    </div>
    <nav v-if="jumps.length" class="broadcast-jumps" aria-label="段落捷徑">
      <h3>段落捷徑</h3>
      <ul>
        <li v-for="chapter in jumps" :key="chapter.start" :class="{ selected: active && chapter.start === stamp }">
          <TimeLink :show="show" :start="chapter.start" :label="chapter.title"><span class="jump-title">{{ chapter.title }}</span></TimeLink>
        </li>
      </ul>
    </nav>
  </div>
</template>

<style scoped>
.broadcast-layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(13rem, 26%); gap: clamp(18px, 2vw, 32px); align-items: start; }
.screen-column { min-width: 0; }
.broadcast-well { position: relative; min-height: 200px; aspect-ratio: 16 / 9; background: #161a30; border-radius: 7px; }
.broadcast-well:focus-visible, .broadcast-layout :focus-visible { outline: 2px solid #927038; outline-offset: 3px; }
.broadcast-screen { position: absolute; inset: 0; display: flex; flex-direction: column; overflow: hidden; background: #111427; color: #faf7f0; border-radius: inherit; }
.broadcast-screen.is-floating { position: fixed; inset: auto max(16px, env(safe-area-inset-right)) max(15px, env(safe-area-inset-bottom)) auto; width: min(356px, calc(100vw - 32px)); z-index: 85; border: 1px solid #94835f; border-radius: 7px; box-shadow: 0 9px 35px #14182744; }
.broadcast-frame { display: block; flex: 1; width: 100%; height: 100%; min-height: 200px; border: 0; }
.is-floating .broadcast-frame { flex: none; aspect-ratio: 16/9; height: auto; }
.broadcast-placeholder, .broadcast-offsite, .broadcast-cover { display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; min-height: 200px; flex-direction: column; gap: 13px; color: #faf7f0; font-family: inherit; }
.broadcast-cover { position: relative; background: #161a30 url('/lunar-atlas.webp') 75% center / cover no-repeat; color: white; text-decoration: none; }
.cover-play { display: grid; place-items: center; width: 62px; height: 62px; border-radius: 50%; border: 1px solid #ede6d8; color: #20263b; background: #f6eedf; }
.broadcast-cover:hover .cover-play { background: white; transform: scale(1.04); }
.cover-play svg { margin-left: 3px; }
.cover-title { max-width: calc(100% - 24px); color: #fff; font-size: clamp(.9rem, 1.6vw, 1.15rem); font-weight: 600; letter-spacing: .045em; text-align: center; padding: 2px 10px; background: #161a30c9; border-radius: 2px; }
.broadcast-offsite a, .broadcast-placeholder button { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 6px 14px; background: #f5eddb; border: 1px solid #b19971; border-radius: 4px; color: #26283c; font: inherit; text-decoration: none; cursor: pointer; }
.mini-controls { display: flex; flex: none; align-items: center; min-height: 38px; padding-left: 11px; background: #161a30; font: 500 .84rem/1.4 system-ui, sans-serif; }
.mini-controls span { flex: 1; min-width: 0; text-overflow: ellipsis; overflow: hidden; white-space: nowrap; }
.mini-controls button { display: grid; place-items: center; width: 40px; height: 38px; border: none; background: none; color: inherit; cursor: pointer; }
.broadcast-caption { display: flex; align-items: baseline; justify-content: space-between; gap: 4px 12px; flex-wrap: wrap; padding-top: 9px; color: #645e53; font: .84rem/1.6 system-ui, sans-serif; }
.broadcast-caption a { display: inline-flex; align-items: center; gap: 4px; color: #795d30; text-decoration: underline; text-underline-offset: 3px; }
.broadcast-jumps h3 { margin: 0; border-bottom: 1px solid #bba98d; padding-bottom: 8px; color: #373139; font-size: 1.1rem; }
.broadcast-jumps ul { list-style: none; padding: 0; margin: 0; }
.broadcast-jumps li { border-bottom: 1px solid #d7d0c1; }
.broadcast-jumps li.selected { background: #ede6d7; }
.broadcast-jumps :deep(.time-link) { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 9px; width: 100%; min-height: 39px; padding: 6px 4px; white-space: normal; }
.broadcast-jumps :deep(.time-link svg) { display: none; }
.broadcast-jumps :deep(.time-digits) { grid-row: 1; grid-column: 1; }
.jump-title { grid-row: 1; grid-column: 2; padding: 0 2px; color: #3a3740; font-size: .91rem; line-height: 1.45; }
@media (max-width: 720px) {
  .broadcast-layout { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .broadcast-jumps ul { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 12px; }
  .broadcast-jumps :deep(.time-link) { grid-template-columns: minmax(0, 1fr); align-content: center; min-height: 52px; gap: 3px; }
  .jump-title { grid-row: 2; grid-column: 1; padding: 0; }
  .broadcast-jumps :deep(.time-digits) { font-size: .75rem; }
  .broadcast-screen.is-floating { width: min(260px, calc(100vw - 24px)); right: max(8px, env(safe-area-inset-right)); bottom: max(8px, env(safe-area-inset-bottom)); }
}
</style>
