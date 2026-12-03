import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

const templatePath = new URL('../.github/pull_request_template.md', import.meta.url)

function validateBody(raw) {
  const body = raw.replace(/\r\n/g, '\n').replace(/<!--[\s\S]*?-->/g, '').trim()
  const headings = [...body.matchAll(/^##[ \t]+(.+?)[ \t]*$/gm)]
  const expected = ['Summary', 'Evidence', 'Merge Danger']
  if (headings.length !== expected.length || headings.some((heading, i) => heading[1] !== expected[i]) || headings[0].index !== 0) {
    throw new Error('Use exactly these sections in order: Summary, Evidence, Merge Danger.')
  }
  const sections = headings.map((heading, i) => body.slice(heading.index + heading[0].length, headings[i + 1]?.index ?? body.length).trim())
  if (!sections[0]) throw new Error('Summary must not be empty.')
  const evidence = sections[1].match(/^-[ \t]+\*\*Before:\*\*([\s\S]*?)^-[ \t]+\*\*After:\*\*([\s\S]*)$/m)
  if (!evidence || !evidence[1].trim() || !evidence[2].trim()) {
    throw new Error('Evidence requires non-empty Before and After entries. Explain unavailable evidence explicitly.')
  }
  const danger = sections[2].match(/^\*\*Door:\*\*[ \t]*(one-way|two-way)\b([\s\S]*?)^\*\*Blast Radius:\*\*([\s\S]*)$/mi)
  if (!danger || !danger[3].trim()) throw new Error('Merge Danger requires Door (one-way or two-way) and a non-empty Blast Radius.')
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
  if (values.check) {
    console.log('PR body validation passed.')
    return
  }
  if (!values.title?.trim()) throw new Error('Provide a non-empty --title.')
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
