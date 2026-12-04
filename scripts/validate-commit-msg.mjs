import { readFileSync } from 'node:fs'

const messageFile = process.argv[2]
const types = ['feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'build', 'ci', 'chore', 'revert']
const pattern = /^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([a-z0-9._/-]+\))?!?: \S(?:.*\S)?$/u

try {
  if (!messageFile) throw new Error('缺少 Git commit message 檔案路徑。')

  // Validate the subject only; multiline bodies and BREAKING CHANGE trailers are allowed.
  const subject = readFileSync(messageFile, 'utf8').split(/\r?\n/, 1)[0].trimEnd()
  if (!pattern.test(subject)) {
    throw new Error([
      '提交訊息不符合 Conventional Commits 規範。',
      '格式：type(scope)!: subject（scope 與 ! 可省略）',
      '允許的 type：' + types.join(', '),
      '範例：fix(router): 修正月份頁路由',
    ].join('\n'))
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
