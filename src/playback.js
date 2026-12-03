// YouTube 共用一組全域 API。月份切換時仍沿用已載入的 SDK。
let loading

export function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (loading) return loading

  loading = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    const previous = window.onYouTubeIframeAPIReady
    const timeout = window.setTimeout(failed, 10000)
    function cleanup() {
      window.clearTimeout(timeout)
      script.onerror = null
      if (window.onYouTubeIframeAPIReady === ready) window.onYouTubeIframeAPIReady = previous
    }
    function ready() {
      cleanup()
      resolve(window.YT)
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

export function ordinaryClick(event) {
  return !event.defaultPrevented && event.button === 0 && !event.ctrlKey &&
    !event.metaKey && !event.shiftKey && !event.altKey
}
