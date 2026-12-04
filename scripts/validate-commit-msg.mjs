import { readFileSync } from 'node:fs'

const messageFile = process.argv[2]
const types = ['feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'build', 'ci', 'chore', 'revert']
const pattern = /^(?:feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(?:\([a-z0-9._/-]+\))?!?: (\S(?:.*\S)?)$/u

// Heuristic only: common simplified characters, not a complete language classifier.
const simplifiedCharacters = /[这们为与从将过还发现变证测试结实应关开闭处节类样统经认请选项进远运说语话读写码库图标录页线连网设权义务层须验数传输执调显隐错误导仅无复点击动风险区围产总计载体简汉优资档]/u

try {
  if (!messageFile) throw new Error('缺少 Git commit message 檔案路徑。')

  // Validate the subject only; multiline bodies and BREAKING CHANGE trailers are allowed.
  const subject = readFileSync(messageFile, 'utf8').split(/\r?\n/, 1)[0].trimEnd()
  const match = pattern.exec(subject)
  if (!match) {
    throw new Error([
      '提交訊息不符合 Conventional Commits 規範。',
      '格式：type(scope)!: subject（scope 與 ! 可省略）',
      '允許的 type：' + types.join(', '),
      '範例：fix(router): 修正月份頁路由',
    ].join('\n'))
  }

  const description = match[1]
    .replace(/`[^`\n]*`/g, '')
    .replace(/https?:\/\/\S+/g, '')
  if (!/\p{Script=Han}/u.test(description)) {
    throw new Error('提交主旨須使用臺灣繁體中文撰寫，可保留英文技術名詞。')
  }
  const simplified = description.match(simplifiedCharacters)
  if (simplified) {
    throw new Error('提交主旨含有疑似簡體字「' + simplified[0] + '」，請改用繁體中文。')
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
