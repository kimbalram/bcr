#!/usr/bin/env node
'use strict';
/*
 * BCR guard — Claude Code PreToolUse hook.
 *
 * Guards edits to protected paths listed in .bcr/config.json → safety.protected_paths.
 *   protection_mode "ask"  → Claude Code asks the human to approve each edit
 *   protection_mode "deny" → blocked unless a human created an approval with
 *                            `bcr-tools approve` in their own terminal
 *   protection_mode "off"  → only .bcr/approvals/ stays guarded
 * Always guarded: .bcr/approvals/ (deny) and .bcr/config.json (ask).
 *
 * This is a guardrail, not a security boundary. Fails open (allows) if it cannot
 * parse its input, so it never bricks a session; fails closed (asks) if the project
 * config is unreadable and the target is inside .bcr/.
 */

const path = require('path');
const fs = require('fs');

let L;
try { L = require(path.join(__dirname, '..', 'bin', 'lib.js')); } catch { process.exit(0); }

function readStdin() {
  try { return fs.readFileSync(0, 'utf8'); } catch { return ''; }
}

function decide(decision, reason) {
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: decision,
      permissionDecisionReason: reason,
    },
  }));
  process.exit(0);
}

function activeApprovalFor(root, relPath) {
  const t = L.readText(path.join(root, '.bcr', 'approvals', 'active.json'));
  if (!t) return null;
  let list;
  try { list = JSON.parse(t); } catch { return null; }
  if (!Array.isArray(list)) return null;
  const now = Date.now();
  return list.find(a => a && Date.parse(a.expires) > now && L.matchGlobs(relPath, a.paths || [])) || null;
}

const WRITE_HINTS = /(^|[\s;&|(])(>|>>|tee\b|sed\s+[^|;&]*-i|perl\s+[^|;&]*-i|mv\b|cp\b|rm\b|rmdir\b|truncate\b|dd\b|install\b|ln\b|chmod\b|git\s+(checkout|restore|apply|reset|mv|rm|stash\s+pop)|patch\b|python3?\s+-c|node\s+-e|Set-Content|Out-File|Remove-Item|Move-Item|Copy-Item)/;

function main() {
  const raw = readStdin();
  let data;
  try { data = JSON.parse(raw); } catch { process.exit(0); }
  const tool = data.tool_name || '';
  const input = data.tool_input || {};
  const cwd = data.cwd || process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const root = L.findRoot(cwd) || (process.env.CLAUDE_PROJECT_DIR && L.findRoot(process.env.CLAUDE_PROJECT_DIR));
  if (!root) process.exit(0);

  let config = null;
  try { config = L.loadConfig(root); } catch { config = null; }
  const mode = config && config.safety ? (config.safety.protection_mode || 'ask') : 'ask';
  const globs = config && config.safety && Array.isArray(config.safety.protected_paths) ? config.safety.protected_paths : [];

  const classify = relPath => {
    if (relPath.startsWith('.bcr/approvals/')) return { level: 'deny', why: 'BCR approvals are created only by a human running `bcr-tools approve` in their own terminal.' };
    if (relPath === '.bcr/config.json') return mode === 'off' ? null : { level: 'ask', why: 'BCR: .bcr/config.json controls gates and safety guards. Approve only if you intend this settings change.' };
    if (!config && relPath.startsWith('.bcr/')) return { level: 'ask', why: 'BCR: project config is unreadable, so this .bcr/ edit needs your approval.' };
    if (mode === 'off') return null;
    const g = L.matchGlobs(relPath, globs);
    if (!g) return null;
    if (mode === 'deny') {
      const appr = activeApprovalFor(root, relPath);
      if (appr) return null;
      return { level: 'deny', why: `BCR: ${relPath} is protected (matches "${g}") and protection_mode is "deny". A human must authorise it first, in their own terminal: node <bcr>/bin/bcr-tools.js approve --cr <CR/REQ/SR id> --paths "${g}" --hours 4. Do not try to work around this guard; explain the intended change and its authority to the user.` };
    }
    return { level: 'ask', why: `BCR: ${relPath} is a protected path (matches "${g}"). Approve only if this change is authorised by an approved requirement or change request.` };
  };

  const toRel = p => {
    if (!p || typeof p !== 'string') return null;
    const abs = path.resolve(cwd, p);
    const r = L.toPosix(path.relative(root, abs));
    if (!r || r.startsWith('..') || path.isAbsolute(r)) return null;
    return r;
  };

  if (['Edit', 'Write', 'MultiEdit', 'NotebookEdit'].includes(tool)) {
    const r = toRel(input.file_path || input.notebook_path || input.path);
    if (!r) process.exit(0);
    const c = classify(r);
    if (c) decide(c.level, c.why);
    process.exit(0);
  }

  if (tool === 'Bash') {
    const cmd = String(input.command || '');
    if (/bcr-tools(\.js)?["']?\s+approve\b/.test(cmd)) {
      decide('deny', 'BCR: approvals must be created by a human in their own terminal, never by the assistant.');
    }
    const writes = WRITE_HINTS.test(cmd);
    if (!writes) process.exit(0);
    const tokens = cmd.split(/[\s;&|()<>]+/).map(t => t.replace(/^['"]|['"]$/g, '').replace(/^\d?>+/, '')).filter(t => t && /[./\\]/.test(t) && !t.startsWith('-'));
    let worst = null;
    for (const t of tokens) {
      const r = toRel(t);
      if (!r) continue;
      const c = classify(r);
      if (!c) continue;
      if (!worst || c.level === 'deny') worst = { ...c, why: c.why + ' (shell command may modify it)' };
      if (worst.level === 'deny') break;
    }
    if (worst) decide(worst.level, worst.why);
    process.exit(0);
  }
  process.exit(0);
}

try { main(); } catch { process.exit(0); }
