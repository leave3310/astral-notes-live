import rawZodiac from './zodiac.data.json'
import type { ZodiacMeta, ZodiacSlug } from '@/shared/types/content'

export const ZODIAC: readonly ZodiacMeta[] = rawZodiac as ZodiacMeta[]

export const ZODIAC_BY_SLUG = new Map<ZodiacSlug, ZodiacMeta>(
  ZODIAC.map(item => [item.slug, item]),
)

export function glyphText(glyph?: string): string {
  return glyph ? `${glyph}\uFE0E` : ''
}

export function getSignGlyph(slug: ZodiacSlug): string {
  return glyphText(ZODIAC_BY_SLUG.get(slug)?.glyph)
}
