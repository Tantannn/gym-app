// Builds the release APK and publishes it as a GitHub Release, which is what the in-app update notice reads.
// Needs: GitHub CLI (`gh`) installed and logged in (`gh auth login`), JAVA_HOME set (see scripts/gradle.mjs).
// Run: npm run release   (bump "version" in package.json first; the tag becomes v<version>)
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const tag = `v${version}`
const shell = process.platform === 'win32'

const run = (cmd, args, { quiet = false } = {}) =>
  spawnSync(cmd, args, { cwd: root, shell, stdio: quiet ? 'pipe' : 'inherit', encoding: 'utf8' })

const fail = (msg) => {
  console.error(`\n${msg}`)
  process.exit(1)
}

if (run('gh', ['--version'], { quiet: true }).status !== 0) fail('GitHub CLI not found. Install it from https://cli.github.com, then run `gh auth login`.')
if (run('gh', ['auth', 'status'], { quiet: true }).status !== 0) fail('Not logged in to GitHub. Run `gh auth login` first.')
if (run('gh', ['release', 'view', tag], { quiet: true }).status === 0) fail(`Release ${tag} already exists. Bump "version" in package.json.`)
if (run('git', ['status', '--porcelain'], { quiet: true }).stdout.trim() !== '') fail('Uncommitted changes. Commit (and push) first so the release matches the code.')

console.log(`Building ${tag}...`)
if (run('npm', ['run', 'apk']).status !== 0) fail('APK build failed.')

const dir = join(root, 'android', 'app', 'build', 'outputs', 'apk', 'release')
const apk = existsSync(dir) ? readdirSync(dir).find((f) => f.endsWith('.apk')) : undefined
if (!apk) fail(`No .apk found in ${dir}`)

console.log(`Publishing ${apk} as ${tag}...`)
const created = run('gh', ['release', 'create', tag, join(dir, apk), '--title', tag, '--generate-notes', '--target', 'master'])
if (created.status !== 0) fail('gh release create failed.')
console.log(`\nDone: ${tag} is live. Phones on an older version will see the update notice.`)
