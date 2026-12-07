#!/usr/bin/env node
// Structural checks for the global harness. Read-only.
import { existsSync, lstatSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const HOME = homedir()
const AGENTS = join(HOME, '.agents')
const errors = []
const warnings = []
const expand = (p) => p.replace(/^~/, HOME)
const lines = (p) => readFileSync(p, 'utf8').split('\n').length

// 1. L0 size
const l0 = join(AGENTS, 'AGENTS.md')
if (!existsSync(l0)) errors.push('AGENTS.md missing')
else {
  const n = lines(l0)
  if (n > 150) errors.push(`AGENTS.md ${n} lines (max 150)`)
  else if (n > 120) warnings.push(`AGENTS.md ${n} lines (warn >120)`)
}

// 2. Adapters
const manifest = JSON.parse(readFileSync(join(AGENTS, 'manifest.json'), 'utf8'))
for (const [name, a] of Object.entries(manifest.adapters)) {
  const p = expand(a.file)
  if (!existsSync(p)) { errors.push(`adapter ${name}: missing ${p}`); continue }
  if (a.mode === 'symlink' && !lstatSync(p).isSymbolicLink()) errors.push(`adapter ${name}: not a symlink`)
  if (a.mode === 'symlink' && !realpathSync(p).endsWith('/.agents/AGENTS.md')) errors.push(`adapter ${name}: wrong target`)
  if (a.mode === 'import') {
    const body = readFileSync(p, 'utf8')
    if (!body.includes('@~/.agents/AGENTS.md')) errors.push(`adapter ${name}: missing @~/.agents/AGENTS.md import`)
  }
}

// 3. Skills: canonical shape + broken links in adapter roots
const skillDir = join(AGENTS, 'skills')
const skills = readdirSync(skillDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
for (const name of skills) {
  const md = join(skillDir, name, 'SKILL.md')
  if (!existsSync(md)) { warnings.push(`skill ${name}: no SKILL.md (ignored)`); continue }
  const head = readFileSync(md, 'utf8').slice(0, 1200)
  if (!/^---[\s\S]*?name:\s*\S/m.test(head)) errors.push(`skill ${name}: missing name`)
  if (!/^---[\s\S]*?description:/m.test(head)) errors.push(`skill ${name}: missing description`)
  if (lines(md) > 500) warnings.push(`skill ${name}: ${lines(md)} lines (keep <500)`)
}

const skillNames = skills.filter((name) => existsSync(join(skillDir, name, 'SKILL.md')))

// 3b. Lock completeness
const lockPath = join(AGENTS, '.skill-lock.json')
if (existsSync(lockPath)) {
  const lock = JSON.parse(readFileSync(lockPath, 'utf8'))
  for (const name of skillNames) {
    if (!lock.skills?.[name]) warnings.push(`lock: missing ${name}`)
  }
  for (const name of Object.keys(lock.skills ?? {})) {
    if (!existsSync(join(skillDir, name, 'SKILL.md'))) errors.push(`lock: ghost ${name}`)
  }
} else {
  warnings.push('lock: .skill-lock.json missing')
}

for (const root of ['claude', 'commandcode']) {
  const dir = join(HOME, `.${root}/skills`)
  if (!existsSync(dir)) continue
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (!lstatSync(p).isSymbolicLink()) continue
    try { realpathSync(p) } catch { errors.push(`broken link: ${p}`) }
  }
}

// 3d. Commands: description present, adapter links resolve.
const commandDir = join(AGENTS, 'commands')
if (existsSync(commandDir)) {
  for (const file of readdirSync(commandDir).filter((f) => f.endsWith('.md'))) {
    const head = readFileSync(join(commandDir, file), 'utf8').slice(0, 600)
    if (!/^---[\s\S]*?description:/m.test(head)) errors.push(`command ${file}: missing description`)
  }
}
for (const root of ['claude', 'commandcode']) {
  const dir = join(HOME, `.${root}/commands`)
  if (!existsSync(dir)) continue
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (!lstatSync(p).isSymbolicLink()) continue
    try { realpathSync(p) } catch { errors.push(`broken command link: ${p}`) }
  }
}

// 3e. Routing: prompt deliverables must point to prompt-forge.
for (const [skill, marker] of [
  ['brainstorm', 'prompt-forge'],
  ['plan', 'prompt-forge'],
]) {
  const file = join(skillDir, skill, 'SKILL.md')
  if (!existsSync(file)) continue
  if (!readFileSync(file, 'utf8').includes(marker)) errors.push(`routing: ${skill} does not route to ${marker}`)
}

// 4. Memory caps
const caps = { 'taste.md': 80, 'mistakes.md': 120, 'wins.md': 80 }
for (const [file, cap] of Object.entries(caps)) {
  const p = join(AGENTS, 'memory', file)
  if (!existsSync(p)) { warnings.push(`memory ${file}: missing`); continue }
  const n = lines(p)
  if (n > cap) errors.push(`memory ${file}: ${n} lines (max ${cap})`)
}


// 4b. Visible skill listing budget (name + description only).
function visibleListingBytes() {
  let total = 0
  for (const name of skillNames) {
    const body = readFileSync(join(skillDir, name, 'SKILL.md'), 'utf8')
    const fm = body.split(/^---\s*$/m)[1] ?? ''
    if (/^(hide|disable-model-invocation):\s*true/m.test(fm)) continue
    const nm = (fm.match(/^name:\s*(.+)$/m)?.[1] ?? name).trim()
    const m = fm.match(/^description:[ \t]*(.*)$/m)
    let desc = ''
    if (m) {
      const first = m[1].trim()
      if (['>', '|', '>-', '|-'].includes(first) || first === '') {
        const rest = fm.slice(m.index + m[0].length).split('\n')
        const buf = []
        for (const line of rest) {
          if (/^\s/.test(line) || !line.trim()) buf.push(line.trim())
          else break
        }
        desc = buf.filter(Boolean).join(' ')
      } else {
        desc = first
      }
    }
    total += Buffer.byteLength(nm + ' ' + desc)
  }
  return total
}
const listingBytes = visibleListingBytes()
const listingCap = manifest.limits?.listing ?? 18000
if (listingBytes > listingCap) {
  warnings.push(`skill listing ${listingBytes} bytes (~${Math.round(listingBytes / 4)} tokens); trim or hide`)
}

// 5. No secrets in canonical text (skip fixtures/tests)
const secret = /(figd_[A-Za-z0-9_-]{20,}|sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|Bearer\s+[A-Za-z0-9._-]{20,})/
function scan(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'tests' || entry.name === '.git') continue
    const p = join(dir, entry.name)
    if (entry.isDirectory()) scan(p)
    else if (/\.(md|json|mjs|ts|sh|ya?ml)$/.test(entry.name)) {
      const body = readFileSync(p, 'utf8')
      if (secret.test(body)) errors.push(`possible secret: ${p}`)
    }
  }
}
scan(AGENTS)

// 6. Tool configs must not hold literal secrets.
const literalSecret = /(figd_[A-Za-z0-9_-]{20,}|sk-[A-Za-z0-9]{20,}|Bearer\s+(?!\$\{)[A-Za-z0-9._-]{20,})/
for (const p of [
  join(HOME, '.claude/settings.json'),
  join(HOME, '.commandcode/mcp.json'),
  join(HOME, '.mcp.json'),
  join(HOME, '.codex/config.toml'),
]) {
  if (existsSync(p) && literalSecret.test(readFileSync(p, 'utf8'))) errors.push(`literal secret in ${p}`)
}

const secrets = join(HOME, '.config/harness/secrets.env')
if (existsSync(secrets)) {
  const mode = statSync(secrets).mode & 0o777
  if (mode !== 0o600) errors.push(`secrets.env mode ${mode.toString(8)} (want 600)`)
} else {
  warnings.push('secrets.env missing')
}

console.log(`harness: ${errors.length} error(s), ${warnings.length} warning(s)`)
for (const e of errors) console.log(`  ERROR ${e}`)
for (const w of warnings) console.log(`  WARN  ${w}`)
if (errors.length) process.exitCode = 1
