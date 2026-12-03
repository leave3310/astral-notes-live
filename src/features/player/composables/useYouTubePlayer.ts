import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Ref } from 'vue'
import type { CatalogItem } from '@/shared/types/content'
import { loadYouTubeApi, type YouTubePlayerInstance } from '@/shared/utils/playback'

export function useYouTubePlayer(
  show: () => CatalogItem,
  well: Ref<HTMLElement | null>,
  frame: Ref<HTMLIFrameElement | null>,
) {
  const stamp = ref(0)
  const label = ref('')
  const frameUrl = ref('')
  const active = ref(false)
  const playing = ref(false)
  const inView = ref(true)
  const blocked = ref(false)
  const hint = ref('')

  const floating = computed(() => active.value && playing.value && !inView.value && !blocked.value)

  let observer: IntersectionObserver | undefined
  let video: YouTubePlayerInstance | undefined
  let generation = 0
  let ready = false
  let manualTimer = 0
  let frameStart = 0

  function embedUrl(start: number): string {
    const query = new URLSearchParams({
      autoplay: '1',
      enablejsapi: '1',
      origin: window.location.origin,
      start: String(start),
      playsinline: '1',
      hl: 'zh-TW',
      rel: '0',
    })
    return `https://www.youtube.com/embed/${show().id}?${query}`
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
    window.clearTimeout(manualTimer)
    manualTimer = window.setTimeout(manualPlayback, 7000)
  }

  function showFallback() {
    window.clearTimeout(manualTimer)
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
            if (event.data === api.PlayerState.BUFFERING) return
            playing.value = event.data === api.PlayerState.PLAYING
            if (playing.value) {
              window.clearTimeout(manualTimer)
              hint.value = ''
            }
          },
          onAutoplayBlocked() {
            if (current === generation) manualPlayback()
          },
          onError() {
            if (current === generation) showFallback()
          },
        },
      })
    } catch {
      if (current === generation) manualPlayback()
    }
  }

  function seek(start: number, title: string): boolean {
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

  function closeMini() {
    video?.pauseVideo()
    playing.value = false
  }

  function onPolicyViolation(event: SecurityPolicyViolationEvent) {
    if (
      active.value &&
      ['frame-src', 'child-src'].includes(event.effectiveDirective) &&
      /^https:\/\/www\.youtube\.com(?:\/|$)/.test(event.blockedURI)
    ) {
      showFallback()
    }
  }

  function resetPlayer() {
    generation++
    window.clearTimeout(manualTimer)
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

  watch(() => show().id, resetPlayer)

  onMounted(() => {
    document.addEventListener('securitypolicyviolation', onPolicyViolation)
    if ('IntersectionObserver' in window && well.value) {
      observer = new IntersectionObserver(
        ([entry]) => {
          inView.value = entry.isIntersecting
        },
        { threshold: 0 },
      )
      observer.observe(well.value)
    }
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    document.removeEventListener('securitypolicyviolation', onPolicyViolation)
    resetPlayer()
  })

  return {
    stamp,
    label,
    frameUrl,
    active,
    playing,
    blocked,
    hint,
    floating,
    seek,
    backToPlayer,
    closeMini,
  }
}
