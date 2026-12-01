'use strict';
// Shared helpers for bcr-tools and BCR hooks. Node >= 18, no dependencies.

const fs = require('fs');
const path = require('path');

const BCR_HOME = path.resolve(__dirname, '..');

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function exists(p) {
  try { fs.accessSync(p); return true; } catch { return false; }
}

function readText(p, fallback = null) {
  try { return fs.readFileSync(p, 'utf8'); } catch { return fallback; }
}

function writeText(p, text) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, text);
}

/** Walk up from `start` to find a directory containing .bcr/config.json. */
function findRoot(start) {
  let dir = path.resolve(start || process.cwd());
  for (;;) {
    if (exists(path.join(dir, '.bcr', 'config.json'))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function deepMerge(base, over) {
  if (!isPlainObject(base) || !isPlainObject(over)) return over === undefined ? base : over;
  const out = { ...base };
  for (const k of Object.keys(over)) out[k] = deepMerge(base[k], over[k]);
  return out;
}

function defaultConfig() {
  const t = readText(path.join(BCR_HOME, 'templates', 'config.json'), '{}');
  try { return JSON.parse(t); } catch { return {}; }
}

/** Load project config merged over defaults. Throws on invalid JSON. */
function loadConfig(root) {
  const raw = readText(path.join(root, '.bcr', 'config.json'));
  if (raw === null) throw new Error('.bcr/config.json not found');
  let user;
  try { user = JSON.parse(raw); } catch (e) { throw new Error('.bcr/config.json is not valid JSON: ' + e.message); }
  const def = defaultConfig();
  const merged = deepMerge(def, user);
  // Arrays from the user replace defaults entirely (deepMerge already does this).
  return merged;
}

/** Convert a glob (supports **, *, ?, {a,b}) to a RegExp matching a posix relative path. */
function globToRegExp(glob) {
  let g = toPosix(String(glob).trim());
  if (g.startsWith('./')) g = g.slice(2);
  let re = '';
  for (let i = 0; i < g.length; i++) {
    const c = g[i];
    if (c === '*') {
      if (g[i + 1] === '*') {
        // '**/' matches zero or more directories; trailing '**' matches everything
        if (g[i + 2] === '/') { re += '(?:.*/)?'; i += 2; }
        else { re += '.*'; i += 1; }
      } else {
        re += '[^/]*';
      }
    } else if (c === '?') {
      re += '[^/]';
    } else if (c === '{') {
      const end = g.indexOf('}', i);
      if (end > i) {
        const parts = g.slice(i + 1, end).split(',').map(s => s.replace(/[.+^$()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*'));
        re += '(?:' + parts.join('|') + ')';
        i = end;
      } else re += '\\{';
    } else if ('.+^$()|[]\\'.includes(c)) {
      re += '\\' + c;
    } else {
      re += c;
    }
  }
  // A pattern ending in '/' means "everything below"
  if (g.endsWith('/')) re += '.*';
  return new RegExp('^' + re + '$');
}

function matchGlobs(relPath, globs) {
  const p = toPosix(relPath).replace(/^\.\//, '');
  for (const g of globs || []) {
    if (!g) continue;
    if (globToRegExp(g).test(p)) return g;
  }
  return null;
}

const DEFAULT_SKIP = new Set(['.git', 'node_modules', '.svn', '.hg']);

/** Recursively list files under dir (absolute paths). */
function walk(dir, opts = {}) {
  const out = [];
  const skip = opts.skipNames || DEFAULT_SKIP;
  const maxFiles = opts.maxFiles || 200000;
  const stack = [dir];
  while (stack.length) {
    const d = stack.pop();
    let entries;
    try { entries = fs.readdirSync(d, { withFileTypes: true }); } catch { continue; }
    for (const e of entries) {
      if (skip.has(e.name)) continue;
      const full = path.join(d, e.name);
      if (e.isDirectory()) stack.push(full);
      else if (e.isFile()) {
        out.push(full);
        if (out.length >= maxFiles) return out;
      }
    }
  }
  return out;
}

/** Expand glob patterns relative to root into absolute file paths. */
function expandGlobs(root, patterns) {
  const result = new Set();
  for (const pat of patterns || []) {
    const p = toPosix(pat).replace(/^\.\//, '');
    if (!/[*?{]/.test(p)) {
      const abs = path.join(root, p);
      if (exists(abs) && fs.statSync(abs).isFile()) result.add(abs);
      continue;
    }
    const segs = p.split('/');
    const staticSegs = [];
    for (const s of segs) { if (/[*?{]/.test(s)) break; staticSegs.push(s); }
    const base = path.join(root, ...staticSegs);
    if (!exists(base)) continue;
    const re = globToRegExp(p);
    for (const f of walk(base)) {
      const rel = toPosix(path.relative(root, f));
      if (re.test(rel)) result.add(f);
    }
  }
  return [...result].sort();
}

/* ---------- frontmatter ---------- */

function parseFrontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text || '');
  if (!m) return { data: {}, body: text || '', hasFrontmatter: false };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const mm = /^([A-Za-z0-9_.-]+)\s*:\s*(.*)$/.exec(line);
    if (!mm) continue;
    let v = mm[2].trim();
    if (/^\[.*\]$/.test(v)) {
      v = v.slice(1, -1).split(',').map(s => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
    } else if (/^".*"$/.test(v)) {
      try { v = JSON.parse(v); } catch { v = v.slice(1, -1); }
    } else if (/^'.*'$/.test(v)) {
      v = v.slice(1, -1);
    }
    data[mm[1]] = v;
  }
  return { data, body: text.slice(m[0].length), hasFrontmatter: true };
}

function serializeFrontmatter(data) {
  const lines = ['---'];
  for (const [k, v] of Object.entries(data)) {
    if (Array.isArray(v)) lines.push(`${k}: [${v.map(x => JSON.stringify(String(x))).join(', ')}]`);
    else lines.push(`${k}: ${JSON.stringify(v === undefined || v === null ? '' : String(v))}`);
  }
  lines.push('---');
  return lines.join('\n') + '\n';
}

/* ---------- IDs ---------- */

function idPrefixes(config) {
  const ids = (config && config.ids) || {};
  const keys = ['hazard', 'safety_goal', 'safety_requirement', 'requirement', 'interface', 'test_case', 'deviation', 'change_request', 'assumption'];
  const map = {};
  for (const k of keys) if (ids[k]) map[k] = String(ids[k]);
  return map;
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Global regex matching any project ID, e.g. REQ-BMS-012, SR-4, IF-PCS-CAN-003 */
function idRegex(config) {
  const prefixes = Object.values(idPrefixes(config));
  if (!prefixes.length) prefixes.push('REQ');
  prefixes.sort((a, b) => b.length - a.length);
  return new RegExp('\\b(?:' + prefixes.map(escapeRe).join('|') + ')-(?:[A-Z][A-Z0-9_]*-)*\\d+\\b', 'g');
}

function kindOfId(id, config) {
  const map = idPrefixes(config);
  const prefix = id.split('-')[0];
  for (const [k, v] of Object.entries(map)) if (v === prefix) return k;
  return 'unknown';
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function nowIso() {
  return new Date().toISOString().replace(/\.\d+Z$/, 'Z');
}

module.exports = {
  BCR_HOME, toPosix, exists, readText, writeText, findRoot, loadConfig, defaultConfig,
  deepMerge, globToRegExp, matchGlobs, walk, expandGlobs, parseFrontmatter,
  serializeFrontmatter, idPrefixes, idRegex, kindOfId, escapeRe, today, nowIso,
};
