#!/usr/bin/env node
// One command for harness health. Read-only unless --fix is passed.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const HOME = homedir()
const AGENTS = join(HOME, '.agents')
const args = process.argv.slice(2)
const fix = args.includes('--fix')
const results = []

function run(label, args) {
  try {
    const out = execFileSync(process.execPath, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
    results.push({ label, ok: true, out })
    return true
  } catch (error) {
    const out = `${error.stdout ?? ''}${error.stderr ?? ''}`.trim()
    results.push({ label, ok: false, out })
    return false
  }
}

if (fix) {
  run('sync', [join(AGENTS, 'scripts/sync.mjs')])
  run('trim-apply', [join(AGENTS, 'scripts/apply-skill-trims.mjs')])
}
run('validate', [join(AGENTS, 'scripts/validate.mjs')])
run('duplicates', [join(AGENTS, 'scripts/audit-duplicates.mjs')])
run('memory', [join(AGENTS, 'scripts/memory.mjs'), 'lint'])
run('trims', [join(AGENTS, 'scripts/apply-skill-trims.mjs'), '--check'])

const skills = readdirSync(join(AGENTS, 'skills'), { withFileTypes: true })
  .filter((d) => existsSync(join(AGENTS, 'skills', d.name, 'SKILL.md'))).length
const commands = existsSync(join(AGENTS, 'commands'))
  ? readdirSync(join(AGENTS, 'commands')).filter((f) => f.endsWith('.md')).length
  : 0
const lockPath = join(AGENTS, '.skill-lock.json')
const lock = existsSync(lockPath) ? JSON.parse(readFileSync(lockPath, 'utf8')) : { skills: {} }
const secrets = join(HOME, '.config/harness/secrets.env')
const secretsMode = existsSync(secrets) ? (statSync(secrets).mode & 0o777).toString(8) : 'missing'

let failed = 0
for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.label}`)
  if (!r.ok) {
    failed++
    console.log(r.out.split('\n').map((line) => `      ${line}`).join('\n'))
  }
}
console.log(`INFO  skills=${skills} commands=${commands} lock=${Object.keys(lock.skills).length} skills`)
console.log(`INFO  secrets.env=${secretsMode}`)
if (failed) {
  console.log(`\n${failed} check(s) failed.${fix ? '' : ' Jalankan dengan --fix untuk memperbaiki symlink.'}`)
  process.exitCode = 1
} else {
  console.log('\nHarness sehat.')
}
