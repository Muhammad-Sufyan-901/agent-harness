#!/usr/bin/env node
// Idempotent symlink sync for the global harness. Never deletes real directories.
import { existsSync, lstatSync, mkdirSync, readdirSync, realpathSync, statSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, relative, resolve } from 'node:path'

const HOME = homedir()
const AGENTS = join(HOME, '.agents')
const warn = []
const made = []
const kept = []

function isLinkedTo(target, source) {
  try { return realpathSync(target) === realpathSync(source) } catch { return false }
}

function link(target, source, kind) {
  if (existsSync(target) || isSymlink(target)) {
    if (isLinkedTo(target, source)) { kept.push(target); return }
    if (isSymlink(target)) { unlinkSync(target) }
    else {
      const st = statSync(target)
      if (kind === 'file' && st.size === 0) unlinkSync(target)
      else { warn.push(`skip (exists, not a link): ${target}`); return }
    }
  }
  mkdirSync(dirname(target), { recursive: true })
  symlinkSync(relative(dirname(target), source), target, kind)
  made.push(`${target} -> ${relative(dirname(target), source)}`)
}

function isSymlink(p) {
  try { return lstatSync(p).isSymbolicLink() } catch { return false }
}

// 1. Global instructions for every runtime.
link(join(HOME, '.codex/AGENTS.md'), join(AGENTS, 'AGENTS.md'), 'file')
link(join(HOME, '.gemini/GEMINI.md'), join(AGENTS, 'AGENTS.md'), 'file')
link(join(HOME, '.commandcode/AGENTS.md'), join(AGENTS, 'AGENTS.md'), 'file')

// Claude reads an import line, not a symlink: create it once, never overwrite edits.
const claudeMd = join(HOME, '.claude/CLAUDE.md')
if (!existsSync(claudeMd)) {
  mkdirSync(dirname(claudeMd), { recursive: true })
  writeFileSync(claudeMd, '@~/.agents/AGENTS.md\n\n# Claude Code delta\n\n- Project context wins over this file.\n')
  made.push(`${claudeMd} (created import)`)
}

// 2. Canonical memory.
link(join(HOME, '.claude/taste'), join(AGENTS, 'memory'), 'dir')

// 3. Skills into every home skill root.
const skillDir = join(AGENTS, 'skills')
const skills = readdirSync(skillDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(skillDir, d.name, 'SKILL.md')))
  .map((d) => d.name)
  .sort()

for (const root of ['claude', 'commandcode']) {
  const targetRoot = join(HOME, `.${root}/skills`)
  mkdirSync(targetRoot, { recursive: true })
  for (const name of skills) {
    link(join(targetRoot, name), join(skillDir, name), 'dir')
  }
}

// 4. Commands into every home command root.
const commandDir = join(AGENTS, 'commands')
if (existsSync(commandDir)) {
  const commands = readdirSync(commandDir).filter((f) => f.endsWith('.md'))
  for (const root of ['claude', 'commandcode']) {
    const targetRoot = join(HOME, `.${root}/commands`)
    mkdirSync(targetRoot, { recursive: true })
    for (const file of commands) link(join(targetRoot, file), join(commandDir, file), 'file')
  }
}

console.log(`synced: ${made.length} created, ${kept.length} already correct, ${warn.length} skipped`)
for (const line of made) console.log(`  + ${line}`)
for (const line of warn) console.log(`  ! ${line}`)
if (warn.length) process.exitCode = 1
