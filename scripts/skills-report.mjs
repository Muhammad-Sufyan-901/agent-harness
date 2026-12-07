#!/usr/bin/env node
// Skill catalog: name, source, one-line description. Read-only.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const HOME = homedir()
const AGENTS = join(HOME, '.agents')
const SKILLS = join(AGENTS, 'skills')
const LOCK = join(AGENTS, '.skill-lock.json')
const WIDTH = 100
const USAGE = `usage: node ${join(AGENTS, 'scripts/skills-report.mjs')} [options]

  --json            full objects, untruncated descriptions
  --all             include hidden skills
  --source <s>      filter: git | local
  --sort <s>        sort: name (default) | source`

function fail(msg) {
  console.error(`${msg}\n\n${USAGE}`)
  process.exit(2)
}

function parseArgs(argv) {
  const out = { source: null, sort: 'name', json: false, all: false }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--json') out.json = true
    else if (arg === '--all') out.all = true
    else if (arg === '--source' || arg === '--sort') {
      const value = argv[++i]
      if (!value || value.startsWith('--')) fail(`${arg} needs a value`)
      if (arg === '--source') {
        if (!['git', 'local'].includes(value)) fail(`unknown source: ${value}`)
        out.source = value
      } else {
        if (!['name', 'source'].includes(value)) fail(`unknown sort: ${value}`)
        out.sort = value
      }
    } else fail(`unknown argument: ${arg}`)
  }
  return out
}

// Frontmatter scalars as authored in skills/*/SKILL.md: quoted, block (>, |, >-, |-),
// "description:" followed by indented lines, or a plain one-liner.
function scalar(fm, key) {
  const m = fm.match(new RegExp(`^${key}:[ \\t]*(.*)$`, 'm'))
  if (!m) return ''
  const first = m[1].trim()
  const indented = []
  for (const line of fm.slice(m.index + m[0].length).split('\n')) {
    if (/^\s/.test(line) || !line.trim()) indented.push(line.trim())
    else break
  }
  const joined = indented.filter(Boolean).join(' ')
  let raw
  if (/^[>|][+-]?$/.test(first)) raw = joined
  else if (first === '') raw = joined
  else if (/^"(.*)"$/.test(first)) raw = first.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\')
  else if (/^'(.*)'$/.test(first)) raw = first.slice(1, -1)
  else raw = first
  return raw.replace(/\s+/g, ' ').trim()
}

function load() {
  const lock = existsSync(LOCK) ? JSON.parse(readFileSync(LOCK, 'utf8')) : { skills: {} }
  const rows = []
  for (const entry of readdirSync(SKILLS, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    const md = join(SKILLS, entry.name, 'SKILL.md')
    if (!existsSync(md)) continue
    const body = readFileSync(md, 'utf8')
    const fm = body.split(/^---\s*$/m)[1] ?? ''
    const meta = lock.skills?.[entry.name]
    rows.push({
      name: entry.name,
      description: scalar(fm, 'description'),
      sourceType: meta?.sourceType ?? 'unknown',
      source: meta?.source ?? null,
      sourceUrl: meta?.sourceUrl ?? null,
      skillPath: meta?.skillPath ?? null,
      hidden: /^hide:\s*true\s*$/m.test(fm),
      disabled: /^disable-model-invocation:\s*true\s*$/m.test(fm),
    })
  }
  return rows
}

const byName = (a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' })
const rank = { local: 0, github: 1 }
const bySource = (a, b) =>
  (rank[a.sourceType] ?? 2) - (rank[b.sourceType] ?? 2) ||
  (a.source ?? '').localeCompare(b.source ?? '', 'en') ||
  byName(a, b)

const display = (row) =>
  row.sourceType === 'local' ? '~/.agents/skills' : (row.source ?? 'unknown')

// Count and slice by code point so emoji do not split.
function clip(text, width) {
  const chars = Array.from(text)
  return chars.length > width ? chars.slice(0, width - 1).join('') + '…' : text
}

function renderTable(rows) {
  const nameW = Math.max(4, ...rows.map((r) => r.name.length))
  const srcW = Math.max(6, ...rows.map((r) => display(r).length))
  const descW = Math.max(10, WIDTH - nameW - srcW - 4)
  const line = (name, src, desc) =>
    `${name.padEnd(nameW)}  ${src.padEnd(srcW)}  ${desc}`.trimEnd()
  const out = [line('NAME', 'SOURCE', 'DESCRIPTION')]
  for (const row of rows) {
    const desc = clip(row.description || '(no description)', descW)
    out.push(line(row.name, display(row), desc))
  }
  return out.join('\n')
}

const args = parseArgs(process.argv.slice(2))
let rows = load()
if (!args.all) rows = rows.filter((r) => !r.hidden)
if (args.source) {
  const want = args.source === 'git' ? 'github' : 'local'
  rows = rows.filter((r) => r.sourceType === want)
}
rows.sort(args.sort === 'source' ? bySource : byName)

if (args.json) {
  const fields = ['name', 'description', 'sourceType', 'source', 'sourceUrl', 'skillPath', 'hidden', 'disabled']
  const data = rows.map((r) => Object.fromEntries(fields.map((f) => [f, r[f]])))
  process.stdout.write(`${JSON.stringify(data, null, 2)}\n`)
} else {
  process.stdout.write(`${renderTable(rows)}\n`)
}
