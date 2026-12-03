import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

const templatePath = new URL('../.github/pull_request_template.md', import.meta.url)

// A conservative heuristic, not a complete zh-TW language classifier.
function requireTraditionalChinese(value, label) {
  const prose = value
    .replace(/^[ \t]*(```|~~~)[^\n]*\n[\s\S]*?^[ \t]*\1[ \t]*$/gm, '')
    .replace(/`[^`\n]*`/g, '')
    .replace(/!?\[[^\]]*\]\([^)]+\)/g, (link) => link.slice(0, link.indexOf(']') + 1))
    .replace(/https?:\/\/\S+/g, '')
  if (!/\p{Script=Han}/u.test(prose)) {
    throw new Error(label + '須包含繁體中文說明。')
  }
  const simplified = prose.match(/[这们为与从将过还发现变证测试结实应关开闭处节类样统经认请选项进远运说语话读写码库图标录档页线连网设权义务层须验数传输执调显隐错误导仅无复点击动风险区围产总计载体简汉]/u)
  if (simplified) throw new Error(label + '含有疑似簡體字「' + simplified[0] + '」，請改用繁體中文。')
}

function validateBody(raw) {
  const body = raw.replace(/\r\n/g, '\n').replace(/<!--[\s\S]*?-->/g, '').trim()
  const headings = [...body.matchAll(/^##[ \t]+(.+?)[ \t]*$/gm)]
  const expected = ['異動摘要', '驗證證據', '合併風險']
  if (headings.length !== expected.length || headings.some((heading, i) => heading[1] !== expected[i]) || headings[0].index !== 0) {
    throw new Error('請依序使用：異動摘要、驗證證據、合併風險。')
  }
  const sections = headings.map((heading, i) => body.slice(heading.index + heading[0].length, headings[i + 1]?.index ?? body.length).trim())
  requireTraditionalChinese(sections[0], '異動摘要')
  const evidence = sections[1].match(/^-[ \t]+\*\*修改前：\*\*([\s\S]*?)^-[ \t]+\*\*修改後：\*\*([\s\S]*)$/m)
  if (!evidence || !evidence[1].trim() || !evidence[2].trim()) {
    throw new Error('驗證證據須填寫修改前及修改後；無法驗證時請說明原因。')
  }
  requireTraditionalChinese(evidence[1], '修改前')
  requireTraditionalChinese(evidence[2], '修改後')
  const danger = sections[2].match(/^\*\*可逆性：\*\*[ \t]*(one-way|two-way)\b([\s\S]*?)^\*\*影響範圍：\*\*([\s\S]*)$/mi)
  if (!danger || !danger[3].trim()) throw new Error('合併風險須填寫可逆性（one-way 或 two-way）與影響範圍。')
  requireTraditionalChinese(danger[2], '可逆性說明')
  requireTraditionalChinese(danger[3], '影響範圍')
  return body
}

function main() {
  const { values } = parseArgs({
    options: {
      template: { type: 'boolean' },
      check: { type: 'boolean' },
      title: { type: 'string' },
      'body-file': { type: 'string' },
      draft: { type: 'boolean' },
    },
    strict: true,
    allowPositionals: false,
  })
  if (values.template) {
    if (values.check || values.title || values['body-file'] || values.draft) {
      throw new Error('--template cannot be combined with other options.')
    }
    process.stdout.write(readFileSync(templatePath, 'utf8'))
    return
  }
  if (!values['body-file']) {
    throw new Error('Provide --body-file PATH. Generate a starting point with npm run --silent pr -- --template.')
  }
  const body = validateBody(readFileSync(values['body-file'], 'utf8'))
  if (!values.title?.trim()) throw new Error('請提供 --title。')
  requireTraditionalChinese(values.title, 'PR 標題')
  if (values.check) {
    console.log('PR 標題與內文驗證通過。')
    return
  }
  const branch = spawnSync('git', ['branch', '--show-current'], { encoding: 'utf8' })
  if (branch.error) throw branch.error
  if (branch.status !== 0 || !branch.stdout.trim() || branch.stdout.trim() === 'main') {
    throw new Error('Create and push a feature branch before publishing a PR.')
  }
  const args = ['pr', 'create', '--base', 'main', '--head', branch.stdout.trim(), '--title', values.title.trim(), '--body-file', '-']
  if (values.draft) args.push('--draft')
  const result = spawnSync('gh', args, { input: body + '\n', stdio: ['pipe', 'inherit', 'inherit'] })
  if (result.error) throw result.error
  if (result.status !== 0) process.exitCode = result.status ?? 1
}

try {
  main()
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
