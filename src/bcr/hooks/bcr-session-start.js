#!/usr/bin/env node
'use strict';
/*
 * BCR session start — Claude Code SessionStart hook.
 * Prints a short project status (added to Claude's context) when a .bcr/ project exists.
 */

const path = require('path');
const fs = require('fs');

let L;
try { L = require(path.join(__dirname, '..', 'bin', 'lib.js')); } catch { process.exit(0); }

function main() {
  let data = {};
  try { data = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { data = {}; }
  const cwd = data.cwd || process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const root = L.findRoot(cwd);
  if (!root) process.exit(0);
  const st = L.parseFrontmatter(L.readText(path.join(root, '.bcr', 'STATE.md'), '')).data;
  const lines = [];
  lines.push(`BCR project detected: ${st.project || '(unnamed)'}${st.milestone ? ' · milestone: ' + st.milestone : ''}${st.current_phase ? ' · phase ' + st.current_phase + ' (' + (st.phase_status || '?') + ')' : ''}`);
  if (st.next_action) lines.push(`Next action: ${st.next_action}`);
  if (L.exists(path.join(root, '.bcr', 'HANDOFF.md'))) lines.push('A handoff note exists (.bcr/HANDOFF.md) — suggest /bcr-resume.');
  lines.push('BCR rules: use .bcr/GLOSSARY.md terms; never change limits, protection timing, safe states or interlocks without an approved ID/CR; never claim evidence you do not have. /bcr-help lists commands.');
  process.stdout.write(lines.join('\n') + '\n');
  process.exit(0);
}

try { main(); } catch { process.exit(0); }
