import { mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises'
import { basename, join } from 'node:path'

const zodiac = JSON.parse(await readFile('src/shared/constants/zodiac.data.json', 'utf8'))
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

function prepareSummary(summary, duration, chapterSource) {
  function startOf(time) {
    return checkedTime(time, duration)
  }
  function requiredText(value, field) {
    if (typeof value !== 'string' || !value.trim()) throw new Error('整理缺少' + field)
    return value.trim()
  }
  function point(item) {
    return { title: requiredText(item.title, '重點標題'), body: requiredText(item.body, '重點說明'), start: startOf(item.time) }
  }
  function points(items, kind) {
    if (!Array.isArray(items) || !items.length) throw new Error('整理缺少' + kind)
    return items.map(point)
  }
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(summary.month)) throw new Error('請用 YYYY-MM 指定運勢月份 month')
  requiredText(summary.headline, '主標')
  requiredText(summary.subtitle, '導讀')
  const outlook = points(summary.outlook, '整體星象')
  if (!Array.isArray(summary.calendar) || !summary.calendar.length) throw new Error('整理缺少星象日期')
  const calendar = summary.calendar.map(item => ({ date: requiredText(item.date, '日期'), ...point(item) }))
  if (!Array.isArray(summary.signs) || summary.signs.length !== zodiac.length) throw new Error('整理必須包含十二個不同的星座')
  const sourceSigns = new Map(summary.signs.map(sign => [sign.slug, sign]))
  const signs = zodiac.map(({ slug, name, element }) => {
    const entry = sourceSigns.get(slug)
    if (!entry) throw new Error('整理缺少' + name)
    return {
      slug, name, element, headline: requiredText(entry.headline, name + '關鍵句'), start: startOf(entry.time),
      opportunity: points(entry.opportunity, name + '本月機會'), caution: points(entry.caution, name + '留意事項'),
      topics: points(entry.topics, name + '生活面向'), advice: requiredText(entry.advice, name + '本月建議'),
    }
  })
  const chapters = chapterSource
    ? chapterSource.flatMap(item => [item, ...(item.children || [])]).map(item => ({
        title: requiredText(item.title, '章節名稱'), start: startOf(item.time),
      }))
    : signs.map(sign => ({ title: sign.name, start: sign.start })).sort((a, b) => a.start - b.start)
  if (chapters.some((chapter, i) => i > 0 && chapter.start <= chapters[i - 1].start)) {
    throw new Error('直播章節的時間必須依序遞增')
  }
  return { outlook, calendar, signs, chapters }
}

const files = await readdir(source)
for (const file of files.filter(name => name.endsWith('.summary.json')).sort()) {
  const stem = basename(file, '.summary.json')
  try {
    const video = JSON.parse(await readFile(join(source, stem + '.video.json'), 'utf8'))
    const meta = readVideo(video)
    if (parsed.has(meta.id)) throw new Error('影片 ID 重複：' + meta.id)
    const summary = JSON.parse(await readFile(join(source, file), 'utf8'))
    const chapterFile = stem + '.chapters.json'
    const chapters = files.includes(chapterFile) ? JSON.parse(await readFile(join(source, chapterFile), 'utf8')) : null
    parsed.set(meta.id, prepareSummary(summary, meta.duration, chapters))
    catalog.push({ ...meta, month: summary.month, headline: summary.headline, subtitle: summary.subtitle })
  } catch (error) {
    throw new Error(file + '：' + error.message, { cause: error })
  }
}
if (!catalog.length) throw new Error('content 至少需要一篇 .summary.json 直播整理')
catalog.sort((a, b) => b.month.localeCompare(a.month) || b.date.localeCompare(a.date) || a.id.localeCompare(b.id))
await mkdir(join(output, 'episodes'), { recursive: true })
for (const [id, data] of parsed) {
  await writeFile(join(output, 'episodes', id + '.json'), JSON.stringify(data))
}
for (const name of await readdir(join(output, 'episodes'))) {
  if (/^[\w-]{11}\.json$/.test(name) && !parsed.has(basename(name, '.json'))) {
    await unlink(join(output, 'episodes', name))
  }
}
await mkdir(join(output, 'signs'), { recursive: true })
for (const { slug } of zodiac) {
  const entries = catalog.map(({ id }) => ({ id, sign: parsed.get(id).signs.find(sign => sign.slug === slug) }))
  await writeFile(join(output, 'signs', slug + '.json'), JSON.stringify(entries))
}
await writeFile(join(output, 'catalog.json'), JSON.stringify(catalog, null, 2) + '\n')
console.log('已收錄 ' + catalog.length + ' 篇直播整理')
