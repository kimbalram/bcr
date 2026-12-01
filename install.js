#!/usr/bin/env node
'use strict';
/*
 * BCR (Battery CodeR) installer for Claude Code.
 *
 *   node install.js                     install into ./.claude of the current directory (project-local)
 *   node install.js --dir <project>     install into <project>/.claude
 *   node install.js --global            install into ~/.claude (all projects)
 *   node install.js --no-hooks          skip hook registration in settings.json
 *   node install.js --uninstall [--global|--dir <project>]
 *   node install.js --dry-run           show what would happen
 *
 * Project data in .bcr/ is never touched.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');

const SRC = path.join(__dirname, 'src');
const VERSION = fs.readFileSync(path.join(SRC, 'bcr', 'VERSION'), 'utf8').trim();

function parseArgs(argv) {
  const f = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    const k = a.slice(2);
    if (k === 'dir') { f.dir = argv[++i]; continue; }
    f[k] = true;
  }
  return f;
}

const posix = p => p.split(path.sep).join('/');

function listFiles(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...listFiles(full));
    else if (e.isFile()) out.push(full);
  }
  return out;
}

function main() {
  const f = parseArgs(process.argv.slice(2));
  const global = !!f.global;
  const projectDir = path.resolve(f.dir || process.cwd());
  const claudeDir = global ? path.join(os.homedir(), '.claude') : path.join(projectDir, '.claude');
  const bcrDir = path.join(claudeDir, 'bcr');
  const manifestPath = path.join(bcrDir, '.install-manifest.json');
  const settingsPath = path.join(claudeDir, 'settings.json');
  const dry = !!f['dry-run'];
  const log = m => console.log(m);

  // Path that commands/agents use to reference BCR files.
  const bcrHomeRef = global ? posix(bcrDir) : './.claude/bcr';
  const hookBase = global ? `"${posix(path.join(bcrDir, 'hooks'))}` : '"$CLAUDE_PROJECT_DIR/.claude/bcr/hooks';
  const hookCmd = name => `node ${hookBase}/${name}"`;

  const loadSettings = () => {
    if (!fs.existsSync(settingsPath)) return {};
    const raw = fs.readFileSync(settingsPath, 'utf8');
    if (!raw.trim()) return {};
    try { return JSON.parse(raw); }
    catch (e) { throw new Error(`${settingsPath} is not valid JSON (${e.message}). Fix it or use --no-hooks.`); }
  };
  const isBcrHook = h => h && typeof h.command === 'string' && /bcr[\\/]hooks[\\/]bcr-[a-z-]+\.js/.test(h.command);
  const stripBcrHooks = settings => {
    if (!settings.hooks) return settings;
    for (const ev of Object.keys(settings.hooks)) {
      settings.hooks[ev] = (settings.hooks[ev] || [])
        .map(entry => ({ ...entry, hooks: (entry.hooks || []).filter(h => !isBcrHook(h)) }))
        .filter(entry => entry.hooks.length);
      if (!settings.hooks[ev].length) delete settings.hooks[ev];
    }
    if (!Object.keys(settings.hooks).length) delete settings.hooks;
    return settings;
  };
  const writeJson = (p, obj) => { if (!dry) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n'); } };

  const oldManifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : null;

  if (f.uninstall) {
    log(`Uninstalling BCR from ${posix(claudeDir)}`);
    const files = oldManifest ? oldManifest.files : [];
    for (const r of files) {
      const p = path.join(claudeDir, r);
      if (fs.existsSync(p)) { log('  - ' + r); if (!dry) fs.unlinkSync(p); }
    }
    if (fs.existsSync(bcrDir) && !dry) fs.rmSync(bcrDir, { recursive: true, force: true });
    if (fs.existsSync(settingsPath)) writeJson(settingsPath, stripBcrHooks(loadSettings()));
    log('Done. Project data in .bcr/ was left untouched.');
    return;
  }

  log(`Installing BCR ${VERSION} (${global ? 'global' : 'project-local'}) into ${posix(claudeDir)}`);

  const plan = []; // [srcAbs, destRel]
  for (const file of listFiles(path.join(SRC, 'commands'))) plan.push([file, posix(path.join('commands', path.basename(file)))]);
  for (const file of listFiles(path.join(SRC, 'agents'))) plan.push([file, posix(path.join('agents', path.basename(file)))]);
  for (const file of listFiles(path.join(SRC, 'bcr'))) plan.push([file, posix(path.join('bcr', path.relative(path.join(SRC, 'bcr'), file)))]);

  // Remove files from a previous install that no longer exist.
  if (oldManifest) {
    const keep = new Set(plan.map(p => p[1]));
    for (const r of oldManifest.files || []) {
      if (!keep.has(r) && fs.existsSync(path.join(claudeDir, r))) { log('  - removing stale ' + r); if (!dry) fs.unlinkSync(path.join(claudeDir, r)); }
    }
  }

  let count = 0;
  for (const [src, destRel] of plan) {
    const dest = path.join(claudeDir, destRel);
    let content = fs.readFileSync(src);
    if (/\.(md|txt)$/i.test(src)) content = Buffer.from(content.toString('utf8').replace(/\{\{BCR_HOME\}\}/g, bcrHomeRef));
    if (!dry) {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, content);
      if (/\.js$/.test(dest)) { try { fs.chmodSync(dest, 0o755); } catch { /* windows */ } }
    }
    count++;
  }
  log(`  ✓ ${count} files (commands: ${plan.filter(p => p[1].startsWith('commands/')).length}, agents: ${plan.filter(p => p[1].startsWith('agents/')).length})`);
  writeJson(manifestPath, { version: VERSION, installed: new Date().toISOString(), scope: global ? 'global' : 'local', files: plan.map(p => p[1]) });

  if (!f['no-hooks']) {
    const settings = stripBcrHooks(loadSettings());
    settings.hooks = settings.hooks || {};
    const add = (event, entry) => { settings.hooks[event] = settings.hooks[event] || []; settings.hooks[event].push(entry); };
    add('PreToolUse', { matcher: 'Edit|Write|MultiEdit|NotebookEdit|Bash', hooks: [{ type: 'command', command: hookCmd('bcr-guard.js'), timeout: 10 }] });
    add('PostToolUse', { matcher: 'Edit|Write|MultiEdit', hooks: [{ type: 'command', command: hookCmd('bcr-post-edit.js'), timeout: 90 }] });
    add('SessionStart', { hooks: [{ type: 'command', command: hookCmd('bcr-session-start.js'), timeout: 10 }] });
    writeJson(settingsPath, settings);
    log(`  ✓ hooks registered in ${posix(settingsPath)}`);
  } else {
    log('  - hooks skipped (--no-hooks)');
  }

  log('');
  log('Next steps:');
  log('  1. Start Claude Code in your project folder (restart it if it was running).');
  log('  2. Run /bcr-help to see the commands.');
  log('  3. Run /bcr-new-project (or /bcr-map-codebase first for an existing codebase).');
  if (global) log('  Hooks are global but only act inside folders that contain .bcr/config.json.');
}

try { main(); } catch (e) { console.error('BCR install failed: ' + e.message); process.exit(1); }
