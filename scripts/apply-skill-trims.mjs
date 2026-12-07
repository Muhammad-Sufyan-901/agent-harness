#!/usr/bin/env node
// Re-apply local description trims after `skills update`. Idempotent.
// Usage: apply-skill-trims.mjs [--check]
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const TRIMS = {
  'laravel-best-practices':
    'Apply when writing, reviewing, or refactoring Laravel PHP: controllers, models, migrations, form requests, policies, jobs, commands, services, Eloquent queries, caching, authorization, validation, queues, routes, and architecture. Covers N+1/query performance and Laravel code review.',
  shadcn:
    'Manage shadcn/ui components and projects: add, search, fix, debug, style, compose UI, registries, presets, and components.json projects. Use for shadcn init, preset switching, design systems, or DESIGN.md/brand specs.',
}

const check = process.argv.includes('--check')
let changed = 0
let missing = 0
let drifted = 0

for (const [name, description] of Object.entries(TRIMS)) {
  const file = join(homedir(), '.agents/skills', name, 'SKILL.md')
  if (!existsSync(file)) {
    missing++
    continue
  }
  const lines = readFileSync(file, 'utf8').split('\n')
  const index = lines.findIndex((line) => line.startsWith('description:'))
  if (index === -1) {
    missing++
    continue
  }
  const next = `description: "${description}"`
  if (lines[index] === next) continue
  drifted++
  if (check) continue
  let end = index + 1
  while (end < lines.length && (/^\s/.test(lines[end]) || lines[end].trim() === '')) end++
  lines.splice(index, end - index, next)
  writeFileSync(file, lines.join('\n'))
  changed++
}

if (check) {
  console.log(drifted ? `trim drift: ${drifted} skill(s)` : 'trim: applied')
  if (drifted) process.exitCode = 1
} else {
  console.log(`trim: changed=${changed} missing=${missing}`)
}
