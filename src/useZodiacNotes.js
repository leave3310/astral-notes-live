import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { clock, watchUrl } from './format.js'

const storagePrefix = 'astral-notes:v1:'
const signPreferenceKey = type => storagePrefix + type
const noteKey = (id, slug) => storagePrefix + 'episode:' + id + ':' + slug

export function useZodiacNotes(props) {
  const notes = ref({})
  const sun = ref('')
  const rising = ref('')
  const storageIssue = ref(false)
  let ready = false

  function load() {
    if (!ready) return
    try {
      sun.value = localStorage.getItem(signPreferenceKey('sun')) || ''
      rising.value = localStorage.getItem(signPreferenceKey('rising')) || ''
      notes.value = Object.fromEntries(props.signs.map(sign => [
        sign.slug,
        localStorage.getItem(noteKey(props.show.id, sign.slug)) || '',
      ]))
      storageIssue.value = false
    } catch {
      storageIssue.value = true
    }
  }

  function persist(key, value) {
    try {
      if (value) localStorage.setItem(key, value)
      else localStorage.removeItem(key)
    } catch {
      storageIssue.value = true
    }
  }

  function setNote(slug, value) {
    notes.value[slug] = value
    persist(noteKey(props.show.id, slug), value)
  }

  function setSign(type, slug) {
    const preference = type === 'sun' ? sun : rising
    preference.value = slug
    persist(signPreferenceKey(type), slug)
  }

  function sync(event) {
    if (event.key === null) return load()
    if (event.key === signPreferenceKey('sun')) sun.value = event.newValue || ''
    else if (event.key === signPreferenceKey('rising')) rising.value = event.newValue || ''
    else {
      const sign = props.signs.find(item => event.key === noteKey(props.show.id, item.slug))
      if (sign) notes.value[sign.slug] = event.newValue || ''
    }
  }

  onMounted(() => {
    ready = true
    load()
    window.addEventListener('storage', sync)
  })
  watch(() => props.show.id, load)
  onBeforeUnmount(() => {
    if (ready) window.removeEventListener('storage', sync)
  })

  const personal = computed(() => props.signs.filter(sign => sign.slug === sun.value || sign.slug === rising.value))
  const annotated = computed(() => props.signs.filter(sign => notes.value[sign.slug]?.trim()))
  const chosen = computed(() => props.signs.filter(sign => personal.value.includes(sign) || annotated.value.includes(sign)))

  const markdown = computed(() => {
    const { month, headline, id } = props.show
    const lines = ['# ' + month + ' 星象手記', '', headline, '', '[原始直播](' + watchUrl(id) + ')']
    for (const sign of chosen.value) {
      const roles = [sun.value === sign.slug && '太陽', rising.value === sign.slug && '上升'].filter(Boolean)
      const roleLabel = roles.length ? '（' + roles.join('、') + '）' : ''
      lines.push('', '## ' + sign.name + roleLabel, '', sign.headline, '', '從 [' + clock(sign.start) + '](' + watchUrl(id, sign.start) + ') 聽本段。')
      for (const [heading, points] of [['可把握', sign.opportunity], ['要留意', sign.caution], ['生活面向', sign.topics]]) {
        if (!points.length) continue
        lines.push('', '### ' + heading, '')
        for (const point of points) lines.push('- **' + point.title + '**　' + point.body + ' [' + clock(point.start) + '](' + watchUrl(id, point.start) + ')')
      }
      if (sign.advice) lines.push('', '### 本月提醒', '', sign.advice)
      if (notes.value[sign.slug]?.trim()) lines.push('', '### 我的筆記', '', notes.value[sign.slug].trim())
    }
    return lines.join('\n') + '\n'
  })

  return { notes, sun, rising, storageIssue, personal, annotated, chosen, markdown, setNote, setSign }
}
