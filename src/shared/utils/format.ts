export function clock(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor(seconds / 60) % 60
  return [hours, minutes, seconds % 60]
    .map(n => String(n).padStart(2, '0'))
    .join(':')
}

export function duration(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined) return ''
  if (seconds < 60) return `${seconds} 秒`
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor(seconds / 60) % 60
  return `${hours ? `${hours} 小時 ` : ''}${minutes} 分`
}

export function watchUrl(id: string, start = 0): string {
  return `https://www.youtube.com/watch?v=${id}&t=${start}s`
}

export function monthName(month: string): string {
  const [year, number] = month.split('-')
  return `${year} 年 ${Number(number)} 月`
}

export function monthPath(month: string): string {
  return `/months/${month}/`
}

export function formatDate(date?: string): string {
  return date ? date.replaceAll('-', '.') : ''
}
