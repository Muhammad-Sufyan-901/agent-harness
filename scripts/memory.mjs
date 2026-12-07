#!/usr/bin/env node
// Memory engine: preferences, mistakes, wins stored as bounded Markdown.
// Self-contained; no dependency on any personal kit.
//
//   node memory.mjs list [--kind preference|mistake|win] [--min 0.5] [--json]
//   node memory.mjs add --kind <k> --text "..." [--rule "..."] [--evidence "..."] [--ref path]
//   node memory.mjs reinforce <id> | weaken <id> | remove <id>
//   node memory.mjs lint [--json]
//   node memory.mjs prune [--dry-run]
//   node memory.mjs status
import { randomBytes } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const DIR = join(homedir(), '.agents/memory')
const FILES = {
  preference: 'taste.md',
  mistake: 'mistakes.md',
  win: 'wins.md',
}
const CAPS = { 'taste.md': 80, 'mistakes.md': 120, 'wins.md': 80 }
const args = process.argv.slice(2)
const cmd = args[0] ?? 'status'
const flag = (name) => {
  const i = args.indexOf(name)
  return i === -1 ? undefined : args[i + 1]
}
const has = (name) => args.includes(name)

const ENTRY = /^- (?<text>.+?)(?: → (?<rule>.+?))?(?:\. Confidence: (?<confidence>[\d.]+) · seen (?<seen>\d+) · last (?<last>[\d-]+) · id (?<id>\w+))?(?:\. Evidence: (?<evidence>.+?))?(?: · Ref: (?<ref>.+?))?$/

function load(file) {
  const path = join(DIR, file)
  if (!existsSync(path)) return { path, lines: [], entries: [] }
  const lines = readFileSync(path, 'utf8').split('\n')
  const entries = []
  lines.forEach((line, index) => {
    const m = line.match(ENTRY)
    if (!m) return
    entries.push({
      kind: file === 'taste.md' ? 'preference' : file === 'mistakes.md' ? 'mistake' : 'win',
      text: m.groups.text,
      rule: m.groups.rule ?? null,
      confidence: Number(m.groups.confidence ?? 0.8),
      seen: Number(m.groups.seen ?? 1),
      last: m.groups.last ?? new Date().toISOString().slice(0, 10),
      id: m.groups.id ?? null,
      evidence: m.groups.evidence ?? null,
      ref: m.groups.ref ?? null,
      index,
      line,
    })
  })
  return { path, lines, entries }
}

function format(entry) {
  const today = new Date().toISOString().slice(0, 10)
  const id = entry.id ?? randomBytes(3).toString('hex')
  let out = `- ${entry.text}`
  if (entry.rule) out += ` → ${entry.rule}`
  out += `. Confidence: ${entry.confidence.toFixed(2)} · seen ${entry.seen} · last ${today} · id ${id}`
  if (entry.evidence) out += `. Evidence: ${entry.evidence}`
  if (entry.ref) out += ` · Ref: ${entry.ref}`
  return out
}

function persist(file, lines) {
  const body = lines.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()
  writeFileSync(join(DIR, file), `${body}\n`)
}

function allEntries() {
  return Object.values(FILES).flatMap((file) => load(file).entries)
}

const kindFile = (kind) => {
  const file = FILES[kind]
  if (!file) {
    console.error(`kind must be one of: ${Object.keys(FILES).join(', ')}`)
    process.exit(2)
  }
  return file
}

function similarity(a, b) {
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9\u00c0-\u024f ]/g, '').split(/\s+/).filter(Boolean)
  const wa = new Set(norm(a))
  const wb = new Set(norm(b))
  const shared = [...wa].filter((w) => wb.has(w)).length
  return shared / Math.max(1, Math.min(wa.size, wb.size))
}

if (cmd === 'status') {
  const rows = Object.values(FILES).map((file) => {
    const { entries, lines } = load(file)
    return { file, entries: entries.length, lines: lines.length, cap: CAPS[file] }
  })
  for (const r of rows) {
    const flagText = r.lines > r.cap ? ' OVER CAP' : ''
    console.log(`${r.file.padEnd(14)} ${String(r.entries).padStart(3)} entries  ${String(r.lines).padStart(3)}/${r.cap} lines${flagText}`)
  }
  process.exitCode = rows.some((r) => r.lines > r.cap) ? 1 : 0
} else if (cmd === 'list') {
  const kind = flag('--kind')
  const min = Number(flag('--min') ?? 0)
  const entries = allEntries()
    .filter((e) => (!kind || e.kind === kind) && e.confidence >= min)
    .sort((a, b) => b.confidence - a.confidence)
  if (has('--json')) {
    console.log(JSON.stringify(entries.map(({ line, index, ...rest }) => rest), null, 2))
  } else {
    for (const e of entries) {
      console.log(`[${e.id ?? 'manual'}] ${e.confidence.toFixed(2)} ${e.kind}`)
      console.log(`    ${e.text}${e.rule ? ` → ${e.rule}` : ''}`)
    }
  }
} else if (cmd === 'add') {
  const kind = flag('--kind') ?? 'preference'
  const file = kindFile(kind)
  const text = flag('--text')
  if (!text) {
    console.error('add needs --text')
    process.exit(2)
  }
  const entry = {
    text: text.replace(/\.$/, ''),
    rule: flag('--rule') ?? null,
    confidence: has('--inferred') ? 0.5 : 0.7,
    seen: 1,
    evidence: flag('--evidence') ?? null,
    ref: flag('--ref') ?? null,
  }
  const { lines, entries } = load(file)
  const duplicate = entries.find((e) => similarity(e.text, entry.text) > 0.75)
  if (duplicate) {
    console.log(`similar entry exists: [${duplicate.id}] ${duplicate.text}`)
    process.exitCode = 1
  } else {
    if (!lines.length) lines.push(`# ${kind}`, '')
    lines.push(format(entry))
    persist(file, lines)
    console.log(`+1 ${kind}`)
  }
} else if (['reinforce', 'weaken', 'remove'].includes(cmd)) {
  const id = args[1]
  if (!id) {
    console.error(`${cmd} needs an id`)
    process.exit(2)
  }
  let changed = false
  for (const file of Object.values(FILES)) {
    const { lines, entries } = load(file)
    const hit = entries.find((e) => e.id === id)
    if (!hit) continue
    if (cmd === 'remove') {
      lines.splice(hit.index, 1)
    } else {
      const next = { ...hit }
      next.confidence = cmd === 'reinforce' ? Math.min(0.99, hit.confidence + 0.1) : Math.max(0.2, hit.confidence - 0.1)
      next.seen = cmd === 'reinforce' ? hit.seen + 1 : hit.seen
      next.last = new Date().toISOString().slice(0, 10)
      lines.splice(hit.index, 1, format(next))
    }
    persist(file, lines)
    changed = true
    console.log(`${cmd} ${id}`)
    break
  }
  if (!changed) {
    console.error(`id not found: ${id}`)
    process.exitCode = 1
  }
} else if (cmd === 'lint') {
  const findings = []
  for (const file of Object.values(FILES)) {
    const { lines, entries } = load(file)
    const cap = CAPS[file]
    if (lines.length > cap) findings.push({ file, kind: 'cap', detail: `${lines.length}/${cap} lines` })
    for (let i = 0; i < entries.length; i++) {
      for (let j = i + 1; j < entries.length; j++) {
        if (similarity(entries[i].text, entries[j].text) > 0.75) {
          findings.push({ file, kind: 'duplicate', detail: `${entries[i].id} ~ ${entries[j].id}` })
        }
      }
      if (entries[i].confidence < 0.5 && entries[i].seen < 2) {
        findings.push({ file, kind: 'weak', detail: `${entries[i].id} (${entries[i].confidence})` })
      }
    }
  }
  if (has('--json')) console.log(JSON.stringify(findings, null, 2))
  else if (!findings.length) console.log('Bersih: tidak ada duplikat, konflik, catatan lemah, atau basi.')
  else for (const f of findings) console.log(`${f.kind.padEnd(10)} ${f.file}: ${f.detail}`)
  process.exitCode = findings.some((f) => f.kind !== 'weak') ? 1 : 0
} else if (cmd === 'prune') {
  const dry = has('--dry-run')
  let removed = 0
  for (const file of Object.values(FILES)) {
    const { lines, entries } = load(file)
    const drop = new Set()
    for (let i = 0; i < entries.length; i++) {
      for (let j = i + 1; j < entries.length; j++) {
        if (similarity(entries[i].text, entries[j].text) > 0.75) {
          const loser = entries[i].confidence >= entries[j].confidence ? entries[j] : entries[i]
          drop.add(loser.index)
        }
      }
      const e = entries[i]
      if (e.confidence < 0.4 && e.seen < 2) drop.add(e.index)
    }
    if (!drop.size) continue
    removed += drop.size
    if (dry) console.log(`would remove ${drop.size} from ${file}`)
    else {
      persist(file, lines.filter((_, index) => !drop.has(index)))
      console.log(`removed ${drop.size} from ${file}`)
    }
  }
  if (!removed) console.log('Tidak ada yang perlu dibersihkan.')
} else {
  console.error(`unknown command: ${cmd}`)
  process.exit(2)
}
