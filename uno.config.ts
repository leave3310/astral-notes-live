import { defineConfig, presetWind3 } from 'unocss'

export default defineConfig({
  presets: [presetWind3()],
  theme: {
    colors: {
      paper: {
        DEFAULT: '#faf7f0',
        card: '#fffcf6',
        warm: '#fffaf2',
        soft: '#f2ece0',
        tint: '#f5f0e4',
        muted: '#eee8dc',
        hover: '#eee6d6',
      },
      ink: {
        DEFAULT: '#222736',
        body: '#343948',
        muted: '#525868',
        subtle: '#605e5b',
      },
      navy: {
        DEFAULT: '#161a30',
        bar: '#151927',
        deep: '#101729',
        screen: '#111427',
      },
      gold: {
        DEFAULT: '#927038',
        text: '#765a2c',
        hover: '#4c391b',
        light: '#d6ba84',
        pale: '#edd19c',
        button: '#e9d3ab',
        buttonHover: '#f4e3c5',
        border: '#dcc197',
      },
      line: {
        DEFAULT: '#d7d0c1',
        soft: '#e5dfd1',
        strong: '#c9bdab',
      },
      opportunity: {
        bg: '#eff2e8',
        badge: '#e9efe5',
        border: '#78926f',
        text: '#2f5233',
      },
      caution: {
        bg: '#f7ede3',
        badge: '#f3e8dd',
        border: '#b27d58',
        text: '#7a451c',
      },
    },
    fontFamily: {
      serif: '"Songti TC", "Noto Serif TC", "Source Han Serif TC", "PMingLiU", Georgia, serif',
      sans: '"PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, -apple-system, sans-serif',
      mono: 'ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace',
      glyph: 'Georgia, "Apple Symbols", "Segoe UI Symbol", serif',
    },
  },
  shortcuts: {
    // Layout container & flex helpers
    'shell': 'w-[min(1160px,calc(100%-32px))] sm:w-[min(1160px,calc(100%-clamp(32px,7vw,104px)))] mx-auto',
    'row-center': 'flex items-center',
    'spread': 'flex items-center justify-between',

    // Typography & section headers
    'section-heading': 'm-0 pl-3 border-l-3 border-solid border-gold font-serif font-bold text-ink tracking-[0.02em] leading-[1.35] text-[clamp(1.35rem,2.4vw,1.7rem)]',
    'section-label': 'm-0 font-sans text-[0.82rem] font-semibold tracking-[0.08em] text-gold-text',
    'text-link': 'inline-flex items-center min-h-[44px] text-gold-text underline underline-offset-[0.25em] whitespace-nowrap font-sans text-[0.86rem] font-semibold hover:text-gold-hover transition-colors',

    // Interactive buttons & pills
    'btn-hero-primary': 'inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-[3px] border border-solid border-gold-border bg-gold-button text-[#26212a] font-sans text-[0.94rem] font-semibold hover:bg-gold-buttonHover transition-colors',
    'btn-hero-secondary': 'inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-[3px] border border-solid border-[#887655] bg-navy/65 text-paper font-sans text-[0.94rem] font-semibold hover:text-[#ffe2af] hover:border-gold-border transition-colors',
    'btn-outline': 'inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-[4px] border border-solid border-line bg-paper-warm text-gold-text font-sans text-[0.88rem] font-semibold hover:bg-paper-hover hover:border-gold transition-colors disabled:opacity-65 disabled:cursor-default',
    'btn-dark': 'inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-[4px] border border-solid border-navy bg-navy text-paper font-sans text-[0.9rem] font-semibold hover:bg-navy-bar transition-colors',
    'pill-link': 'inline-flex items-center min-h-[30px] px-2.5 py-0.5 rounded-[2px] border border-solid border-line bg-paper text-ink font-sans text-[0.86rem] tabular-nums hover:border-gold hover:bg-paper-soft hover:text-gold-hover transition-colors',

    // Episode dynamic body typography (respects data-font-size CSS var)
    'ep-body': 'text-[length:var(--ep-body-size,1.03125rem)] leading-[1.78]',

    // Reusable cards & badges
    'surface-card': 'bg-paper-card border border-solid border-line rounded-[6px]',
    'time-chip': 'inline-flex items-center gap-1.5 w-fit min-h-[28px] rounded-[3px] px-1.5 py-0.5 text-gold-text no-underline whitespace-nowrap hover:text-gold-hover hover:bg-paper-hover transition-colors',
    'badge-opportunity': 'shrink-0 px-1.5 py-0.5 rounded-[3px] text-[0.75rem] font-semibold leading-[1.4] bg-opportunity-badge text-opportunity-text',
    'badge-caution': 'shrink-0 px-1.5 py-0.5 rounded-[3px] text-[0.75rem] font-semibold leading-[1.4] bg-caution-badge text-caution-text',
  },
})
