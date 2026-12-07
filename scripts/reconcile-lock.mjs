#!/usr/bin/env node
// Rebuild .skill-lock.json from the canonical skills directory.
// Keeps existing git provenance; marks the rest local; removes ghosts.
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, sep } from 'node:path'

const HOME = homedir()
const AGENTS = join(HOME, '.agents')
const LOCK = join(AGENTS, '.skill-lock.json')
const SKILLS = join(AGENTS, 'skills')
const lock = existsSync(LOCK) ? JSON.parse(readFileSync(LOCK, 'utf8')) : { skills: {} }
const now = new Date().toISOString()

const EXCLUDE_FILES = new Set(['metadata.json'])
const EXCLUDE_DIRS = new Set(['.git', '__pycache__', '__pypackages__'])

function normalize(buf) {
  if (buf.includes(0)) return buf
  const text = buf.toString('latin1')
  return text.includes('\r\n') ? Buffer.from(text.replaceAll('\r\n', '\n'), 'latin1') : buf
}

function collect(dir, prefix, root, ancestors, out) {
  const real = realpathSync(dir)
  if (ancestors.has(real)) return
  const branch = new Set(ancestors).add(real)
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (EXCLUDE_FILES.has(entry.name)) continue
    const full = join(dir, entry.name)
    const path = prefix + entry.name
    let isDir = entry.isDirectory()
    if (entry.isSymbolicLink()) {
      let target
      try { target = realpathSync(full) } catch { continue }
      if (target !== root && !target.startsWith(root + sep)) continue
      isDir = statSync(target).isDirectory()
    } else if (!isDir && !entry.isFile()) continue
    if (isDir) {
      if (EXCLUDE_DIRS.has(entry.name)) continue
      collect(full, path + '/', root, branch, out)
    } else {
      out.push({ path, content: normalize(readFileSync(full)) })
    }
  }
}

function hashSkill(dir) {
  const root = realpathSync(dir)
  const files = []
  collect(dir, '', root, new Set(), files)
  files.sort((a, b) => Buffer.compare(Buffer.from(a.path), Buffer.from(b.path)))
  const hash = createHash('sha256')
  for (const { path, content } of files) {
    hash.update(Buffer.from(path))
    hash.update('\0')
    hash.update(String(content.length))
    hash.update('\0')
    hash.update(content)
  }
  return hash.digest('hex')
}

const names = readdirSync(SKILLS, { withFileTypes: true })
  .filter((d) => existsSync(join(SKILLS, d.name, 'SKILL.md')))
  .map((d) => d.name)

const next = {}
let tracked = 0
let local = 0
for (const name of names) {
  const dir = join(SKILLS, name)
  const existing = lock.skills?.[name]
  const entry = existing ? { ...existing } : {
    installedAt: now,
    skillFolderHash: '',
    source: dir,
    sourceType: 'local',
    sourceUrl: dir,
    updatedAt: now,
  }
  entry.skillFolderHash = hashSkill(dir)
  entry.updatedAt = now
  if ((entry.sourceType ?? 'local') === 'local') {
    entry.source = dir
    entry.sourceUrl = dir
    entry.sourceType = 'local'
    local++
  } else {
    tracked++
  }
  next[name] = entry
}

const removed = Object.keys(lock.skills ?? {}).filter((name) => !next[name])
lock.skills = Object.fromEntries(Object.keys(next).sort().map((name) => [name, next[name]]))
lock.version = 3
writeFileSync(LOCK, JSON.stringify(lock, null, 2) + '\n')
console.log(`lock: ${names.length} skills (${tracked} tracked, ${local} local), ${removed.length} ghosts removed`)
if (removed.length) console.log(`removed: ${removed.join(', ')}`)
