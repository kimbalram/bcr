#!/usr/bin/env node
'use strict';
/*
 * bcr-tools — deterministic helpers for BCR (Battery CodeR).
 * Node >= 18, no dependencies. Usable from Claude Code workflows and from CI.
 * Run `node bcr-tools.js help` for usage.
 */

const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const L = require('./lib');

const VERSION = (L.readText(path.join(L.BCR_HOME, 'VERSION'), '0.0.0') || '0.0.0').trim();

/* ------------------------------------------------------------------ */
/* CLI plumbing                                                        */
/* ------------------------------------------------------------------ */

function parseArgs(argv) {
  const pos = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq > 0) { flags[a.slice(2, eq)] = a.slice(eq + 1); continue; }
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) { flags[key] = next; i++; }
      else flags[key] = true;
    } else pos.push(a);
  }
  return { pos, flags };
}

class UserError extends Error {}

function fail(msg) { throw new UserError(msg); }

function requireRoot() {
  const root = L.findRoot(process.cwd());
  if (!root) fail('No BCR project found (no .bcr/config.json here or in parent directories). Run /bcr-new-project or `bcr-tools init`.');
  return root;
}

function rel(root, p) { return L.toPosix(path.relative(root, p)); }

function table(rows, headers) {
  const all = [headers, ...rows].map(r => r.map(c => String(c === undefined || c === null ? '' : c)));
  const w = headers.map((_, i) => Math.max(...all.map(r => r[i].length)));
  const line = r => r.map((c, i) => c.padEnd(w[i])).join('  ');
  return [line(all[0]), w.map(n => '-'.repeat(n)).join('  '), ...all.slice(1).map(line)].join('\n');
}

function git(root, args) {
  try {
    return cp.execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch { return null; }
}

function gitInfo(root) {
  const commit = git(root, ['rev-parse', '--short=12', 'HEAD']);
  const dirty = commit ? (git(root, ['status', '--porcelain']) || '').length > 0 : null;
  return { commit: commit || 'n/a', dirty };
}

/* ------------------------------------------------------------------ */
/* init                                                                */
/* ------------------------------------------------------------------ */

function cmdInit(args) {
  const root = path.resolve(args.flags.dir || process.cwd());
  const bcr = path.join(root, '.bcr');
  const T = path.join(L.BCR_HOME, 'templates');
  const dirs = ['research', 'codebase', 'phases', 'icd', 'deviations', 'changes', 'quick', 'debug',
    'releases', 'logs', 'profiles', 'reviews', 'gates', 'approvals'];
  for (const d of dirs) fs.mkdirSync(path.join(bcr, d), { recursive: true });
  const copies = [
    ['PROJECT.md', 'PROJECT.md'], ['GLOSSARY.md', 'GLOSSARY.md'], ['SYSTEM.md', 'SYSTEM.md'],
    ['TARGETS.md', 'TARGETS.md'], ['STANDARDS.md', 'STANDARDS.md'], ['SAFETY.md', 'SAFETY.md'],
    ['REQUIREMENTS.md', 'REQUIREMENTS.md'], ['ROADMAP.md', 'ROADMAP.md'], ['STATE.md', 'STATE.md'],
    ['config.json', 'config.json'], ['ICD-INDEX.md', 'icd/INDEX.md'],
    ['DEVIATIONS.md', 'deviations/DEVIATIONS.md'], ['trace-links.csv', 'trace-links.csv'],
  ];
  const created = [];
  for (const [src, dst] of copies) {
    const target = path.join(bcr, dst);
    if (L.exists(target) && !args.flags.force) continue;
    L.writeText(target, L.readText(path.join(T, src), ''));
    created.push('.bcr/' + dst);
  }
  const gi = path.join(bcr, '.gitignore');
  if (!L.exists(gi)) L.writeText(gi, '# BCR: local logs are not evidence\nlogs/\n');
  if (args.flags.name) {
    const cfgPath = path.join(bcr, 'config.json');
    const cfg = JSON.parse(L.readText(cfgPath));
    cfg.project = cfg.project || {};
    cfg.project.name = String(args.flags.name);
    L.writeText(cfgPath, JSON.stringify(cfg, null, 2) + '\n');
  }
  stateSet(root, { last_updated: L.nowIso() }, true);
  console.log(created.length ? 'Created:\n  ' + created.join('\n  ') : 'Nothing to create (.bcr already initialised).');
}

/* ------------------------------------------------------------------ */
/* state                                                               */
/* ------------------------------------------------------------------ */

function statePath(root) { return path.join(root, '.bcr', 'STATE.md'); }

function stateRead(root) {
  const t = L.readText(statePath(root), '');
  return L.parseFrontmatter(t);
}

function stateSet(root, kv, quiet) {
  const p = statePath(root);
  let text = L.readText(p);
  if (text === null) text = L.readText(path.join(L.BCR_HOME, 'templates', 'STATE.md'), '---\n---\n# Project state\n');
  const fm = L.parseFrontmatter(text);
  const data = { ...fm.data, ...kv, last_updated: L.nowIso() };
  L.writeText(p, L.serializeFrontmatter(data) + (fm.hasFrontmatter ? fm.body : text));
  if (!quiet) console.log('STATE updated: ' + Object.keys(kv).join(', '));
}

function cmdState(args) {
  const root = requireRoot();
  const sub = args.pos[1] || 'get';
  if (sub === 'get') {
    const { data } = stateRead(root);
    if (args.pos[2]) console.log(data[args.pos[2]] === undefined ? '' : data[args.pos[2]]);
    else console.log(JSON.stringify(data, null, 2));
  } else if (sub === 'set') {
    const kv = {};
    for (const a of args.pos.slice(2)) {
      const eq = a.indexOf('=');
      if (eq < 1) fail(`Bad assignment "${a}" (expected key=value)`);
      kv[a.slice(0, eq)] = a.slice(eq + 1);
    }
    if (!Object.keys(kv).length) fail('state set needs key=value pairs');
    stateSet(root, kv);
  } else if (sub === 'log') {
    const command = args.pos[2] || '';
    const outcome = args.pos[3] || '';
    const p = statePath(root);
    let text = L.readText(p, '');
    const row = `| ${L.today()} | ${command.replace(/\|/g, '/')} | ${outcome.replace(/\|/g, '/')} |`;
    const idx = text.indexOf('## Session log');
    if (idx >= 0) {
      text = text.replace(/\s*$/, '') + '\n' + row + '\n';
    } else {
      text = text.replace(/\s*$/, '') + '\n\n## Session log\n\n| Date | Command | Outcome |\n|---|---|---|\n' + row + '\n';
    }
    L.writeText(p, text);
    stateSet(root, { last_command: command }, true);
    console.log('Logged: ' + row);
  } else fail('Unknown state subcommand: ' + sub);
}

/* ------------------------------------------------------------------ */
/* phases                                                              */
/* ------------------------------------------------------------------ */

function phasesDir(root) { return path.join(root, '.bcr', 'phases'); }

function normPhase(n) {
  const s = String(n).trim();
  if (!/^\d+(\.\d+)?$/.test(s)) fail(`Invalid phase number "${n}"`);
  const [i, d] = s.split('.');
  return String(parseInt(i, 10)) + (d !== undefined ? '.' + String(parseInt(d, 10)) : '');
}

function padPhase(n) {
  const [i, d] = normPhase(n).split('.');
  return i.padStart(2, '0') + (d !== undefined ? '.' + d : '');
}

function listPhases(root) {
  const dir = phasesDir(root);
  if (!L.exists(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter(e => e.isDirectory() && /^\d+(\.\d+)?-/.test(e.name))
    .map(e => {
      const m = /^(\d+(?:\.\d+)?)-(.*)$/.exec(e.name);
      return { number: normPhase(m[1]), slug: m[2], dir: path.join(dir, e.name), name: e.name };
    })
    .sort((a, b) => parseFloat(a.number) - parseFloat(b.number));
}

function findPhase(root, n) {
  const want = normPhase(n);
  return listPhases(root).find(p => p.number === want) || null;
}

function slugify(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'phase';
}

function phasePlans(phase) {
  if (!L.exists(phase.dir)) return [];
  return fs.readdirSync(phase.dir).filter(f => /-PLAN\.md$/.test(f) && f !== 'PLAN-CHECK.md').sort().map(f => {
    const fm = L.parseFrontmatter(L.readText(path.join(phase.dir, f), ''));
    return { file: f, ...fm.data };
  });
}

function phaseVerdict(phase) {
  const t = L.readText(path.join(phase.dir, 'VERIFICATION.md'));
  if (!t) return '';
  const m = /\*\*\s*(VERIFIED WITH WAIVERS|VERIFIED|NOT VERIFIED|PENDING MANUAL GATES)\s*\*\*/.exec(t);
  return m ? m[1] : 'present';
}

function cmdPhase(args) {
  const root = requireRoot();
  const sub = args.pos[1] || 'list';
  if (sub === 'list') {
    const rows = listPhases(root).map(p => {
      const plans = phasePlans(p);
      const done = plans.filter(x => x.status === 'done').length;
      const has = f => (L.exists(path.join(p.dir, f)) ? '✓' : '');
      return [p.number, p.slug, has('CONTEXT.md'), has('RESEARCH.md'), `${done}/${plans.length}`, phaseVerdict(p)];
    });
    if (!rows.length) { console.log('No phase directories yet.'); return; }
    console.log(table(rows, ['Phase', 'Name', 'Context', 'Research', 'Plans done', 'Verification']));
  } else if (sub === 'dir') {
    if (!args.pos[2]) fail('phase dir <N>');
    const p = findPhase(root, args.pos[2]);
    if (!p) fail(`Phase ${args.pos[2]} has no directory. Create it with: bcr-tools phase create ${args.pos[2]} "<name>"`);
    console.log(rel(root, p.dir));
  } else if (sub === 'create') {
    const n = args.pos[2];
    const name = args.pos.slice(3).join(' ');
    if (!n || !name) fail('phase create <N> "<name>"');
    const existing = findPhase(root, n);
    if (existing) { console.log(rel(root, existing.dir) + ' (exists)'); return; }
    const dir = path.join(phasesDir(root), `${padPhase(n)}-${slugify(name)}`);
    fs.mkdirSync(path.join(dir, 'gates'), { recursive: true });
    console.log(rel(root, dir));
  } else if (sub === 'next-number') {
    const ints = listPhases(root).map(p => parseInt(p.number, 10));
    let maxRoadmap = 0;
    const rm = L.readText(path.join(root, '.bcr', 'ROADMAP.md'), '');
    for (const m of rm.matchAll(/^###\s+Phase\s+(\d+)\b/gm)) maxRoadmap = Math.max(maxRoadmap, parseInt(m[1], 10));
    console.log(String(Math.max(0, maxRoadmap, ...ints) + 1));
  } else fail('Unknown phase subcommand: ' + sub);
}

/* ------------------------------------------------------------------ */
/* IDs                                                                 */
/* ------------------------------------------------------------------ */

function resolvePrefix(config, p) {
  const map = L.idPrefixes(config);
  if (map[p]) return map[p];
  return String(p).toUpperCase();
}

function cmdNextId(args) {
  const root = requireRoot();
  const config = L.loadConfig(root);
  if (!args.pos[1]) fail('next-id <PREFIX|kind> [SCOPE]');
  const prefix = resolvePrefix(config, args.pos[1]);
  const scope = args.pos[2] ? String(args.pos[2]).toUpperCase() : '';
  const head = scope ? `${prefix}-${scope}-` : `${prefix}-`;
  const re = new RegExp('\\b' + L.escapeRe(head) + '(\\d+)\\b', 'g');
  let max = 0;
  const files = L.walk(path.join(root, '.bcr')).filter(f => /\.(md|csv|json)$/i.test(f) || /CR-\d+/.test(f));
  for (const f of files) {
    const base = path.basename(f);
    for (const m of base.matchAll(re)) max = Math.max(max, parseInt(m[1], 10));
    const t = L.readText(f, '');
    for (const m of t.matchAll(re)) {
      // ignore matches where the number is followed by more scope segments (e.g. REQ-1-... unlikely)
      max = Math.max(max, parseInt(m[1], 10));
    }
  }
  const pad = parseInt((config.ids && config.ids.number_padding) || 3, 10);
  console.log(head + String(max + 1).padStart(pad, '0'));
}

/* ------------------------------------------------------------------ */
/* Traceability                                                        */
/* ------------------------------------------------------------------ */

const RESULT_RE = /^(PASS|FAIL|BLOCKED|WAIVED|PENDING)$/i;
const NOT_ACTIVE = /^(proposed|draft|retired|rejected|tbd|deferred|obsolete)\b/i;

function cleanCell(c) {
  return String(c).replace(/\*\*|__|`/g, '').replace(/^\s*\[|\]\s*$/g, '').trim();
}

function splitRow(line) {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|')) s = s.slice(0, -1);
  return s.split(/(?<!\\)\|/).map(c => c.trim());
}

function isSeparatorRow(line) {
  return /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line);
}

function extractIds(text, config) {
  const re = L.idRegex(config);
  return [...new Set((String(text).match(re) || []))];
}

/** Parse definitions from a markdown file. */
function parseDefinitions(file, text, config, allowTables, sink) {
  const re = L.idRegex(config);
  const parentFields = (config.trace.parent_fields || []).map(s => s.toLowerCase());
  const lines = text.split(/\r?\n/);
  let inFence = false;
  let current = null; // { item, level }
  let tableHeader = null;

  const isParentKey = k => parentFields.includes(k) || /parent|mitigat|derived|satisf|refine|traces? to|allocated from/.test(k);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*(```|~~~)/.test(line)) { inFence = !inFence; continue; }
    if (inFence) continue;

    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) {
      tableHeader = null;
      const level = h[1].length;
      if (current && level <= current.level) current = null;
      const titleText = h[2].replace(/\*\*/g, '').trim();
      re.lastIndex = 0;
      const m = new RegExp('^\\[?(' + re.source + ')\\]?').exec(titleText);
      if (m) {
        const id = m[1];
        const title = titleText.slice(m[0].length).replace(/^[\s\-—–:]+/, '').trim();
        const item = { id, title, file, line: i + 1, fields: {}, parents: [] };
        sink(item);
        current = { item, level };
      }
      continue;
    }

    // Table handling
    if (/^\s*\|/.test(line)) {
      if (isSeparatorRow(line)) continue;
      const next = lines[i + 1] || '';
      if (!tableHeader && isSeparatorRow(next)) {
        tableHeader = splitRow(line).map(c => cleanCell(c).toLowerCase());
        continue;
      }
      if (allowTables && tableHeader) {
        const cells = splitRow(line);
        const first = cleanCell(cells[0] || '');
        const fm = new RegExp('^(' + re.source + ')$').exec(first);
        if (fm) {
          const item = { id: fm[1], title: cleanCell(cells[1] || ''), file, line: i + 1, fields: {}, parents: [] };
          tableHeader.forEach((hname, idx) => {
            if (idx === 0 || !hname) return;
            const val = cleanCell(cells[idx] || '');
            item.fields[hname] = val;
            if (isParentKey(hname)) item.parents.push(...extractIds(val, config));
          });
          sink(item);
        }
      }
      continue;
    } else if (line.trim() === '') {
      // blank line ends a table but not a heading section
      tableHeader = null;
    }

    if (current) {
      const f = /^\s*(?:[-*+]\s+)?(?:\*\*)?([A-Za-z][A-Za-z /()_-]{0,40}?)(?:\*\*)?\s*:\s*(?:\*\*)?\s*(.*)$/.exec(line);
      if (f) {
        const key = f[1].trim().toLowerCase();
        const val = f[2].trim();
        if (!(key in current.item.fields)) current.item.fields[key] = val;
        if (isParentKey(key)) current.item.parents.push(...extractIds(val, config));
      }
    }
  }
}

function scanDirs(root, config) {
  const dirs = new Set();
  const add = arr => (arr || []).forEach(d => d && dirs.add(L.toPosix(d).replace(/\/+$/, '')));
  add(config.paths.source); add(config.paths.tests); add(config.paths.models);
  for (const t of config.targets || []) { add(t.source); add(t.tests); }
  const existing = [...dirs].filter(d => L.exists(path.join(root, d)));
  return existing.length ? existing : ['.'];
}

function scanCode(root, config) {
  const refs = []; // {id, relation: implements|verifies, file, line}
  const exts = new Set((config.trace.scan_extensions || []).map(e => e.toLowerCase()));
  const skipNames = new Set([...(config.paths.exclude || []), '.git', '.bcr', '.claude', 'node_modules']);
  const impl = config.trace.implements_tags || ['@req'];
  const ver = config.trace.verifies_tags || ['@verifies'];
  const tagRe = new RegExp('(' + [...impl, ...ver].map(L.escapeRe).join('|') + ')\\b', 'g');
  const idRe = L.idRegex(config);
  const seen = new Set();
  for (const d of scanDirs(root, config)) {
    const base = path.join(root, d);
    const files = L.exists(base) && fs.statSync(base).isFile() ? [base] : L.walk(base, { skipNames });
    for (const f of files) {
      if (seen.has(f)) continue;
      seen.add(f);
      const r = rel(root, f);
      if (r.split('/').some(seg => skipNames.has(seg))) continue;
      const ext = path.extname(f).slice(1).toLowerCase();
      if (!exts.has(ext)) continue;
      let st; try { st = fs.statSync(f); } catch { continue; }
      if (st.size > 2 * 1024 * 1024) continue;
      const text = L.readText(f, '');
      if (!/@\w/.test(text)) continue;
      const lines = text.split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        tagRe.lastIndex = 0;
        let m;
        while ((m = tagRe.exec(line))) {
          const relation = impl.includes(m[1]) ? 'implements' : 'verifies';
          let rest = line.slice(m.index + m[0].length);
          // consume a run of IDs separated by spaces/commas/semicolons/colons
          for (;;) {
            const lead = /^[\s,;:/]*/.exec(rest)[0];
            rest = rest.slice(lead.length);
            idRe.lastIndex = 0;
            const im = new RegExp('^(' + idRe.source + ')').exec(rest);
            if (!im) break;
            refs.push({ id: im[1], relation, file: r, line: i + 1 });
            rest = rest.slice(im[0].length);
          }
        }
      }
    }
  }
  return refs;
}

function parseCsv(text) {
  const rows = [];
  for (const raw of String(text).split(/\r?\n/)) {
    if (!raw.trim()) continue;
    const cells = []; let cur = ''; let q = false;
    for (let i = 0; i < raw.length; i++) {
      const c = raw[i];
      if (q) {
        if (c === '"' && raw[i + 1] === '"') { cur += '"'; i++; }
        else if (c === '"') q = false;
        else cur += c;
      } else if (c === '"') q = true;
      else if (c === ',') { cells.push(cur); cur = ''; }
      else cur += c;
    }
    cells.push(cur);
    rows.push(cells.map(s => s.trim()));
  }
  return rows;
}

function csvCell(v) {
  const s = String(v === undefined || v === null ? '' : v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function phaseScopeIds(root, config, n) {
  const ids = new Set();
  const want = normPhase(n);
  const rm = L.readText(path.join(root, '.bcr', 'ROADMAP.md'), '');
  // section "### Phase N"
  const secRe = new RegExp('^###\\s+Phase\\s+' + L.escapeRe(want) + '\\b[\\s\\S]*?(?=^#{2,3}\\s|$(?![\\s\\S]))', 'm');
  const sec = secRe.exec(rm);
  if (sec) {
    for (const line of sec[0].split(/\r?\n/)) if (/requirements?\s*:/i.test(line)) extractIds(line, config).forEach(x => ids.add(x));
  }
  // table rows whose first cell is N
  for (const line of rm.split(/\r?\n/)) {
    if (!/^\s*\|/.test(line) || isSeparatorRow(line)) continue;
    const cells = splitRow(line);
    if (cleanCell(cells[0] || '') === want) extractIds(line, config).forEach(x => ids.add(x));
  }
  // plans
  const ph = findPhase(root, n);
  if (ph) for (const p of phasePlans(ph)) {
    const v = p.ids;
    (Array.isArray(v) ? v : extractIds(v || '', config)).forEach(x => ids.add(x));
  }
  return ids;
}

function buildTrace(root, config) {
  const items = new Map();
  const errors = [];
  const add = item => {
    if (items.has(item.id)) {
      const prev = items.get(item.id);
      if (!(prev.file === item.file && prev.line === item.line)) {
        errors.push(`Duplicate definition of ${item.id}: ${prev.file}:${prev.line} and ${item.file}:${item.line}`);
      }
      return;
    }
    item.kind = L.kindOfId(item.id, config);
    items.set(item.id, item);
  };
  const defFiles = L.expandGlobs(root, config.trace.definition_files);
  for (const f of defFiles) parseDefinitions(rel(root, f), L.readText(f, ''), config, true, add);
  const evFiles = L.expandGlobs(root, config.trace.evidence_files);
  for (const f of evFiles) if (!defFiles.includes(f)) parseDefinitions(rel(root, f), L.readText(f, ''), config, false, add);

  // code refs
  const refs = scanCode(root, config);

  // extra links
  const extra = [];
  const extraPath = config.trace.extra_links ? path.join(root, config.trace.extra_links) : null;
  if (extraPath && L.exists(extraPath)) {
    const rows = parseCsv(L.readText(extraPath, ''));
    rows.forEach((r, idx) => {
      if (idx === 0 && /^from$/i.test(r[0] || '')) return;
      const [from, relation, to, note] = r;
      if (!from || !relation || !to) return;
      const relN = relation.toLowerCase();
      for (const id of extractIds(to, config)) {
        if (relN.startsWith('impl') || relN.startsWith('satisf')) refs.push({ id, relation: 'implements', file: from, line: 0, note, extra: true });
        else if (relN.startsWith('verif') || relN.startsWith('test')) refs.push({ id, relation: 'verifies', file: from, line: 0, note, extra: true });
        else if (relN.startsWith('deriv') || relN.startsWith('parent')) {
          const child = extractIds(from, config)[0];
          if (child && items.has(child)) items.get(child).parents.push(id);
        }
      }
    });
  }

  // evidence rows
  const evidence = []; // {id, result, file, line, tc}
  for (const f of evFiles) {
    const text = L.readText(f, '');
    let inFence = false;
    text.split(/\r?\n/).forEach((line, i) => {
      if (/^\s*(```|~~~)/.test(line)) { inFence = !inFence; return; }
      if (inFence || !/^\s*\|/.test(line) || isSeparatorRow(line)) return;
      const cells = splitRow(line).map(cleanCell);
      const res = cells.find(c => RESULT_RE.test(c.replace(/[^\w]/g, '')));
      if (!res) return;
      const result = res.replace(/[^\w]/g, '').toUpperCase();
      const ids = extractIds(line, config);
      const tc = ids.find(x => L.kindOfId(x, config) === 'test_case') || '';
      for (const id of ids) evidence.push({ id, result, file: rel(root, f), line: i + 1, tc });
    });
  }

  // assemble
  for (const it of items.values()) {
    it.parents = [...new Set(it.parents)].filter(p => p !== it.id);
    it.children = [];
    it.implementedIn = [];
    it.verifiedBy = [];
    it.evidence = [];
  }
  for (const it of items.values()) {
    for (const p of it.parents) {
      if (items.has(p)) items.get(p).children.push(it.id);
      else errors.push(`${it.id} (${it.file}:${it.line}) references undefined parent ${p}`);
    }
  }
  const warnings = [];
  for (const r of refs) {
    const it = items.get(r.id);
    if (!it) {
      const kind = L.kindOfId(r.id, config);
      const msg = `${r.file}${r.line ? ':' + r.line : ''} references undefined ${r.id} (${r.relation})`;
      if (kind === 'test_case') warnings.push(msg); else errors.push(msg);
      continue;
    }
    const loc = r.file + (r.line ? ':' + r.line : '');
    if (r.relation === 'implements') it.implementedIn.push(loc); else it.verifiedBy.push(loc);
  }
  for (const e of evidence) {
    const it = items.get(e.id);
    if (!it) {
      const kind = L.kindOfId(e.id, config);
      if (kind !== 'test_case') errors.push(`${e.file}:${e.line} evidence for undefined ${e.id}`);
      continue;
    }
    it.evidence.push(e);
  }

  // classification
  const memo = new Map();
  const isSafety = (it, depth = 0) => {
    if (memo.has(it.id)) return memo.get(it.id);
    if (depth > 50) return false;
    let s = ['hazard', 'safety_goal', 'safety_requirement'].includes(it.kind);
    const sf = (it.fields.safety || it.fields['safety-related'] || '').toLowerCase();
    const integ = (it.fields.integrity || it.fields.sil || it.fields.asil || '').toLowerCase();
    if (/^(yes|y|true)\b/.test(sf)) s = true;
    if (integ && !/^(n\/a|na|none|no|qm|-|tbd)?$/.test(integ.trim())) s = true;
    if (!s && !/^(no|n|false)\b/.test(sf)) {
      for (const p of it.parents) {
        const pi = items.get(p);
        if (pi && ['safety_goal', 'safety_requirement'].includes(pi.kind)) { s = true; break; }
        if (pi && pi.kind === 'requirement' && isSafety(pi, depth + 1)) { s = true; break; }
      }
    }
    memo.set(it.id, s);
    return s;
  };
  for (const it of items.values()) {
    it.safety = isSafety(it);
    it.status = (it.fields.status || '').trim();
    it.active = !NOT_ACTIVE.test(it.status);
    const alloc = it.fields.allocation || it.fields['allocated to'] || '';
    it.allocation = alloc;
    it.software = ['safety_requirement', 'requirement', 'interface'].includes(it.kind) &&
      (!alloc || /\b(sw|software|fw|firmware|code)\b/i.test(alloc));
    const last = it.evidence.length ? it.evidence[it.evidence.length - 1].result : '';
    it.latestResult = last;
  }
  return { items, refs, evidence, errors, warnings };
}

function classifyGaps(trace, config, scopeIds) {
  const { items } = trace;
  const errors = [...trace.errors];
  const critical = [];
  const warnings = [...trace.warnings];
  const inScope = it => !scopeIds || scopeIds.has(it.id);
  for (const it of items.values()) {
    if (!inScope(it)) continue;
    if (it.latestResult === 'FAIL') {
      (it.safety ? errors : warnings).push(`${it.id} latest evidence is FAIL (${it.evidence[it.evidence.length - 1].file})`);
    }
    if (!it.active) continue;
    if (it.kind === 'hazard' && !it.children.some(c => items.get(c) && items.get(c).kind === 'safety_goal')) {
      warnings.push(`${it.id} hazard has no safety goal`);
    }
    if (it.kind === 'safety_goal' && !it.children.some(c => items.get(c) && ['safety_requirement', 'requirement'].includes(items.get(c).kind))) {
      warnings.push(`${it.id} safety goal has no safety requirement`);
    }
    if (it.software && config.trace.require_implementation_for_software_items && !it.implementedIn.length) {
      (it.safety ? critical : warnings).push(`${it.id} has no implementation link (@req / trace-links.csv)`);
    }
    if (['safety_requirement', 'requirement', 'interface'].includes(it.kind)) {
      const hasPass = it.evidence.some(e => e.result === 'PASS' || e.result === 'WAIVED');
      const hasTest = it.verifiedBy.length > 0;
      if (it.safety && config.trace.require_test_for_safety) {
        if (!hasTest && !hasPass) critical.push(`${it.id} is safety-related and has no test (@verifies) or PASS evidence`);
      } else if (!hasTest && !hasPass) {
        warnings.push(`${it.id} has no verification link or evidence`);
      }
    }
  }
  return { errors, critical, warnings };
}

function writeTraceOutputs(root, config, trace, gaps) {
  const header = ['id', 'kind', 'title', 'status', 'safety', 'allocation', 'verification', 'parents', 'children', 'implemented_in', 'verified_by', 'evidence', 'latest_result', 'defined_in'];
  const rows = [...trace.items.values()].sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true })).map(it => [
    it.id, it.kind, it.title, it.status, it.safety ? 'yes' : 'no', it.allocation, it.fields.verification || '',
    it.parents.join(' '), it.children.join(' '), it.implementedIn.join(' '), it.verifiedBy.join(' '),
    it.evidence.map(e => `${e.result}@${e.file}:${e.line}`).join(' '), it.latestResult, `${it.file}:${it.line}`,
  ]);
  L.writeText(path.join(root, '.bcr', 'TRACE.csv'), [header, ...rows].map(r => r.map(csvCell).join(',')).join('\n') + '\n');

  const counts = {};
  for (const it of trace.items.values()) counts[it.kind] = (counts[it.kind] || 0) + 1;
  const sw = [...trace.items.values()].filter(i => i.software && i.active);
  const impl = sw.filter(i => i.implementedIn.length).length;
  const ver = sw.filter(i => i.verifiedBy.length || i.evidence.some(e => e.result === 'PASS')).length;
  const pct = (a, b) => (b ? Math.round((100 * a) / b) + '%' : 'n/a');
  const cap = (arr) => arr.slice(0, 300).map(x => '- ' + x).join('\n') + (arr.length > 300 ? `\n- … ${arr.length - 300} more` : '');
  const md = [
    `# Traceability report`,
    ``,
    `Generated ${L.nowIso()} by bcr-tools ${VERSION}. Commit: ${gitInfo(root).commit}.`,
    ``,
    `## Items`,
    ``,
    '| Kind | Count |', '|---|---|',
    ...Object.entries(counts).sort().map(([k, v]) => `| ${k} | ${v} |`),
    ``,
    `Active software items: ${sw.length} · implemented: ${impl} (${pct(impl, sw.length)}) · with verification: ${ver} (${pct(ver, sw.length)})`,
    `Code/test links found: ${trace.refs.length} · evidence rows: ${trace.evidence.length}`,
    ``,
    `## Errors (${gaps.errors.length})`, '', cap(gaps.errors) || '_none_', '',
    `## Critical gaps (${gaps.critical.length})`, '', cap(gaps.critical) || '_none_', '',
    `## Warnings (${gaps.warnings.length})`, '', cap(gaps.warnings) || '_none_', '',
  ].join('\n');
  L.writeText(path.join(root, '.bcr', 'TRACE-REPORT.md'), md + '\n');
}

function cmdTrace(args) {
  const root = requireRoot();
  const config = L.loadConfig(root);
  const sub = args.pos[1] || 'build';
  const trace = buildTrace(root, config);
  if (sub === 'build' || sub === 'check') {
    const scope = args.flags.phase ? phaseScopeIds(root, config, args.flags.phase) : null;
    if (scope && !scope.size) console.log(`Note: no IDs found for phase ${args.flags.phase} (ROADMAP "### Phase N" Requirements line, ROADMAP table, or plan frontmatter ids).`);
    const gaps = classifyGaps(trace, config, scope);
    if (sub === 'build') {
      const all = scope ? classifyGaps(trace, config, null) : gaps;
      writeTraceOutputs(root, config, trace, all);
      console.log(`Trace built: ${trace.items.size} items, ${trace.refs.length} code/test links, ${trace.evidence.length} evidence rows.`);
      console.log(`Errors: ${all.errors.length} · Critical gaps: ${all.critical.length} · Warnings: ${all.warnings.length}`);
      console.log('Wrote .bcr/TRACE.csv and .bcr/TRACE-REPORT.md');
      return;
    }
    const label = scope ? `phase ${args.flags.phase} (${scope.size} IDs)` : 'project';
    console.log(`Trace check — ${label}`);
    const show = (title, arr) => { console.log(`\n${title} (${arr.length})`); arr.slice(0, 100).forEach(x => console.log('  - ' + x)); if (arr.length > 100) console.log(`  … ${arr.length - 100} more`); };
    show('ERRORS', gaps.errors);
    show('CRITICAL', gaps.critical);
    show('WARNINGS', gaps.warnings);
    const strict = !!args.flags.strict;
    let code = 0;
    if (gaps.errors.length) code = 1;
    if ((scope || strict) && gaps.critical.length) code = 1;
    if (strict && gaps.warnings.length) code = 1;
    process.exitCode = code;
  } else if (sub === 'impact') {
    const target = args.pos[2];
    if (!target) fail('trace impact <ID|path>');
    const ids = new Set();
    if (trace.items.has(target)) ids.add(target);
    else {
      const t = L.toPosix(target).replace(/^\.\//, '');
      for (const r of trace.refs) if (r.file === t || r.file.startsWith(t.replace(/\/$/, '') + '/')) ids.add(r.id);
      if (!ids.size) {
        extractIds(target, config).forEach(x => ids.add(x));
        if (!ids.size) fail(`No trace items found for "${target}"`);
      }
    }
    const up = (id, seen = new Set()) => { const it = trace.items.get(id); if (!it) return []; const out = []; for (const p of it.parents) if (!seen.has(p)) { seen.add(p); out.push(p, ...up(p, seen)); } return out; };
    const down = (id, seen = new Set()) => { const it = trace.items.get(id); if (!it) return []; const out = []; for (const c of it.children) if (!seen.has(c)) { seen.add(c); out.push(c, ...down(c, seen)); } return out; };
    for (const id of ids) {
      const it = trace.items.get(id);
      console.log(`\n=== ${id}${it ? ' — ' + it.title : ' (undefined)'}`);
      if (!it) continue;
      console.log(`Defined: ${it.file}:${it.line} · kind ${it.kind} · safety ${it.safety ? 'YES' : 'no'} · status ${it.status || '-'}`);
      const ups = [...new Set(up(id))];
      const downs = [...new Set(down(id))];
      console.log('Upstream:   ' + (ups.join(', ') || '-'));
      console.log('Downstream: ' + (downs.join(', ') || '-'));
      const affected = [id, ...downs];
      const code = new Set(), tests = new Set();
      for (const a of affected) { const x = trace.items.get(a); if (x) { x.implementedIn.forEach(l => code.add(l)); x.verifiedBy.forEach(l => tests.add(l)); } }
      console.log('Code:       ' + ([...code].join('\n            ') || '-'));
      console.log('Tests:      ' + ([...tests].join('\n            ') || '-'));
      const ev = affected.flatMap(a => (trace.items.get(a) || { evidence: [] }).evidence.map(e => `${a} ${e.result} ${e.file}:${e.line}`));
      console.log('Evidence:   ' + (ev.join('\n            ') || '-'));
      const safetyHit = [id, ...ups, ...downs].some(a => trace.items.get(a) && trace.items.get(a).safety);
      if (safetyHit) console.log('⚠ Safety-related items are in the impact set.');
    }
  } else fail('Unknown trace subcommand: ' + sub);
}

/* ------------------------------------------------------------------ */
/* DVP export                                                          */
/* ------------------------------------------------------------------ */

function cmdDvp(args) {
  const root = requireRoot();
  const config = L.loadConfig(root);
  if ((args.pos[1] || 'export') !== 'export') fail('dvp export');
  const trace = buildTrace(root, config);
  const header = ['id', 'kind', 'title', 'safety', 'status', 'verification_method', 'gates', 'phase', 'tests', 'test_cases', 'latest_result', 'evidence'];
  const rows = [];
  for (const it of [...trace.items.values()].sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }))) {
    if (!['safety_requirement', 'requirement', 'interface'].includes(it.kind)) continue;
    const v = it.fields.verification || '';
    const [method, gates] = v.split('@').map(s => (s || '').trim());
    const tcs = [...new Set(it.evidence.map(e => e.tc).filter(Boolean))];
    rows.push([it.id, it.kind, it.title, it.safety ? 'yes' : 'no', it.status, method || '', gates || '', it.fields.phase || '',
      it.verifiedBy.join(' '), tcs.join(' '), it.latestResult, it.evidence.map(e => `${e.result}@${e.file}:${e.line}`).join(' ')]);
  }
  const out = path.join(root, (config.dvp && config.dvp.export_file) || '.bcr/DVP-EXPORT.csv');
  L.writeText(out, [header, ...rows].map(r => r.map(csvCell).join(',')).join('\n') + '\n');
  console.log(`DVP export: ${rows.length} rows → ${rel(root, out)}`);
}

/* ------------------------------------------------------------------ */
/* Gates                                                               */
/* ------------------------------------------------------------------ */

function gatesDirFor(root, phaseArg) {
  if (phaseArg) {
    const p = findPhase(root, phaseArg);
    if (!p) fail(`Phase ${phaseArg} has no directory.`);
    return path.join(p.dir, 'gates');
  }
  return path.join(root, '.bcr', 'gates');
}

function loadResults(dir) {
  const t = L.readText(path.join(dir, 'results.json'));
  if (!t) return { history: [], latest: {} };
  try { const j = JSON.parse(t); j.history = j.history || []; j.latest = j.latest || {}; return j; }
  catch { return { history: [], latest: {} }; }
}

function saveResults(dir, res) {
  L.writeText(path.join(dir, 'results.json'), JSON.stringify(res, null, 2) + '\n');
}

function gateKey(gate, target) { return target ? `${gate}@${target}` : gate; }

function resolveGateCommands(gate, targetFlag) {
  const c = gate.command;
  if (!c) return [];
  if (typeof c === 'string') return c.trim() ? [{ target: targetFlag || '', cmd: c }] : [];
  if (typeof c === 'object') {
    if (targetFlag) {
      const cmd = c[targetFlag] || c['*'];
      return cmd ? [{ target: targetFlag, cmd }] : [];
    }
    const keys = Object.keys(c).filter(k => k !== '*' && c[k]);
    if (keys.length) return keys.map(k => ({ target: k, cmd: c[k] }));
    return c['*'] ? [{ target: '', cmd: c['*'] }] : [];
  }
  return [];
}

function cmdGates(args) {
  const root = requireRoot();
  const config = L.loadConfig(root);
  const gates = config.gates || [];
  const sub = args.pos[1] || 'status';
  if (sub === 'list') {
    console.log(table(gates.map(g => [g.id, g.name || '', g.kind || 'n/a', g.required ? 'yes' : 'no',
      typeof g.command === 'object' && g.command ? Object.keys(g.command).join(',') : (g.command ? 'set' : '')]),
      ['Gate', 'Name', 'Kind', 'Required', 'Command']));
    return;
  }
  if (sub === 'run') {
    const dir = gatesDirFor(root, args.flags.phase);
    fs.mkdirSync(dir, { recursive: true });
    const only = args.flags.only ? String(args.flags.only).split(',').map(s => s.trim()) : null;
    const res = loadResults(dir);
    const gi = gitInfo(root);
    const summary = [];
    let failed = false;
    for (const g of gates) {
      if (only && !only.includes(g.id)) continue;
      if ((g.kind || 'n/a') !== 'auto') continue;
      const cmds = resolveGateCommands(g, args.flags.target);
      if (!cmds.length) {
        const rec = { gate: g.id, target: args.flags.target || '', kind: 'auto', status: 'NOT_CONFIGURED', at: L.nowIso(), commit: gi.commit, dirty: gi.dirty, by: 'bcr-tools' };
        res.history.push(rec); res.latest[gateKey(g.id, rec.target)] = rec;
        summary.push([g.id, rec.target || '-', 'NOT_CONFIGURED', '-', '-']);
        if (g.required) failed = true;
        continue;
      }
      for (const { target, cmd } of cmds) {
        const started = Date.now();
        process.stdout.write(`▶ ${g.id}${target ? '@' + target : ''}: ${cmd}\n`);
        const r = cp.spawnSync(cmd, {
          cwd: root, shell: true, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024,
          timeout: (g.timeout_seconds || 1800) * 1000,
          env: { ...process.env, BCR_GATE: g.id, BCR_TARGET: target || '', BCR_PHASE: args.flags.phase || '' },
        });
        const dur = ((Date.now() - started) / 1000).toFixed(1);
        let status = r.status === 0 ? 'PASS' : 'FAIL';
        if (r.error && r.error.code === 'ETIMEDOUT') status = 'TIMEOUT';
        else if (r.error) status = 'ERROR';
        const logName = `${g.id}${target ? '-' + slugify(target) : ''}.log`;
        const log = [
          `# gate: ${g.id}${target ? ' target: ' + target : ''}`,
          `# command: ${cmd}`,
          `# started: ${new Date(started).toISOString()}  duration: ${dur}s`,
          `# commit: ${gi.commit}${gi.dirty ? ' (dirty working tree)' : ''}`,
          `# exit: ${r.status}  status: ${status}${r.error ? '  error: ' + r.error.message : ''}`,
          '', '## stdout', r.stdout || '', '', '## stderr', r.stderr || '',
        ].join('\n');
        L.writeText(path.join(dir, logName), log);
        const rec = { gate: g.id, target, kind: 'auto', status, exit_code: r.status, duration_s: Number(dur), at: L.nowIso(), commit: gi.commit, dirty: gi.dirty, log: rel(root, path.join(dir, logName)), command: cmd, by: 'bcr-tools' };
        res.history.push(rec); res.latest[gateKey(g.id, target)] = rec;
        summary.push([g.id, target || '-', status, dur + 's', rec.log]);
        if (status !== 'PASS' && g.required) failed = true;
      }
    }
    saveResults(dir, res);
    if (!summary.length) console.log('No auto gates matched.');
    else console.log('\n' + table(summary, ['Gate', 'Target', 'Status', 'Time', 'Log']));
    if (gi.dirty) console.log('\nNote: working tree was dirty; results are tied to uncommitted changes.');
    process.exitCode = failed ? 1 : 0;
    return;
  }
  if (sub === 'status') {
    const dir = gatesDirFor(root, args.flags.phase);
    const res = loadResults(dir);
    const rows = [];
    let allOk = true;
    for (const g of gates) {
      const kind = g.kind || 'n/a';
      if (kind === 'n/a') { rows.push([g.id, kind, g.required ? 'yes' : 'no', '-', '', '']); continue; }
      const latest = Object.entries(res.latest).filter(([k]) => k === g.id || k.startsWith(g.id + '@')).map(([, v]) => v);
      let status = 'NOT_RUN';
      if (latest.length) {
        const order = ['FAIL', 'TIMEOUT', 'ERROR', 'NOT_CONFIGURED', 'BLOCKED', 'PENDING', 'WAIVED', 'PASS'];
        status = latest.map(l => l.status).sort((a, b) => order.indexOf(a) - order.indexOf(b))[0];
      }
      const ok = status === 'PASS' || status === 'WAIVED';
      if (g.required && !ok) allOk = false;
      const when = latest.map(l => l.at).sort().pop() || '';
      const ev = latest.map(l => l.log || l.evidence || '').filter(Boolean).join(' ');
      rows.push([g.id, kind, g.required ? 'yes' : 'no', status, when, ev]);
    }
    console.log(table(rows, ['Gate', 'Kind', 'Required', 'Status', 'When', 'Evidence']));
    console.log(`\nAll required gates passed or waived: ${allOk ? 'YES' : 'NO'}`);
    return;
  }
  if (sub === 'record') {
    const gateId = args.pos[2];
    const status = String(args.pos[3] || '').toUpperCase();
    if (!gateId || !status) fail('gates record <gate> <PASS|FAIL|WAIVED|PENDING|BLOCKED> --phase N --evidence "<path or text>" [--by "<name>"] [--reason "<text>"] [--target t]');
    if (!['PASS', 'FAIL', 'WAIVED', 'PENDING', 'BLOCKED'].includes(status)) fail('Status must be PASS, FAIL, WAIVED, PENDING or BLOCKED');
    if (!gates.find(g => g.id === gateId)) fail(`Unknown gate "${gateId}". Known: ${gates.map(g => g.id).join(', ')}`);
    if (status === 'WAIVED' && (!args.flags.reason || !args.flags.by)) fail('WAIVED requires --reason and --by (the human approver).');
    const dir = gatesDirFor(root, args.flags.phase);
    fs.mkdirSync(dir, { recursive: true });
    const res = loadResults(dir);
    const gi = gitInfo(root);
    const rec = { gate: gateId, target: args.flags.target || '', kind: 'recorded', status, at: L.nowIso(), commit: gi.commit,
      evidence: args.flags.evidence || '', by: args.flags.by || '', reason: args.flags.reason || '' };
    res.history.push(rec); res.latest[gateKey(gateId, rec.target)] = rec;
    saveResults(dir, res);
    console.log(`Recorded ${gateId}${rec.target ? '@' + rec.target : ''} = ${status} in ${rel(root, path.join(dir, 'results.json'))}`);
    return;
  }
  fail('Unknown gates subcommand: ' + sub);
}

/* ------------------------------------------------------------------ */
/* Approvals (humans only) and protected-path checks                   */
/* ------------------------------------------------------------------ */

function approvalsPath(root) { return path.join(root, '.bcr', 'approvals', 'active.json'); }

function loadApprovals(root) {
  const t = L.readText(approvalsPath(root));
  if (!t) return [];
  try { const j = JSON.parse(t); return Array.isArray(j) ? j : []; } catch { return []; }
}

function cmdApprove(args) {
  if (process.env.CLAUDECODE === '1' || process.env.CLAUDE_CODE_ENTRYPOINT) {
    fail('Approvals must be created by a human in their own terminal, not from inside Claude Code.');
  }
  const root = requireRoot();
  const cr = args.flags.cr;
  const paths = args.flags.paths ? String(args.flags.paths).split(',').map(s => s.trim()).filter(Boolean) : [];
  const hours = parseFloat(args.flags.hours || '4');
  const by = args.flags.by || process.env.USER || process.env.USERNAME || '';
  if (!cr || !paths.length) fail('approve --cr <CR/REQ/SR id> --paths "<glob>[,<glob>]" [--hours 4] [--by "<name>"]');
  if (!(hours > 0 && hours <= 72)) fail('--hours must be between 0 and 72');
  const list = loadApprovals(root).filter(a => Date.parse(a.expires) > Date.now());
  const rec = { cr, paths, by, created: L.nowIso(), expires: new Date(Date.now() + hours * 3600e3).toISOString().replace(/\.\d+Z$/, 'Z') };
  list.push(rec);
  L.writeText(approvalsPath(root), JSON.stringify(list, null, 2) + '\n');
  fs.appendFileSync(path.join(root, '.bcr', 'approvals', 'history.log'), JSON.stringify(rec) + '\n');
  console.log(`Approval recorded for ${cr}: ${paths.join(', ')} until ${rec.expires} (by ${by || 'unknown'}).`);
}

function cmdApprovals(args) {
  const root = requireRoot();
  const sub = args.pos[1] || 'list';
  const list = loadApprovals(root);
  if (sub === 'list') {
    if (!list.length) { console.log('No approvals.'); return; }
    console.log(table(list.map(a => [a.cr, a.paths.join(', '), a.by, a.expires, Date.parse(a.expires) > Date.now() ? 'active' : 'expired']), ['Authority', 'Paths', 'By', 'Expires', 'State']));
  } else if (sub === 'clear') {
    const keep = args.flags.all ? [] : list.filter(a => Date.parse(a.expires) > Date.now());
    L.writeText(approvalsPath(root), JSON.stringify(keep, null, 2) + '\n');
    console.log(`Removed ${list.length - keep.length} approval(s).`);
  } else fail('approvals list|clear [--all]');
}

function cmdProtected(args) {
  const root = requireRoot();
  const config = L.loadConfig(root);
  const p = args.pos[1];
  if (!p) fail('protected <path>');
  const r = L.toPosix(path.relative(root, path.resolve(process.cwd(), p)));
  const g = L.matchGlobs(r, config.safety.protected_paths);
  const always = r === '.bcr/config.json' || r.startsWith('.bcr/approvals/');
  if (g || always) console.log(`PROTECTED ${r}${g ? ` (matches "${g}")` : ' (always guarded)'} · mode: ${config.safety.protection_mode}`);
  else console.log(`not protected: ${r}`);
}

/* ------------------------------------------------------------------ */
/* config / doctor                                                     */
/* ------------------------------------------------------------------ */

function validateConfig(root) {
  const problems = [];
  const warnings = [];
  let config;
  try { config = L.loadConfig(root); } catch (e) { return { problems: [e.message], warnings, config: null }; }
  const kinds = ['auto', 'manual', 'n/a'];
  const ids = new Set();
  for (const g of config.gates || []) {
    if (!g.id) problems.push('A gate has no id');
    if (ids.has(g.id)) problems.push(`Duplicate gate id "${g.id}"`);
    ids.add(g.id);
    if (!kinds.includes(g.kind || 'n/a')) problems.push(`Gate "${g.id}" has invalid kind "${g.kind}" (auto|manual|n/a)`);
    if (g.kind === 'auto' && !resolveGateCommands(g).length) (g.required ? problems : warnings).push(`Gate "${g.id}" is auto${g.required ? ' and required' : ''} but has no command`);
  }
  const tids = new Set();
  for (const t of config.targets || []) {
    if (!t.id) problems.push('A target has no id');
    if (tids.has(t.id)) problems.push(`Duplicate target id "${t.id}"`);
    tids.add(t.id);
  }
  if (!['ask', 'deny', 'off'].includes(config.safety.protection_mode)) problems.push(`safety.protection_mode must be ask|deny|off`);
  if (!Array.isArray(config.safety.protected_paths)) problems.push('safety.protected_paths must be an array');
  else if (!config.safety.protected_paths.length) warnings.push('safety.protected_paths is empty — no files are guarded');
  for (const gl of config.safety.protected_paths || []) { try { L.globToRegExp(gl); } catch { problems.push(`Bad glob "${gl}"`); } }
  if (config.safety.protection_mode === 'off') warnings.push('safety.protection_mode is off');
  if (!config.safety.integrity_scheme) warnings.push('safety.integrity_scheme is not set');
  try { L.idRegex(config); } catch (e) { problems.push('ids produce an invalid regex: ' + e.message); }
  return { problems, warnings, config };
}

function cmdConfig(args) {
  const root = requireRoot();
  const sub = args.pos[1] || 'validate';
  if (sub === 'get') {
    const config = L.loadConfig(root);
    let v = config;
    for (const k of (args.pos[2] || '').split('.').filter(Boolean)) v = v === undefined || v === null ? undefined : v[k];
    console.log(typeof v === 'object' ? JSON.stringify(v, null, 2) : (v === undefined ? '' : String(v)));
  } else if (sub === 'validate') {
    const { problems, warnings } = validateConfig(root);
    problems.forEach(p => console.log('✗ ' + p));
    warnings.forEach(w => console.log('! ' + w));
    if (!problems.length) console.log(`✓ config valid${warnings.length ? ` (${warnings.length} warning(s))` : ''}`);
    process.exitCode = problems.length ? 1 : 0;
  } else fail('config get <dotted.path> | config validate');
}

function cmdDoctor() {
  const out = [];
  const ok = m => out.push('✓ ' + m);
  const bad = m => out.push('✗ ' + m);
  const warn = m => out.push('! ' + m);
  const major = parseInt(process.versions.node.split('.')[0], 10);
  (major >= 18 ? ok : bad)(`Node ${process.versions.node}${major >= 18 ? '' : ' (need >= 18)'}`);
  ok(`BCR ${VERSION} at ${L.BCR_HOME}`);
  const claudeDir = path.dirname(L.BCR_HOME);
  const countIn = (d, re) => (L.exists(d) ? fs.readdirSync(d).filter(f => re.test(f)).length : 0);
  const nCmd = countIn(path.join(claudeDir, 'commands'), /^bcr-.*\.md$/);
  const nAgents = countIn(path.join(claudeDir, 'agents'), /^bcr-.*\.md$/);
  const nWf = countIn(path.join(L.BCR_HOME, 'workflows'), /\.md$/);
  (nCmd ? ok : bad)(`${nCmd} /bcr-* commands in ${L.toPosix(path.join(claudeDir, 'commands'))}`);
  (nAgents ? ok : bad)(`${nAgents} bcr-* agents in ${L.toPosix(path.join(claudeDir, 'agents'))}`);
  (nWf ? ok : bad)(`${nWf} workflows`);
  const settings = L.readText(path.join(claudeDir, 'settings.json'), '');
  if (/bcr-guard\.js/.test(settings)) ok('Hooks registered in ' + L.toPosix(path.join(claudeDir, 'settings.json')));
  else warn('BCR hooks not found in ' + L.toPosix(path.join(claudeDir, 'settings.json')) + ' (they may be in another settings file, or installed with --no-hooks)');
  const unresolved = L.walk(L.BCR_HOME).filter(f => f.endsWith('.md') && /\{\{BCR_HOME\}\}/.test(L.readText(f, '')));
  (unresolved.length ? bad : ok)(unresolved.length ? `${unresolved.length} file(s) still contain {{BCR_HOME}} — reinstall` : 'Paths resolved');

  const root = L.findRoot(process.cwd());
  if (!root) { warn('No BCR project here (run /bcr-new-project)'); console.log(out.join('\n')); return; }
  ok('Project root: ' + root);
  const { problems, warnings, config } = validateConfig(root);
  problems.forEach(bad); warnings.forEach(warn);
  if (!problems.length) ok('config.json valid');
  for (const f of ['PROJECT.md', 'GLOSSARY.md', 'SYSTEM.md', 'TARGETS.md', 'SAFETY.md', 'REQUIREMENTS.md', 'ROADMAP.md', 'STATE.md']) {
    (L.exists(path.join(root, '.bcr', f)) ? ok : bad)(`.bcr/${f}`);
  }
  const { hasFrontmatter } = stateRead(root);
  (hasFrontmatter ? ok : bad)('STATE.md frontmatter');
  if (git(root, ['rev-parse', '--is-inside-work-tree']) === 'true') ok('git repository');
  else (config && config.git && config.git.enabled ? bad : warn)('not a git repository' + (config && config.git && config.git.enabled ? ' but git.enabled is true' : ''));
  if (config) {
    try {
      const trace = buildTrace(root, config);
      const g = classifyGaps(trace, config, null);
      (g.errors.length ? bad : ok)(`trace: ${trace.items.size} items, ${g.errors.length} errors, ${g.critical.length} critical gaps, ${g.warnings.length} warnings`);
    } catch (e) { bad('trace build failed: ' + e.message); }
    const glossary = L.readText(path.join(root, '.bcr', 'GLOSSARY.md'), '');
    if (/<e\.g\. cell>/.test(glossary)) warn('GLOSSARY.md still has template placeholders — nomenclature not defined yet');
  }
  console.log(out.join('\n'));
}

/* ------------------------------------------------------------------ */
/* help / main                                                         */
/* ------------------------------------------------------------------ */

const HELP = `bcr-tools ${VERSION} — helpers for BCR (Battery CodeR)

Usage: node bcr-tools.js <command> [args]

Project
  init [--name "<project>"] [--force] [--dir <path>]   create .bcr/ from templates
  doctor                                              installation + project health
  config validate | config get <dotted.path>

State
  state get [key]
  state set key=value [key=value …]
  state log "<command>" "<outcome>"

Phases
  phase list | phase dir <N> | phase create <N> "<name>" | phase next-number

IDs
  next-id <PREFIX|kind> [SCOPE]       e.g. next-id REQ BMS → REQ-BMS-013

Traceability
  trace build                         write .bcr/TRACE.csv and TRACE-REPORT.md
  trace check [--phase N] [--strict]  exit 1 on errors (and critical gaps with --phase/--strict)
  trace impact <ID|path>
  dvp export                          CSV for an external DVP / test plan

Verification gates
  gates list
  gates run [--phase N] [--only id,id] [--target t]
  gates status [--phase N]
  gates record <gate> <PASS|FAIL|WAIVED|PENDING|BLOCKED> [--phase N] --evidence "<…>" [--by "<name>"] [--reason "<…>"]

Safety guard
  protected <path>                    is this path guarded?
  approve --cr <ID> --paths "<globs>" [--hours 4] [--by "<name>"]   HUMANS ONLY, own terminal
  approvals list | approvals clear [--all]
`;

function main() {
  const args = parseArgs(process.argv.slice(2));
  const cmd = args.pos[0] || 'help';
  const map = {
    init: cmdInit, state: cmdState, phase: cmdPhase, 'next-id': cmdNextId, trace: cmdTrace,
    dvp: cmdDvp, gates: cmdGates, approve: cmdApprove, approvals: cmdApprovals,
    protected: cmdProtected, config: cmdConfig, doctor: cmdDoctor,
    version: () => console.log(VERSION), help: () => console.log(HELP),
  };
  const fn = map[cmd];
  if (!fn) { console.error(`Unknown command "${cmd}".\n\n${HELP}`); process.exitCode = 2; return; }
  try { fn(args); }
  catch (e) {
    if (e instanceof UserError) { console.error('bcr-tools: ' + e.message); process.exitCode = 2; }
    else { console.error(e.stack || String(e)); process.exitCode = 3; }
  }
}

if (require.main === module) main();

module.exports = { buildTrace, classifyGaps, phaseScopeIds, parseDefinitions };
