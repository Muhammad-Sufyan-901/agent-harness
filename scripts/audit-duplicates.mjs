#!/usr/bin/env node
// Report canonical skills that also ship as active plugin skills.
// Content differences are advisory: canonical wins.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const HOME = homedir()
const SKILLS = join(HOME, '.agents/skills')
const INSTALLED = join(HOME, '.claude/plugins/installed_plugins.json')
const found = new Map()

function addPluginSkills(root) {
  const dir = join(root, 'skills')
  if (!existsSync(dir)) return
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const md = join(dir, entry.name, 'SKILL.md')
    if (entry.isDirectory() && existsSync(md) && !found.has(entry.name)) found.set(entry.name, md)
  }
}

if (existsSync(INSTALLED)) {
  const installed = JSON.parse(readFileSync(INSTALLED, 'utf8'))
  for (const value of Object.values(installed.plugins ?? {})) {
    for (const plugin of Array.isArray(value) ? value : [value]) {
      if (plugin.installPath) addPluginSkills(plugin.installPath)
    }
  }
}

const canonical = readdirSync(SKILLS, { withFileTypes: true })
  .filter((d) => existsSync(join(SKILLS, d.name, 'SKILL.md')))
  .map((d) => d.name)

let same = 0
const diff = []
for (const name of canonical) {
  const plugin = found.get(name)
  if (!plugin) continue
  const body = (text) => text.split(/^---\s*$/m).slice(2).join('---').trim()
  const a = body(readFileSync(join(SKILLS, name, 'SKILL.md'), 'utf8'))
  const b = body(readFileSync(plugin, 'utf8'))
  if (a === b) same++
  else diff.push(name)
}

console.log(`plugin duplicates: ${same} same, ${diff.length} differ (canonical wins)`)
if (diff.length) console.log(`differ: ${diff.join(', ')}`)
