#!/usr/bin/env node
// Work status: every work item with its latest phase. Read-only.
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, join, resolve } from 'node:path'

const HOME = homedir()
const AGENTS = join(HOME, '.agents')
const GLOBAL_WORK = join(AGENTS, 'work')
const WIDTH = 100
const PRUNE = new Set(['node_modules', '.git', 'dist', 'build', '.next', '.venv'])
const USAGE = `usage: node ${join(AGENTS, 'scripts/work-status.mjs')} [options]

  --json            full objects
  --running         hide items that already have 04-review.md
  --root <dir>      extra repo root to scan (repeatable)
  --depth <n>       levels below each root (default 3)
  --help            show this help`

// Ordered; phase = highest present, but no 01-brief.md means empty.
const ARTIFACTS = [
  ['brief', '01-brief.md'],
  ['plan', '02-plan.md'],
  ['build', '03-ledger.md'],
  ['review', '04-review.md'],
]

function fail(msg) {
  console.error(`${msg}\n\n${USAGE}`)
  process.exit(2)
}

function parseArgs(argv) {
  const out = { json: false, running: false, roots: [], depth: 3, help: false }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--json') out.json = true
    else if (arg === '--running') out.running = true
    else if (arg === '--help' || arg === '-h') out.help = true
    else if (arg === '--root' || arg === '--depth') {
      const value = argv[++i]
      if (!value || value.startsWith('--')) fail(`${arg} needs a value`)
      if (arg === '--root') out.roots.push(resolve(value))
      else {
        if (!/^\d+$/.test(value) || Number(value) < 1) fail('--depth needs an integer >= 1')
        out.depth = Number(value)
      }
    } else fail(`unknown argument: ${arg}`)
  }
  return out
}

// Collect `<root>/.agents/work` up to `depth` levels below each root.
function walk(dir, depth, add) {
  let entries
  try {
    entries = readdirSync(dir, { withFileTypes: true })
  } catch {
    return
  }
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    if (PRUNE.has(entry.name)) continue
    const full = join(dir, entry.name)
    if (entry.name === '.agents') {
      if (existsSync(join(full, 'work'))) add(join(full, 'work'))
      continue
    }
    if (depth > 1) walk(full, depth - 1, add)
  }
}

function findWorkDirs(roots, depth) {
  const found = []
  const seen = new Set()
  const add = (dir) => {
    if (!existsSync(dir)) return
    let real
    try {
      real = realpathSync(dir)
    } catch {
      return
    }
    if (seen.has(real)) return
    seen.add(real)
    found.push(dir)
  }
  add(GLOBAL_WORK)
  for (const root of roots) walk(root, depth, add)
  return found
}

function phaseOf(itemDir) {
  const artifacts = {}
  let phase = 'empty'
  for (const [key, file] of ARTIFACTS) {
    artifacts[key] = existsSync(join(itemDir, file))
    if (artifacts[key]) phase = key
  }
  if (!artifacts.brief) phase = 'empty'
  return { phase, artifacts }
}

function titleOf(itemDir) {
  try {
    const line = readFileSync(join(itemDir, '01-brief.md'), 'utf8')
      .split('\n')
      .find((l) => l.startsWith('# '))
    return line ? line.slice(2).trim() || '(untitled)' : '(untitled)'
  } catch {
    return '(untitled)'
  }
}

function ageOf(ms) {
  const hours = Math.max(0, Math.floor((Date.now() - ms) / 3_600_000))
  return hours >= 24 ? `${Math.floor(hours / 24)}d` : `${hours}h`
}

function loadItems(workDir) {
  let entries
  try {
    entries = readdirSync(workDir, { withFileTypes: true })
  } catch {
    return []
  }
  const scope = workDir === GLOBAL_WORK ? '~' : basename(join(workDir, '..', '..'))
  const items = []
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    if (!/^\d{4}-\d{2}-\d{2}-/.test(entry.name)) continue
    const itemDir = join(workDir, entry.name)
    const { phase, artifacts } = phaseOf(itemDir)
    let mtime = 0
    for (const [key, file] of ARTIFACTS) {
      if (!artifacts[key]) continue
      try {
        mtime = Math.max(mtime, statSync(join(itemDir, file)).mtimeMs)
      } catch {}
    }
    if (!mtime) {
      try {
        mtime = statSync(itemDir).mtimeMs
      } catch {}
    }
    items.push({
      phase,
      slug: entry.name,
      title: titleOf(itemDir),
      scope,
      workDir,
      itemDir,
      artifacts,
      mtime,
      running: phase !== 'review',
    })
  }
  return items
}

// Count and slice by code point so emoji do not split.
function clip(text, width) {
  const chars = Array.from(text)
  return chars.length > width ? chars.slice(0, width - 1).join('') + '…' : text
}

const label = (item) => `${item.scope}/${item.slug}`

const points = (text) => Array.from(text).length
const pad = (text, width) => text + ' '.repeat(Math.max(0, width - points(text)))

function renderTable(items) {
  const phaseW = Math.max(5, ...items.map((i) => points(i.phase)))
  const nameW = Math.max(9, ...items.map((i) => points(label(i))))
  const ageW = Math.max(3, ...items.map((i) => points(ageOf(i.mtime))))
  const titleW = Math.max(10, WIDTH - phaseW - nameW - ageW - 6)
  const line = (phase, name, title, age) =>
    `${pad(phase, phaseW)}  ${pad(name, nameW)}  ${pad(title, titleW)}  ${age}`.trimEnd()
  const out = [line('PHASE', 'WORK ITEM', 'TITLE', 'AGE')]
  for (const item of items) {
    out.push(line(item.phase, label(item), clip(item.title, titleW), ageOf(item.mtime)))
  }
  return out.join('\n')
}

const args = parseArgs(process.argv.slice(2))
if (args.help) {
  process.stdout.write(`${USAGE}\n`)
  process.exit(0)
}

const defaults = [join(HOME, 'Development'), join(HOME, 'code'), join(HOME, 'dev'), process.cwd()]
let items = findWorkDirs([...defaults, ...args.roots], args.depth).flatMap((dir) => loadItems(dir))
if (args.running) items = items.filter((i) => i.running)
items.sort((a, b) => b.mtime - a.mtime)

if (args.json) {
  const data = items.map((i) => ({ ...i, mtime: new Date(i.mtime).toISOString() }))
  process.stdout.write(`${JSON.stringify(data, null, 2)}\n`)
} else {
  process.stdout.write(`${renderTable(items)}\n`)
}
