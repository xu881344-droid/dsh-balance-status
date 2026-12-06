#!/usr/bin/env node
/**
 * Repository smoke test: validates bundle structure, JSON syntax and JS syntax.
 * Runs in CI (see .github/workflows/ci.yml) and locally: `node tests/smoke.mjs`.
 * Copyright (c) 2026 Tovan. MIT License.
 */
import { readFileSync, existsSync, mkdtempSync, copyFileSync, rmSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
let failures = 0

function check(name, condition, detail = '') {
  if (condition) {
    console.log(`  ✓ ${name}`)
  } else {
    failures += 1
    console.error(`  ✗ ${name}${detail ? ' — ' + detail : ''}`)
  }
}

function readJson(relative) {
  return JSON.parse(readFileSync(join(root, relative), 'utf8'))
}

console.log('Bundle files')
for (const file of ['index.js', 'client.js', 'cordis.patch.yml', 'package.json', 'README.md', 'LICENSE', 'icon.svg', 'CHANGELOG.md']) {
  check(file, existsSync(join(root, file)))
}
check('locale/zh.json', existsSync(join(root, 'locale/zh.json')))
check('locale/en.json', existsSync(join(root, 'locale/en.json')))
check('docs/preview.svg', existsSync(join(root, 'docs/preview.svg')))

console.log('package.json manifest')
const pkg = readJson('package.json')
check('name', typeof pkg.name === 'string' && pkg.name.length > 0)
check('version is semver-like', /^\d+\.\d+\.\d+/.test(String(pkg.version)))
check('license is MIT', pkg.license === 'MIT')
check('dsh.bundle.patch points to an existing file', pkg.dsh?.bundle?.patch === './cordis.patch.yml')
check('dsh.client.platform is web', pkg.dsh?.client?.platform === 'web')
check('client injects sidebar + settings', Array.isArray(pkg.dsh?.client?.inject) && pkg.dsh.client.inject.length === 2)
check('exports index/client', pkg.exports?.['.'] === './index.js' && pkg.exports?.['./client'] === './client.js')

console.log('Locale files')
const zh = readJson('locale/zh.json')
const en = readJson('locale/en.json')
check('zh meta title/description', Boolean(zh?.meta?.title && zh?.meta?.description))
check('en meta title/description', Boolean(en?.meta?.title && en?.meta?.description))

console.log('Bundle patch')
const patch = readFileSync(join(root, 'cordis.patch.yml'), 'utf8')
check('patch inserts balance-status', /id:\s*balance-status/.test(patch))
check('patch references package name', /@local\/balance-status/.test(patch))

console.log('Client bundle')
const client = readFileSync(join(root, 'client.js'), 'utf8')
check('registers sidebar.footer.action slot', client.includes("'sidebar.footer.action'"))
check('reads account balance remote', client.includes('account.getBalance'))
check('supports seven ambient effects', /const EFFECTS = \['wave', 'maple', 'rain', 'sakura', 'meteor', 'snow', 'clouds'\]/.test(client))
check('has reduced-motion fallback', client.includes('prefers-reduced-motion'))
try {
  // Compile only (never execute): catches syntax errors in the bundle factory.
  new Function(client)
  check('client.js compiles', true)
} catch (error) {
  check('client.js compiles', false, error.message)
}

console.log('Host entry')
const tmpDir = mkdtempSync(join(tmpdir(), 'dsh-smoke-'))
try {
  const hostCopy = join(tmpDir, 'index.mjs')
  copyFileSync(join(root, 'index.js'), hostCopy)
  const result = spawnSync(process.execPath, ['--check', hostCopy], { encoding: 'utf8' })
  check('index.js is valid ESM', result.status === 0, (result.stderr || '').split('\n')[0])
} finally {
  rmSync(tmpDir, { recursive: true, force: true })
}

if (failures > 0) {
  console.error(`\n${failures} check(s) failed`)
  process.exit(1)
}
console.log('\nAll checks passed ✅')
