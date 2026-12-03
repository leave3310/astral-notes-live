export type ZodiacSlug =
  | 'aries'
  | 'taurus'
  | 'gemini'
  | 'cancer'
  | 'leo'
  | 'virgo'
  | 'libra'
  | 'scorpio'
  | 'sagittarius'
  | 'capricorn'
  | 'aquarius'
  | 'pisces'

export type ZodiacElement = '火' | '土' | '風' | '水'

export interface ZodiacMeta {
  slug: ZodiacSlug
  name: string
  element: ZodiacElement
  glyph: string
}

export interface CatalogItem {
  id: string
  date: string
  title: string
  channel: string
  duration: number | null
  path: string
  month: string
  headline: string
  subtitle: string
}

export interface NotePoint {
  title: string
  body: string
  start: number
}

export interface CalendarEvent extends NotePoint {
  date: string
}

export interface SignSummary {
  slug: ZodiacSlug
  name: string
  element: ZodiacElement
  headline: string
  start: number
  opportunity: NotePoint[]
  caution: NotePoint[]
  topics: NotePoint[]
  advice: string
}

export interface ChapterItem {
  title: string
  start: number
}

export interface EpisodeEdition {
  outlook: NotePoint[]
  calendar: CalendarEvent[]
  signs: SignSummary[]
  chapters: ChapterItem[]
}

export interface SignHistoryItem {
  id: string
  sign: SignSummary
}

export type FontSize = 'sm' | 'md' | 'lg'

export type EpisodePlaybackFn = (start: number, label: string) => boolean
