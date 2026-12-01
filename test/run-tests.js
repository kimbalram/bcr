#!/usr/bin/env node
'use strict';
/*
 * End-to-end tests for BCR tooling: installer, bcr-tools, hooks.
 * Creates a throwaway project with a deliberately non-standard nomenclature
 * (flow battery, "stack/bay/hall") to prove nothing assumes a fixed hierarchy.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const cp = require('child_process');
const assert = require('assert');

const REPO = path.resolve(__dirname, '..');
let passed = 0;
let failed = 0;

function t(name, fn) {
  try { fn(); passed++; console.log('  ✓ ' + name); }
  catch (e) { failed++; console.log('  ✗ ' + name + '\n      ' + (e.stack || e).toString().split('\n').slice(0, 4).join('\n      ')); }
}

function run(cmd, args, opts = {}) {
  const r = cp.spawnSync(cmd, args, { encoding: 'utf8', ...opts, env: { ...process.env, CLAUDECODE: '', CLAUDE_CODE_ENTRYPOINT: '', ...(opts.env || {}) } });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || ''), stdout: r.stdout || '', stderr: r.stderr || '' };
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bcr-test-'));
const proj = path.join(tmp, 'flowbat');
fs.mkdirSync(proj);
const tools = path.join(proj, '.claude', 'bcr', 'bin', 'bcr-tools.js');
const bt = (...a) => run('node', [tools, ...a], { cwd: proj });
const w = (rel, text) => { const p = path.join(proj, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); };

console.log('BCR tests in ' + tmp);

console.log('\nInstaller');
t('local install succeeds', () => {
  const r = run('node', [path.join(REPO, 'install.js'), '--dir', proj]);
  assert.strictEqual(r.code, 0, r.out);
  assert(fs.existsSync(path.join(proj, '.claude', 'commands', 'bcr-new-project.md')));
  assert(fs.existsSync(path.join(proj, '.claude', 'agents', 'bcr-executor.md')));
  assert(fs.existsSync(tools));
});
t('placeholders resolved in installed markdown', () => {
  const bad = [];
  const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (p.endsWith('.md') && fs.readFileSync(p, 'utf8').includes('{{BCR_HOME}}')) bad.push(p); } };
  walk(path.join(proj, '.claude'));
  assert.deepStrictEqual(bad, []);
  const cmd = fs.readFileSync(path.join(proj, '.claude', 'commands', 'bcr-plan-phase.md'), 'utf8');
  assert(cmd.includes('@./.claude/bcr/workflows/plan-phase.md'));
});
t('every @-referenced file in commands exists', () => {
  const dir = path.join(proj, '.claude', 'commands');
  const missing = [];
  for (const f of fs.readdirSync(dir)) {
    const text = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const m of text.matchAll(/@(\.\/\.claude\/bcr\/[^\s`)]+)/g)) if (!fs.existsSync(path.join(proj, m[1]))) missing.push(`${f}: ${m[1]}`);
  }
  assert.deepStrictEqual(missing, []);
});
t('every referenced bcr file path in agents/workflows exists', () => {
  const missing = [];
  const scan = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) scan(p); else if (p.endsWith('.md')) { const text = fs.readFileSync(p, 'utf8'); for (const m of text.matchAll(/\.\/\.claude\/bcr\/([A-Za-z0-9_./-]+\.(?:md|js|json|csv))/g)) { if (m[1].includes('<')) continue; if (!fs.existsSync(path.join(proj, '.claude', 'bcr', m[1]))) missing.push(`${path.relative(proj, p)} → ${m[1]}`); } } } };
  scan(path.join(proj, '.claude'));
  assert.deepStrictEqual([...new Set(missing)], []);
});
t('agent files have name/description/tools frontmatter', () => {
  const dir = path.join(proj, '.claude', 'agents');
  for (const f of fs.readdirSync(dir)) {
    const text = fs.readFileSync(path.join(dir, f), 'utf8');
    assert(/^---\nname: bcr-[a-z-]+\ndescription: .+\ntools: .+/m.test(text), f);
    assert.strictEqual(/^---\nname: (bcr-[a-z-]+)/.exec(text)[1] + '.md', f);
  }
});
t('commands have description frontmatter', () => {
  const dir = path.join(proj, '.claude', 'commands');
  const n = fs.readdirSync(dir).length;
  assert(n >= 25, 'expected >= 25 commands, got ' + n);
  for (const f of fs.readdirSync(dir)) assert(/^---\ndescription: .+/m.test(fs.readFileSync(path.join(dir, f), 'utf8')), f);
});
t('agents referenced in workflows/commands exist', () => {
  const agents = new Set(fs.readdirSync(path.join(proj, '.claude', 'agents')).map(f => f.replace(/\.md$/, '')));
  const missing = [];
  const scan = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) scan(p); else if (p.endsWith('.md')) { for (const m of fs.readFileSync(p, 'utf8').matchAll(/`(bcr-[a-z-]+)`/g)) { const n = m[1]; if (/^bcr-(tools|guard|post-edit|session-start)$/.test(n)) continue; if (!agents.has(n)) missing.push(`${path.basename(p)} → ${n}`); } } } };
  scan(path.join(proj, '.claude', 'bcr', 'workflows'));
  scan(path.join(proj, '.claude', 'commands'));
  assert.deepStrictEqual([...new Set(missing)], []);
});
t('hooks registered once and idempotent on reinstall', () => {
  run('node', [path.join(REPO, 'install.js'), '--dir', proj]);
  const s = JSON.parse(fs.readFileSync(path.join(proj, '.claude', 'settings.json'), 'utf8'));
  assert.strictEqual(s.hooks.PreToolUse.length, 1);
  assert.strictEqual(s.hooks.PostToolUse.length, 1);
  assert.strictEqual(s.hooks.SessionStart.length, 1);
  assert(s.hooks.PreToolUse[0].hooks[0].command.includes('$CLAUDE_PROJECT_DIR/.claude/bcr/hooks/bcr-guard.js'));
});
t('existing user hooks are preserved', () => {
  const sp = path.join(proj, '.claude', 'settings.json');
  const s = JSON.parse(fs.readFileSync(sp, 'utf8'));
  s.hooks.PreToolUse.push({ matcher: 'Bash', hooks: [{ type: 'command', command: 'echo user-hook' }] });
  s.permissions = { allow: ['Bash(make:*)'] };
  fs.writeFileSync(sp, JSON.stringify(s));
  run('node', [path.join(REPO, 'install.js'), '--dir', proj]);
  const s2 = JSON.parse(fs.readFileSync(sp, 'utf8'));
  assert(s2.hooks.PreToolUse.some(e => e.hooks.some(h => h.command === 'echo user-hook')));
  assert.deepStrictEqual(s2.permissions, { allow: ['Bash(make:*)'] });
  assert.strictEqual(s2.hooks.PreToolUse.filter(e => e.hooks.some(h => /bcr-guard/.test(h.command))).length, 1);
});

console.log('\nProject init / state / phases');
t('init creates .bcr skeleton', () => {
  const r = bt('init', '--name', 'FlowBat Controller');
  assert.strictEqual(r.code, 0, r.out);
  for (const f of ['config.json', 'GLOSSARY.md', 'SAFETY.md', 'STATE.md', 'icd/INDEX.md', 'deviations/DEVIATIONS.md']) assert(fs.existsSync(path.join(proj, '.bcr', f)), f);
  assert.strictEqual(JSON.parse(fs.readFileSync(path.join(proj, '.bcr', 'config.json'), 'utf8')).project.name, 'FlowBat Controller');
});
t('init is non-destructive', () => {
  fs.appendFileSync(path.join(proj, '.bcr', 'PROJECT.md'), '\nKEEP-ME\n');
  bt('init');
  assert(fs.readFileSync(path.join(proj, '.bcr', 'PROJECT.md'), 'utf8').includes('KEEP-ME'));
});
t('state set/get/log', () => {
  assert.strictEqual(bt('state', 'set', 'project=FlowBat', 'current_phase=1', 'next_action=/bcr-discuss-phase 1').code, 0);
  assert.strictEqual(bt('state', 'get', 'current_phase').stdout.trim(), '1');
  assert.strictEqual(bt('state', 'get', 'next_action').stdout.trim(), '/bcr-discuss-phase 1');
  bt('state', 'log', '/bcr-new-project', 'initialised');
  const st = fs.readFileSync(path.join(proj, '.bcr', 'STATE.md'), 'utf8');
  assert(/\| \/bcr-new-project \| initialised \|/.test(st));
  assert(/# Project state/.test(st));
});
t('phase create/dir/list/next-number incl. decimal phases', () => {
  assert.strictEqual(bt('phase', 'create', '1', 'Stack measurement & protection').stdout.trim(), '.bcr/phases/01-stack-measurement-protection');
  bt('phase', 'create', '2', 'Pump control');
  assert.strictEqual(bt('phase', 'create', '1.1', 'Hotfix').stdout.trim(), '.bcr/phases/01.1-hotfix');
  assert.strictEqual(bt('phase', 'dir', '01').stdout.trim(), '.bcr/phases/01-stack-measurement-protection');
  assert.strictEqual(bt('phase', 'next-number').stdout.trim(), '3');
  const list = bt('phase', 'list').stdout;
  assert(list.indexOf('1.1') > list.indexOf('stack') && list.indexOf('1.1') < list.indexOf('pump'));
  assert.notStrictEqual(bt('phase', 'dir', '9').code, 0);
});

console.log('\nTraceability with custom nomenclature');
const cfgPath = path.join(proj, '.bcr', 'config.json');
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
cfg.paths.source = ['fw/src'];
cfg.paths.tests = ['fw/test'];
cfg.targets = [{ id: 'stack-ctrl', subsystem: 'BMS', source: ['fw/src'], tests: ['fw/test'] }];
cfg.safety.protected_paths = ['fw/src/protection/**', 'fw/src/limits.h'];
cfg.safety.integrity_scheme = 'IEC 61508 SIL 2 (protection functions)';
cfg.gates = [
  { id: 'build', name: 'Build', kind: 'auto', required: true, command: 'node -e "process.exit(0)"' },
  { id: 'unit', name: 'Unit', kind: 'auto', required: true, command: { 'stack-ctrl': 'node -e "console.log(\'ok\')"', 'pump-ctrl': 'node -e "process.exit(3)"' } },
  { id: 'static', name: 'Static', kind: 'auto', required: false, command: '' },
  { id: 'hil', name: 'HIL', kind: 'manual', required: true },
  { id: 'mil', name: 'MIL', kind: 'n/a', required: false },
];
fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2));

w('.bcr/SAFETY.md', `# Safety analysis

## 2. Hazard log

| ID | Hazard | Operating situation | Causes | Consequences | Severity | Likelihood | Risk | Status |
|---|---|---|---|---|---|---|---|---|
| HAZ-001 | Electrolyte over-temperature in a stack | charging | pump failure | thermal damage, leak | high | medium | SIL 2 | approved |
| HAZ-002 | Hydrogen accumulation in the hall | any | side reactions | deflagration | high | low | SIL 2 | approved |

## 3. Safety goals

### SG-001 — Prevent stack over-temperature from causing a leak
- Mitigates: HAZ-001
- Integrity: SIL 2
- Status: approved

## 4. Safety requirements

### SR-001 — Stop charging on confirmed electrolyte over-temperature
- Statement: The stack controller shall command the bay safe state within 2 s when electrolyte temperature exceeds T_ELYTE_TRIP for T_DEB.
- Derived from: SG-001
- Integrity: SIL 2
- Allocation: SW (target: stack-ctrl)
- Verification: T @ unit, hil
- Status: approved

### SR-002 — Mechanical pressure relief on each stack
- Derived from: SG-001
- Allocation: HW
- Verification: I
- Status: approved
`);
w('.bcr/REQUIREMENTS.md', `# Requirements

## Stack controller

### REQ-STK-001 — Report stack OCV every 1 s
- Statement: The stack controller shall publish reference-cell OCV every 1 s.
- Type: functional
- Derived from: stakeholder
- Safety: no
- Allocation: SW (target: stack-ctrl)
- Verification: T @ unit
- Phase: 1
- Status: approved

### REQ-STK-002 — Debounce over-temperature
- Statement: Over-temperature shall be confirmed for T_DEB before trip.
- Derived from: SR-001
- Allocation: SW (target: stack-ctrl)
- Verification: T @ unit
- Phase: 1
- Status: approved

### REQ-STK-003 — Future pump diagnostics
- Statement: TBD
- Phase: 2
- Status: proposed
`);
w('.bcr/ROADMAP.md', `# Roadmap

| Phase | Name | Goal | Requirements (IDs) | Depends on | Gates required | Status |
|---|---|---|---|---|---|---|
| 1 | Stack measurement | | REQ-STK-001, REQ-STK-002, SR-001 | — | build, unit, hil | planned |

### Phase 1: Stack measurement
- Requirements: REQ-STK-001, REQ-STK-002, SR-001
`);
w('fw/src/protection/otemp.c', `#include "limits.h"
/* @req SR-001, REQ-STK-002 */
void otemp_step(void) { }
`);
w('fw/src/ocv.c', '// @implements REQ-STK-001\nvoid ocv(void){}\n// @req REQ-GHOST-009\n');
w('fw/test/test_otemp.c', '/* @verifies REQ-STK-002 */\n');
w('fw/test/test_ocv.py', '# @tests REQ-STK-001\n');
w('docs/not-scanned.c', '/* @req REQ-STK-777 */\n');

t('trace build writes CSV and report', () => {
  const r = bt('trace', 'build');
  assert.strictEqual(r.code, 0, r.out);
  const csv = fs.readFileSync(path.join(proj, '.bcr', 'TRACE.csv'), 'utf8');
  assert(/^SR-001,safety_requirement,/m.test(csv));
  assert(fs.existsSync(path.join(proj, '.bcr', 'TRACE-REPORT.md')));
});
t('table-defined hazards, heading-defined goals/requirements and parent links parsed', () => {
  const { buildTrace } = require(path.join(proj, '.claude', 'bcr', 'bin', 'bcr-tools.js'));
  const L = require(path.join(proj, '.claude', 'bcr', 'bin', 'lib.js'));
  const tr = buildTrace(proj, L.loadConfig(proj));
  assert(tr.items.has('HAZ-001') && tr.items.has('HAZ-002'));
  assert.deepStrictEqual(tr.items.get('SG-001').parents, ['HAZ-001']);
  assert(tr.items.get('SG-001').children.includes('SR-001'));
  assert.deepStrictEqual(tr.items.get('SR-001').implementedIn, ['fw/src/protection/otemp.c:2']);
  assert.strictEqual(tr.items.get('REQ-STK-002').safety, true, 'inherits safety from SR parent');
  assert.strictEqual(tr.items.get('REQ-STK-001').safety, false);
  assert.strictEqual(tr.items.get('SR-002').software, false, 'HW allocation');
  assert.strictEqual(tr.items.get('REQ-STK-001').verifiedBy.length, 1);
  assert(!tr.items.has('REQ-STK-777'));
});
t('trace check flags orphan tag as error and exits 1', () => {
  const r = bt('trace', 'check');
  assert.strictEqual(r.code, 1, r.out);
  assert(/REQ-GHOST-009/.test(r.out));
  assert(/HAZ-002 hazard has no safety goal/.test(r.out));
  assert(/SR-001 is safety-related and has no test/.test(r.out));
  assert(!/REQ-STK-003/.test(r.out), 'proposed items are not coverage gaps');
  assert(!/SR-002 has no implementation/.test(r.out), 'HW items do not need code');
});
t('phase-scoped check uses roadmap scope', () => {
  fs.writeFileSync(path.join(proj, 'fw/src/ocv.c'), '// @implements REQ-STK-001\nvoid ocv(void){}\n');
  const r = bt('trace', 'check', '--phase', '1');
  assert(/phase 1 \(3 IDs\)/.test(r.out), r.out);
  assert(/CRITICAL \(1\)/.test(r.out), r.out);
  assert.strictEqual(r.code, 1);
});
t('evidence rows in RESULTS.md close the safety gap', () => {
  w('.bcr/phases/01-stack-measurement-protection/TEST-PROCEDURES.md', '# procs\n\n### TC-001 — Over-temperature trip on HIL\n- Verifies: SR-001\n');
  w('.bcr/phases/01-stack-measurement-protection/RESULTS.md', `# results

| TC | Verifies | Gate | Result | Software version | Rig | Date | Tester | Evidence | Notes |
|---|---|---|---|---|---|---|---|---|---|
| TC-001 | SR-001 | hil | **PASS** | abc123 | rig-1 | 2026-11-29 | A. Tester | logs/tc1.csv | |
`);
  const r = bt('trace', 'check', '--phase', '1');
  assert.strictEqual(r.code, 0, r.out);
  assert(/CRITICAL \(0\)/.test(r.out));
});
t('FAIL evidence on safety item is an error', () => {
  fs.appendFileSync(path.join(proj, '.bcr/phases/01-stack-measurement-protection/RESULTS.md'), '| TC-001 | SR-001 | hil | FAIL | abc124 | rig-1 | 2026-11-30 | A. Tester | logs/tc1b.csv | regression |\n');
  const r = bt('trace', 'check', '--phase', '1');
  assert.strictEqual(r.code, 1);
  assert(/SR-001 latest evidence is FAIL/.test(r.out));
  const p = path.join(proj, '.bcr/phases/01-stack-measurement-protection/RESULTS.md');
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8').split('\n').filter(l => !l.includes('regression')).join('\n'));
});
t('duplicate definitions are errors', () => {
  fs.appendFileSync(path.join(proj, '.bcr/REQUIREMENTS.md'), '\n### REQ-STK-001 — duplicate\n- Status: approved\n');
  const r = bt('trace', 'check');
  assert(/Duplicate definition of REQ-STK-001/.test(r.out));
  const p = path.join(proj, '.bcr/REQUIREMENTS.md');
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/\n### REQ-STK-001 — duplicate\n- Status: approved\n/, ''));
});
t('trace-links.csv links models/hardware', () => {
  fs.appendFileSync(path.join(proj, '.bcr/trace-links.csv'), 'models/stack_thermal.slx,verifies,REQ-STK-001,MIL harness\n');
  const { buildTrace } = require(path.join(proj, '.claude', 'bcr', 'bin', 'bcr-tools.js'));
  const L = require(path.join(proj, '.claude', 'bcr', 'bin', 'lib.js'));
  const tr = buildTrace(proj, L.loadConfig(proj));
  assert(tr.items.get('REQ-STK-001').verifiedBy.includes('models/stack_thermal.slx'));
});
t('trace impact by ID and by file', () => {
  const a = bt('trace', 'impact', 'SG-001').stdout;
  assert(/Upstream:\s+HAZ-001/.test(a) && /SR-001/.test(a) && /otemp\.c/.test(a) && /Safety-related/.test(a));
  const b = bt('trace', 'impact', 'fw/src/protection/otemp.c').stdout;
  assert(/=== SR-001/.test(b) && /=== REQ-STK-002/.test(b));
});
t('next-id respects scope and padding', () => {
  assert.strictEqual(bt('next-id', 'REQ', 'STK').stdout.trim(), 'REQ-STK-004');
  assert.strictEqual(bt('next-id', 'requirement', 'PMP').stdout.trim(), 'REQ-PMP-001');
  assert.strictEqual(bt('next-id', 'HAZ').stdout.trim(), 'HAZ-003');
  assert.strictEqual(bt('next-id', 'TC').stdout.trim(), 'TC-002');
});
t('custom ID prefixes work', () => {
  const c = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  c.ids.requirement = 'SWR';
  fs.writeFileSync(cfgPath, JSON.stringify(c, null, 2));
  w('.bcr/changes/extra.md', '### SWR-EMS-001 — custom prefix item\n- Status: proposed\n');
  const { buildTrace } = require(path.join(proj, '.claude', 'bcr', 'bin', 'bcr-tools.js'));
  const L = require(path.join(proj, '.claude', 'bcr', 'bin', 'lib.js'));
  const tr = buildTrace(proj, L.loadConfig(proj));
  assert(tr.items.has('SWR-EMS-001'));
  c.ids.requirement = 'REQ';
  fs.writeFileSync(cfgPath, JSON.stringify(c, null, 2));
  fs.unlinkSync(path.join(proj, '.bcr/changes/extra.md'));
});
t('dvp export', () => {
  const r = bt('dvp', 'export');
  assert.strictEqual(r.code, 0, r.out);
  const csv = fs.readFileSync(path.join(proj, '.bcr', 'DVP-EXPORT.csv'), 'utf8');
  assert(/^SR-001,safety_requirement,.*,yes,approved,T,"unit, hil",/m.test(csv), csv);
  assert(/TC-001/.test(csv));
});

console.log('\nGates');
t('gates run executes auto gates per target and fails on required failure', () => {
  const r = bt('gates', 'run', '--phase', '1');
  assert.strictEqual(r.code, 1, r.out);
  assert(/build\s+-\s+PASS/.test(r.out), r.out);
  assert(/unit\s+stack-ctrl\s+PASS/.test(r.out), r.out);
  assert(/unit\s+pump-ctrl\s+FAIL/.test(r.out), r.out);
  assert(/static\s+-\s+NOT_CONFIGURED/.test(r.out), r.out);
  const res = JSON.parse(fs.readFileSync(path.join(proj, '.bcr/phases/01-stack-measurement-protection/gates/results.json'), 'utf8'));
  assert(res.latest['unit@stack-ctrl'].status === 'PASS');
  assert(fs.existsSync(path.join(proj, '.bcr/phases/01-stack-measurement-protection/gates/unit-pump-ctrl.log')));
});
t('gates run --target and --only', () => {
  const r = bt('gates', 'run', '--phase', '1', '--only', 'unit', '--target', 'stack-ctrl');
  assert.strictEqual(r.code, 0, r.out);
});
t('gates record manual + waiver rules + status verdict', () => {
  assert.notStrictEqual(bt('gates', 'record', 'hil', 'WAIVED', '--phase', '1').code, 0);
  assert.strictEqual(bt('gates', 'record', 'hil', 'PASS', '--phase', '1', '--evidence', 'RESULTS.md', '--by', 'A. Tester').code, 0);
  const s = bt('gates', 'status', '--phase', '1').stdout;
  assert(/hil\s+manual\s+yes\s+PASS/.test(s), s);
  assert(/unit\s+auto\s+yes\s+FAIL/.test(s), s);
  assert(/All required gates passed or waived: NO/.test(s));
});
t('unknown gate rejected', () => {
  assert.notStrictEqual(bt('gates', 'record', 'nope', 'PASS', '--phase', '1').code, 0);
});

console.log('\nGuard hook');
const guard = path.join(proj, '.claude', 'bcr', 'hooks', 'bcr-guard.js');
const hook = (file, input, extraEnv) => run('node', [file], { input: JSON.stringify(input), cwd: proj, env: extraEnv });
const decision = r => { if (!r.stdout.trim()) return 'allow'; return JSON.parse(r.stdout).hookSpecificOutput.permissionDecision; };
t('unprotected edit is allowed silently', () => {
  assert.strictEqual(decision(hook(guard, { tool_name: 'Edit', tool_input: { file_path: path.join(proj, 'fw/src/ocv.c') }, cwd: proj })), 'allow');
});
t('protected edit asks in ask mode', () => {
  const r = hook(guard, { tool_name: 'Write', tool_input: { file_path: 'fw/src/protection/otemp.c' }, cwd: proj });
  assert.strictEqual(decision(r), 'ask');
  assert(/protected path/.test(r.stdout));
});
t('config.json edits always ask; approvals dir always denied', () => {
  assert.strictEqual(decision(hook(guard, { tool_name: 'Edit', tool_input: { file_path: '.bcr/config.json' }, cwd: proj })), 'ask');
  assert.strictEqual(decision(hook(guard, { tool_name: 'Write', tool_input: { file_path: '.bcr/approvals/active.json' }, cwd: proj })), 'deny');
});
t('bash: approve is denied; write to protected path asks; read is allowed', () => {
  assert.strictEqual(decision(hook(guard, { tool_name: 'Bash', tool_input: { command: 'node .claude/bcr/bin/bcr-tools.js approve --cr CR-1 --paths "**"' }, cwd: proj })), 'deny');
  assert.strictEqual(decision(hook(guard, { tool_name: 'Bash', tool_input: { command: 'sed -i s/10/20/ fw/src/limits.h' }, cwd: proj })), 'ask');
  assert.strictEqual(decision(hook(guard, { tool_name: 'Bash', tool_input: { command: 'echo x > fw/src/protection/otemp.c' }, cwd: proj })), 'ask');
  assert.strictEqual(decision(hook(guard, { tool_name: 'Bash', tool_input: { command: 'cat fw/src/protection/otemp.c' }, cwd: proj })), 'allow');
  assert.strictEqual(decision(hook(guard, { tool_name: 'Bash', tool_input: { command: 'cppcheck fw/src/protection/otemp.c' }, cwd: proj })), 'allow');
});
t('deny mode: blocked until a human approval exists, then allowed; approval expires', () => {
  const c = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  c.safety.protection_mode = 'deny';
  fs.writeFileSync(cfgPath, JSON.stringify(c, null, 2));
  const inp = { tool_name: 'Edit', tool_input: { file_path: 'fw/src/protection/otemp.c' }, cwd: proj };
  assert.strictEqual(decision(hook(guard, inp)), 'deny');
  const refused = run('node', [tools, 'approve', '--cr', 'CR-001', '--paths', 'fw/src/protection/**'], { cwd: proj, env: { CLAUDECODE: '1' } });
  assert.notStrictEqual(refused.code, 0, 'approve refuses inside Claude Code');
  const ok = bt('approve', '--cr', 'CR-001', '--paths', 'fw/src/protection/**', '--hours', '1', '--by', 'Safety Owner');
  assert.strictEqual(ok.code, 0, ok.out);
  assert.strictEqual(decision(hook(guard, inp)), 'allow');
  assert.strictEqual(decision(hook(guard, { tool_name: 'Edit', tool_input: { file_path: 'fw/src/limits.h' }, cwd: proj })), 'deny', 'approval is path-scoped');
  const ap = path.join(proj, '.bcr/approvals/active.json');
  const list = JSON.parse(fs.readFileSync(ap, 'utf8')); list[0].expires = '2000-01-01T00:00:00Z'; fs.writeFileSync(ap, JSON.stringify(list));
  assert.strictEqual(decision(hook(guard, inp)), 'deny');
  c.safety.protection_mode = 'ask';
  fs.writeFileSync(cfgPath, JSON.stringify(c, null, 2));
});
t('outside a BCR project the guard does nothing', () => {
  const r = run('node', [guard], { input: JSON.stringify({ tool_name: 'Write', tool_input: { file_path: '/tmp/x.c' }, cwd: tmp }), cwd: tmp });
  assert.strictEqual(decision(r), 'allow');
});
t('malformed input fails open', () => {
  const r = run('node', [guard], { input: 'not json', cwd: proj });
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.stdout, '');
});
t('protected command reports matches', () => {
  assert(/PROTECTED fw\/src\/limits\.h/.test(bt('protected', 'fw/src/limits.h').stdout));
  assert(/not protected/.test(bt('protected', 'fw/src/ocv.c').stdout));
});

console.log('\nPost-edit and session hooks');
const post = path.join(proj, '.claude', 'bcr', 'hooks', 'bcr-post-edit.js');
t('post-edit logs edits and passes when no fast_check', () => {
  const r = hook(post, { tool_name: 'Edit', tool_input: { file_path: 'fw/src/protection/otemp.c' }, cwd: proj });
  assert.strictEqual(r.code, 0, r.out);
  assert(/fw\/src\/protection\/otemp\.c\tPROTECTED/.test(fs.readFileSync(path.join(proj, '.bcr/logs/edits.log'), 'utf8')));
});
t('post-edit fast_check failure feeds back with exit 2', () => {
  const c = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  c.fast_check = { command: 'node -e "const f=process.argv[1]; if(require(\'fs\').readFileSync(f,\'utf8\').includes(\'TODO\')){console.error(\'TODO found in \'+f);process.exit(1)}" {file}', match: ['**/*.c'], timeout_seconds: 30 };
  fs.writeFileSync(cfgPath, JSON.stringify(c, null, 2));
  w('fw/src/bad.c', '// TODO\n');
  const r = hook(post, { tool_name: 'Write', tool_input: { file_path: 'fw/src/bad.c' }, cwd: proj });
  assert.strictEqual(r.code, 2, r.out);
  assert(/TODO found/.test(r.stderr));
  w('fw/src/good.c', 'int x;\n');
  assert.strictEqual(hook(post, { tool_name: 'Write', tool_input: { file_path: 'fw/src/good.c' }, cwd: proj }).code, 0);
  assert.strictEqual(hook(post, { tool_name: 'Write', tool_input: { file_path: 'README.md' }, cwd: proj }).code, 0, 'non-matching files skipped');
});
t('session-start prints status', () => {
  const r = hook(path.join(proj, '.claude', 'bcr', 'hooks', 'bcr-session-start.js'), { cwd: proj });
  assert(/BCR project detected: FlowBat/.test(r.stdout) && /Next action: \/bcr-discuss-phase 1/.test(r.stdout), r.stdout);
});

console.log('\nConfig / doctor / help');
t('config validate passes and catches bad kinds', () => {
  assert.strictEqual(bt('config', 'validate').code, 0);
  const c = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  const saved = JSON.stringify(c, null, 2);
  c.gates.push({ id: 'build', kind: 'sometimes' });
  fs.writeFileSync(cfgPath, JSON.stringify(c));
  const r = bt('config', 'validate');
  assert.strictEqual(r.code, 1);
  assert(/Duplicate gate id/.test(r.out) && /invalid kind/.test(r.out));
  fs.writeFileSync(cfgPath, saved);
});
t('config get dotted path', () => {
  assert.strictEqual(bt('config', 'get', 'safety.protection_mode').stdout.trim(), 'ask');
});
t('doctor runs', () => {
  const r = bt('doctor');
  assert(/Hooks registered/.test(r.out) && /Paths resolved/.test(r.out) && /trace:/.test(r.out), r.out);
});
t('help and unknown command', () => {
  assert(/Traceability/.test(bt('help').stdout));
  assert.strictEqual(bt('frobnicate').code, 2);
});

console.log('\nGlobal install + uninstall (in a fake HOME)');
t('global install references absolute paths and uninstall cleans up', () => {
  const home = path.join(tmp, 'home');
  fs.mkdirSync(home);
  const env = { HOME: home, USERPROFILE: home };
  const r = run('node', [path.join(REPO, 'install.js'), '--global'], { env });
  assert.strictEqual(r.code, 0, r.out);
  const cmd = fs.readFileSync(path.join(home, '.claude', 'commands', 'bcr-help.md'), 'utf8');
  assert(cmd.includes(path.join(home, '.claude', 'bcr').split(path.sep).join('/') + '/bin/bcr-tools.js'));
  const s = JSON.parse(fs.readFileSync(path.join(home, '.claude', 'settings.json'), 'utf8'));
  assert(s.hooks.PreToolUse[0].hooks[0].command.includes(path.join(home, '.claude', 'bcr', 'hooks').split(path.sep).join('/')));
  const u = run('node', [path.join(REPO, 'install.js'), '--global', '--uninstall'], { env });
  assert.strictEqual(u.code, 0, u.out);
  assert(!fs.existsSync(path.join(home, '.claude', 'commands', 'bcr-help.md')));
  assert(!fs.existsSync(path.join(home, '.claude', 'bcr')));
  const s2 = JSON.parse(fs.readFileSync(path.join(home, '.claude', 'settings.json'), 'utf8'));
  assert(!s2.hooks);
});

console.log(`\n${passed} passed, ${failed} failed`);
if (!process.env.BCR_KEEP_TMP) fs.rmSync(tmp, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
