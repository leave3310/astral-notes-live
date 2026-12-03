<script setup lang="ts">
import { ref } from 'vue'
import { Copy, Download, X } from 'lucide-vue-next'
import type { CatalogItem } from '@/shared/types/content'

const props = defineProps<{
  show: CatalogItem
  chosenCount: number
  markdown: string
}>()

const dialog = ref<HTMLDialogElement | null>(null)
const preview = ref<HTMLTextAreaElement | null>(null)
const copyMessage = ref('')

function open() {
  copyMessage.value = ''
  if (dialog.value && !dialog.value.open) {
    dialog.value.showModal()
  }
}

function close() {
  if (dialog.value?.open) {
    dialog.value.close()
  }
}

async function copyMarkdown() {
  try {
    await navigator.clipboard.writeText(props.markdown)
    copyMessage.value = '已複製 Markdown'
  } catch {
    preview.value?.focus()
    preview.value?.select()
    copyMessage.value = '已選取全文，可使用裝置的複製功能。'
  }
}

function downloadMarkdown() {
  const href = URL.createObjectURL(new Blob([props.markdown], { type: 'text/markdown;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = href
  link.download = `星象手記-${props.show.month}-${props.show.id}.md`
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(href), 1500)
}

defineExpose({ open, close })
</script>

<template>
  <dialog
    ref="dialog"
    aria-labelledby="zn-export-title"
    class="m-auto max-h-[min(85dvh,740px)] w-[min(560px,calc(100%-28px))] border border-[#c6bca8] rounded-[7px] border-solid bg-[#fcf9f2] p-0 text-ink"
    @click.self="close"
  >
    <div class="p-[clamp(18px,4vw,28px)]">
      <header class="mb-2.5 flex items-center justify-between gap-4">
        <h3 id="zn-export-title" class="m-0 text-[1.45rem] font-bold leading-[1.4] font-serif">匯出我的筆記</h3>
        <button
          type="button"
          aria-label="關閉匯出"
          class="grid h-10 w-10 cursor-pointer place-items-center border border-line rounded-[4px] border-solid bg-transparent text-ink hover:bg-paper-soft"
          @click="close"
        >
          <X :size="21" aria-hidden="true" />
        </button>
      </header>

      <template v-if="chosenCount">
        <p class="m-0 text-[1rem] leading-[1.75] font-sans">
          本期共收錄 {{ chosenCount }} 個星座，包含你的太陽、上升及寫過筆記的星座。
        </p>
        <label class="mt-3.5 block text-[0.9rem] text-gold-text font-semibold leading-[1.5] font-sans" for="zn-export-preview">
          Markdown 預覽
        </label>
        <textarea
          id="zn-export-preview"
          ref="preview"
          readonly
          :value="markdown"
          rows="9"
          class="my-2 min-w-0 w-full resize-y border border-line-strong rounded-[4px] border-solid bg-[#fffdfa] px-3 py-2.5 text-[0.95rem] text-[#363334] leading-[1.6] font-mono"
        ></textarea>
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" class="btn-dark cursor-pointer" @click="copyMarkdown">
            <Copy :size="16" aria-hidden="true" />
            <span>複製 Markdown</span>
          </button>
          <button type="button" class="btn-outline cursor-pointer" @click="downloadMarkdown">
            <Download :size="16" aria-hidden="true" />
            <span>下載 .md</span>
          </button>
        </div>
        <p v-if="copyMessage" role="status" class="m-0 mt-2 text-[0.9rem] text-[#435b41] font-sans">
          {{ copyMessage }}
        </p>
      </template>

      <p v-else class="m-0 text-[1rem] leading-[1.75] font-sans">
        本期還沒有可匯出的星座。設定太陽、上升，或在任一張星座卡寫下筆記，就可以匯出。
      </p>

      <footer class="mt-4.5 border-t border-line border-solid pt-3.5 text-[0.88rem] text-[#645f54] leading-[1.65] font-sans">
        筆記與星座偏好儲存在這個瀏覽器。換裝置或清除瀏覽資料前，可以先匯出備份。
      </footer>
    </div>
  </dialog>
</template>
