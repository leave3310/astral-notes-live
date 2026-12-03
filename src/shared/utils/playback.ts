export interface YouTubePlayerInstance {
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void
  playVideo: () => void
  pauseVideo: () => void
  destroy: () => void
}

export interface YouTubeNamespace {
  Player: new (
    element: HTMLElement,
    options: {
      events?: {
        onReady?: (event: { target: YouTubePlayerInstance }) => void
        onStateChange?: (event: { data: number }) => void
        onAutoplayBlocked?: () => void
        onError?: () => void
      }
    },
  ) => YouTubePlayerInstance
  PlayerState: {
    PLAYING: number
    BUFFERING: number
  }
}

declare global {
  interface Window {
    YT?: YouTubeNamespace
    onYouTubeIframeAPIReady?: () => void
  }
}

let loading: Promise<YouTubeNamespace> | undefined

export function loadYouTubeApi(): Promise<YouTubeNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (loading) return loading

  loading = new Promise<YouTubeNamespace>((resolve, reject) => {
    const script = document.createElement('script')
    const previous = window.onYouTubeIframeAPIReady
    const timeout = window.setTimeout(failed, 10000)

    function cleanup() {
      window.clearTimeout(timeout)
      script.onerror = null
      if (window.onYouTubeIframeAPIReady === ready) {
        window.onYouTubeIframeAPIReady = previous
      }
    }

    function ready() {
      cleanup()
      if (window.YT) {
        resolve(window.YT)
      } else {
        reject(new Error('無法載入 YouTube 播放控制'))
      }
      previous?.()
    }

    function failed() {
      cleanup()
      script.remove()
      loading = undefined
      reject(new Error('無法載入 YouTube 播放控制'))
    }

    window.onYouTubeIframeAPIReady = ready
    script.src = 'https://www.youtube.com/iframe_api'
    script.async = true
    script.onerror = failed
    document.head.append(script)
  })

  return loading
}

export function ordinaryClick(event: MouseEvent): boolean {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.shiftKey &&
    !event.altKey
  )
}
