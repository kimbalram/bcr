#!/usr/bin/env node
'use strict';
/*
 * BCR post-edit — Claude Code PostToolUse hook for Edit/Write/MultiEdit.
 * 1. Logs edits to .bcr/logs/edits.log (marking protected paths).
 * 2. Runs config.fast_check.command on matching files ({file} = absolute path,
 *    {rel} = project-relative path). On failure, feeds the output back to Claude
 *    (exit code 2) so it fixes the problem right away.
 */

const path = require('path');
const fs = require('fs');
const cp = require('child_process');

let L;
try { L = require(path.join(__dirname, '..', 'bin', 'lib.js')); } catch { process.exit(0); }

function main() {
  let data;
  try { data = JSON.parse(fs.readFileSync(0, 'utf8')); } catch { process.exit(0); }
  const input = data.tool_input || {};
  const file = input.file_path || input.notebook_path;
  if (!file) process.exit(0);
  const cwd = data.cwd || process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const root = L.findRoot(cwd);
  if (!root) process.exit(0);
  const abs = path.resolve(cwd, file);
  const rel = L.toPosix(path.relative(root, abs));
  if (rel.startsWith('..')) process.exit(0);

  let config;
  try { config = L.loadConfig(root); } catch { process.exit(0); }

  try {
    const prot = L.matchGlobs(rel, (config.safety && config.safety.protected_paths) || []);
    const logDir = path.join(root, '.bcr', 'logs');
    fs.mkdirSync(logDir, { recursive: true });
    fs.appendFileSync(path.join(logDir, 'edits.log'), `${L.nowIso()}\t${data.tool_name || ''}\t${rel}${prot ? '\tPROTECTED' : ''}\n`);
  } catch { /* logging is best effort */ }

  const fc = config.fast_check || {};
  const command = (fc.command || '').trim();
  if (!command) process.exit(0);
  if (!L.matchGlobs(rel, fc.match || ['**/*'])) process.exit(0);

  const quoted = s => (process.platform === 'win32' ? `"${s}"` : `'${String(s).replace(/'/g, `'\\''`)}'`);
  const cmd = command.replace(/\{file\}/g, quoted(abs)).replace(/\{rel\}/g, quoted(rel));
  const r = cp.spawnSync(cmd, { cwd: root, shell: true, encoding: 'utf8', timeout: (fc.timeout_seconds || 60) * 1000, maxBuffer: 16 * 1024 * 1024 });
  if (r.status === 0) process.exit(0);
  const outText = ((r.stdout || '') + '\n' + (r.stderr || '')).trim();
  const trimmed = outText.length > 6000 ? outText.slice(0, 6000) + '\n… (truncated)' : outText;
  process.stderr.write(`BCR fast check failed for ${rel} (command: ${cmd})${r.error ? ' — ' + r.error.message : ''}\n${trimmed}\nFix the issue without weakening checks or adding blanket suppressions.\n`);
  process.exit(2);
}

try { main(); } catch { process.exit(0); }
