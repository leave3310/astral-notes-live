<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { List, ChevronDown } from 'lucide-vue-next'
import { clock } from '../format.js'
const props = defineProps({ groups: Array, active: Number, path: String })
const emit = defineEmits(['choose'])
const mobileOpen = ref(false)
const expanded = ref(null)
const nav = ref(null)
watch(() => props.active, active => {
  const group = props.groups.find(g => g.start === active || g.children.some(c => c.start === active))
  if (group?.children.length) expanded.value = group.start
}, { immediate: true })
function choose(event, item) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  if (item.children?.length) expanded.value = item.start
  mobileOpen.value = false
  emit('choose', item.start)
}
function outside(event) {
  if (nav.value && !nav.value.contains(event.target)) mobileOpen.value = false
}
onMounted(() => document.addEventListener('pointerdown', outside))
onBeforeUnmount(() => document.removeEventListener('pointerdown', outside))
</script>
<template>
  <aside ref="nav" class="chapter-nav surface" @keydown.esc="mobileOpen = false">
    <h2 class="chapter-desktop panel-head"><span class="row-center gap-3"><List aria-hidden="true" />章節目錄</span></h2>
    <button class="chapter-toggle spread" aria-controls="chapter-links" :aria-expanded="mobileOpen" @click="mobileOpen = !mobileOpen">
      <span class="row-center gap-3"><List aria-hidden="true" />章節目錄</span><ChevronDown :class="{ rotated: mobileOpen }" aria-hidden="true" />
    </button>
    <nav id="chapter-links" class="chapter-links" :class="{ opened: mobileOpen }" aria-label="章節目錄">
      <ol class="timeline">
        <li v-for="group in groups" :key="group.start">
          <div class="chapter-row" :class="{ selected: active === group.start || group.children.some(c => c.start === active) }">
            <a :href="path + '#chapter-' + group.start" :aria-current="active === group.start ? 'location' : undefined" @click="choose($event, group)">
              <span class="pin" aria-hidden="true"></span><strong>{{ group.title }}</strong><small>{{ clock(group.start) }}</small>
            </a>
            <button v-if="group.children.length" :aria-expanded="expanded === group.start" :aria-label="group.title + '子章節'" @click="expanded = expanded === group.start ? null : group.start"><ChevronDown :class="{ rotated: expanded === group.start }" :size="16" aria-hidden="true" /></button>
          </div>
          <ul v-if="group.children.length && expanded === group.start" class="subchapters">
            <li v-for="child in group.children" :key="child.start">
              <a :href="path + '#chapter-' + child.start" :aria-current="active === child.start ? 'location' : undefined" @click="choose($event, child)">{{ child.title }} <small>{{ clock(child.start) }}</small></a>
            </li>
          </ul>
        </li>
      </ol>
    </nav>
  </aside>
</template>
