import { defineConfig, presetWind3 } from 'unocss'

export default defineConfig({
  presets: [presetWind3()],
  shortcuts: {
    'row-center': 'flex items-center',
    'spread': 'flex items-center justify-between',
    'surface': 'bg-white border border-solid border-[var(--line)] rounded-[var(--radius)]',
    'panel-head': 'spread gap-3 border-b border-solid border-[var(--line)]',
  },
})
