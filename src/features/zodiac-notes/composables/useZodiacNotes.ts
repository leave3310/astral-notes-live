import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { CatalogItem, SignSummary, ZodiacSlug } from '@/shared/types/content'
import { clock, watchUrl } from '@/shared/utils/format'

const STORAGE_PREFIX = 'astral-notes:v1:'
const signPreferenceKey = (type: 'sun' | 'rising') => `${STORAGE_PREFIX}${type}`
const noteKey = (id: string, slug: ZodiacSlug) => `${STORAGE_PREFIX}episode:${id}:${slug}`

export function useZodiacNotes(props: { show: CatalogItem; signs: SignSummary[] }) {
  const notes = ref<Record<string, string>>({})
  const sun = ref<ZodiacSlug | ''>('')
  const rising = ref<ZodiacSlug | ''>('')
  const storageIssue = ref(false)
  let ready = false

  function load() {
    if (!ready) return
    try {
      sun.value = (localStorage.getItem(signPreferenceKey('sun')) || '') as ZodiacSlug | ''
      rising.value = (localStorage.getItem(signPreferenceKey('rising')) || '') as ZodiacSlug | ''
      notes.value = Object.fromEntries(
        props.signs.map(sign => [
          sign.slug,
          localStorage.getItem(noteKey(props.show.id, sign.slug)) || '',
        ]),
      )
      storageIssue.value = false
    } catch {
      storageIssue.value = true
    }
  }

  function persist(key: string, value: string) {
    try {
      if (value) localStorage.setItem(key, value)
      else localStorage.removeItem(key)
    } catch {
      storageIssue.value = true
    }
  }

  function setNote(slug: ZodiacSlug, value: string) {
    notes.value[slug] = value
    persist(noteKey(props.show.id, slug), value)
  }

  function setSign(type: 'sun' | 'rising', slug: ZodiacSlug | '') {
    const preference = type === 'sun' ? sun : rising
    preference.value = slug
    persist(signPreferenceKey(type), slug)
  }

  function sync(event: StorageEvent) {
    if (event.key === null) return load()
    if (event.key === signPreferenceKey('sun')) {
      sun.value = (event.newValue || '') as ZodiacSlug | ''
    } else if (event.key === signPreferenceKey('rising')) {
      rising.value = (event.newValue || '') as ZodiacSlug | ''
    } else {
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

  const personal = computed(() =>
    props.signs.filter(sign => sign.slug === sun.value || sign.slug === rising.value),
  )
  const annotated = computed(() => props.signs.filter(sign => notes.value[sign.slug]?.trim()))
  const chosen = computed(() =>
    props.signs.filter(sign => personal.value.includes(sign) || annotated.value.includes(sign)),
  )

  const markdown = computed(() => {
    const { month, headline, id } = props.show
    const lines = [`# ${month} 星象手記`, '', headline, '', `[原始直播](${watchUrl(id)})`]
    for (const sign of chosen.value) {
      const roles = [sun.value === sign.slug && '太陽', rising.value === sign.slug && '上升'].filter(Boolean)
      const roleLabel = roles.length ? `（${roles.join('、')}）` : ''
      lines.push(
        '',
        `## ${sign.name}${roleLabel}`,
        '',
        sign.headline,
        '',
        `從 [${clock(sign.start)}](${watchUrl(id, sign.start)}) 聽本段。`,
      )
      const sections: Array<[string, SignSummary['opportunity']]> = [
        ['可把握', sign.opportunity],
        ['要留意', sign.caution],
        ['生活面向', sign.topics],
      ]
      for (const [heading, points] of sections) {
        if (!points.length) continue
        lines.push('', `### ${heading}`, '')
        for (const point of points) {
          lines.push(`- **${point.title}**　${point.body} [${clock(point.start)}](${watchUrl(id, point.start)})`)
        }
      }
      if (sign.advice) lines.push('', '### 本月提醒', '', sign.advice)
      if (notes.value[sign.slug]?.trim()) {
        lines.push('', '### 我的筆記', '', notes.value[sign.slug].trim())
      }
    }
    return `${lines.join('\n')}\n`
  })

  return { notes, sun, rising, storageIssue, personal, annotated, chosen, markdown, setNote, setSign }
}
