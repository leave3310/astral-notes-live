import { mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises'
import { basename, join } from 'node:path'

const source = 'content'
const output = 'src/generated'
const catalog = []
const parsed = new Map()

function seconds(stamp) {
  return stamp.split(':').reduce((total, unit) => total * 60 + Number(unit), 0)
}

function readVideo(video) {
  const { id, date, title, channel = '', duration = null } = video
  if (typeof id !== 'string' || !/^[\w-]{11}$/.test(id)) throw new Error('需要有效的 YouTube 影片 ID')
  const calendarDate = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(date) : null
  if (!calendarDate || Number.isNaN(calendarDate.valueOf()) || calendarDate.toISOString().slice(0, 10) !== date) {
    throw new Error('直播日期須為有效的 YYYY-MM-DD')
  }
  if (typeof title !== 'string' || !title.trim() || typeof channel !== 'string') throw new Error('請檢查影片標題與頻道')
  if (duration !== null && (!Number.isSafeInteger(duration) || duration <= 0)) throw new Error('片長須為正整數秒或 null')
  return { id, date, title, channel, duration, path: '/live/' + date.slice(0, 7) + '/' + id + '/' }
}

function checkedTime(time, duration) {
  if (typeof time !== 'string' || !/^\d{2,3}:[0-5]\d:[0-5]\d$/.test(time)) {
    throw new Error('時間戳須為 HH:MM:SS：' + time)
  }
  const start = seconds(time)
  if (duration !== null && start > duration) throw new Error('時間戳超出影片長度：' + time)
  return start
}

function prepareSummary(summary, duration) {
  const headings = new Set()
  function stamp(time) {
    return checkedTime(time, duration)
  }
  function section(item) {
    const start = stamp(item.time)
    if (!item.label || !item.headline || !item.points?.length || headings.has(start)) {
      throw new Error('請檢查章名、內文及重複的章節時間：' + item.time)
    }
    headings.add(start)
    const points = item.points.map(point => {
      if (!point.title || !point.body) throw new Error('整理缺少重點標題或說明：' + point.time)
      return { title: point.title, body: point.body, start: stamp(point.time) }
    })
    return { start, title: item.label, focus: item.focus, layout: item.layout, headline: item.headline, intro: item.intro, points, children: (item.children || []).map(section) }
  }
  if (!summary.headline || !summary.subtitle || !summary.sections?.length) throw new Error('整理缺少主標、導讀或章節')
  return summary.sections.map(section)
}

const files = await readdir(source)
for (const file of files.filter(name => name.endsWith('.summary.json')).sort()) {
  const stem = basename(file, '.summary.json')
  try {
    const video = JSON.parse(await readFile(join(source, stem + '.video.json'), 'utf8'))
    const meta = readVideo(video)
    if (parsed.has(meta.id)) throw new Error('影片 ID 重複：' + meta.id)
    const summary = JSON.parse(await readFile(join(source, file), 'utf8'))
    const groups = prepareSummary(summary, meta.duration)
    parsed.set(meta.id, { groups })
    catalog.push({ ...meta, headline: summary.headline, subtitle: summary.subtitle })
  } catch (error) {
    throw new Error(file + '：' + error.message, { cause: error })
  }
}
if (!catalog.length) throw new Error('content 至少需要一篇 .summary.json 直播整理')
catalog.sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id))
await mkdir(join(output, 'episodes'), { recursive: true })
for (const [id, data] of parsed) {
  await writeFile(join(output, 'episodes', id + '.json'), JSON.stringify(data))
}
for (const name of await readdir(join(output, 'episodes'))) {
  if (/^[\w-]{11}\.json$/.test(name) && !parsed.has(basename(name, '.json'))) {
    await unlink(join(output, 'episodes', name))
  }
}
await writeFile(join(output, 'catalog.json'), JSON.stringify(catalog, null, 2) + '\n')
console.log('已收錄 ' + catalog.length + ' 篇直播整理')
