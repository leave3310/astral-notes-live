<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useHead } from '@unhead/vue'
import { ArrowUpRight } from 'lucide-vue-next'
import { watchUrl } from './format.js'
import ChapterNav from './components/ChapterNav.vue'
import EpisodeHero from './components/EpisodeHero.vue'
import NotePoints from './components/NotePoints.vue'

const props = defineProps({ show: { type: Object, required: true }, edition: { type: Object, required: true } })
const router = useRouter()
const groups = computed(() => props.edition.groups)
const signGroups = computed(() => groups.value.filter(group => group.children.length))
const active = ref(groups.value[0].start)
const size = ref(1)
const sizes = [1, 1.125, 1.25, 1.375, 1.5]
const reader = ref(null)
let frame = 0

useHead(() => ({ title: props.show.headline + '｜星象手記', meta: [{ name: 'description', content: props.show.subtitle }] }))

function resize(step) {
  size.value = Math.min(sizes.length - 1, Math.max(0, size.value + step))
  try { localStorage.setItem('astral:font', String(size.value)) } catch { /* 瀏覽器可停用儲存 */ }
}
async function choose(start) {
  await router.push({ path: props.show.path, hash: '#chapter-' + start })
  const el = document.getElementById('chapter-' + start)
  el?.scrollIntoView({ block: 'start' })
  el?.focus({ preventScroll: true })
  active.value = start
}
function updateActive() {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    const headers = reader.value?.querySelectorAll('[data-chapter]')
    if (!headers?.length) return
    const cutoff = parseFloat(getComputedStyle(headers[0]).scrollMarginTop) + 12
    let current = Number(headers[0].dataset.chapter)
    for (const heading of headers) {
      if (heading.getBoundingClientRect().top > cutoff) break
      current = Number(heading.dataset.chapter)
    }
    active.value = current
  })
}
onMounted(() => {
  try {
    const saved = localStorage.getItem('astral:font')
    if (saved !== null && /^[0-4]$/.test(saved)) size.value = Number(saved)
  } catch { /* 使用預設字級 */ }
  window.addEventListener('scroll', updateActive, { passive: true })
  updateActive()
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateActive)
  cancelAnimationFrame(frame)
})
</script>
<template>
  <EpisodeHero :show="show" :has-index="!!signGroups.length" />
  <div class="reading-grid grid items-start">
    <ChapterNav :groups="groups" :path="show.path" :active="active" @choose="choose" />
    <article ref="reader" class="reader surface min-w-0" :style="{ '--reading-size': sizes[size] + 'rem' }">
      <div class="article-tools spread">
        <span>{{ show.channel }} · 直播重點整理</span>
        <div class="flex gap-1.5" role="group" aria-label="文章字級">
          <button class="font-button" aria-label="縮小字級" :disabled="size === 0" @click="resize(-1)">A<sup>−</sup></button>
          <button class="font-button" aria-label="放大字級" :disabled="size === sizes.length - 1" @click="resize(1)">A<sup>+</sup></button>
        </div>
      </div>
      <div v-for="(group, index) in groups" :key="group.start" class="editorial-section">
        <div v-if="group === signGroups[0]" id="sign-index" class="sign-index">
          <h2>找到你的星座</h2>
          <p>可以對照太陽與上升星座閱讀。</p>
          <div class="sign-table">
            <div v-for="family in signGroups" :key="family.start" class="sign-line">
              <div class="family-focus"><strong>{{ family.title.replace('星座', '') }}</strong><small>{{ family.focus }}</small></div>
              <RouterLink v-for="sign in family.children" :key="sign.start" :to="{ path: show.path, hash: '#chapter-' + sign.start }">{{ sign.title }}</RouterLink>
            </div>
          </div>
        </div>
        <section class="notes-section" :class="{ 'first-section': index === 0, 'family-section': group.children.length, 'calendar-section': group.layout === 'calendar' }">
          <header :id="'chapter-' + group.start" :data-chapter="group.start" class="section-anchor" tabindex="-1">
            <p class="section-label">{{ group.title }}</p>
            <h2>{{ group.headline }}</h2>
          </header>
          <p class="section-intro">{{ group.intro }}</p>
          <NotePoints :points="group.points" :video-id="show.id" />
          <section v-for="sign in group.children" :key="sign.start" class="sign-note">
            <header :id="'chapter-' + sign.start" :data-chapter="sign.start" class="section-anchor" tabindex="-1">
              <h3>{{ sign.title }}<span>{{ sign.headline }}</span></h3>
            </header>
            <NotePoints :points="sign.points" :video-id="show.id" />
            <RouterLink class="back-index" :to="{ path: show.path, hash: '#sign-index' }">回星座索引 ↑</RouterLink>
          </section>
        </section>
      </div>
      <footer class="source-note">原片來源 · {{ show.channel }}<br><a :href="watchUrl(show.id)" target="_blank" rel="noopener noreferrer">《{{ show.title }}》<ArrowUpRight :size="15" aria-hidden="true" /></a></footer>
    </article>
  </div>
</template>
