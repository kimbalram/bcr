<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/bcr-logo-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/bcr-logo-light.png">
    <img alt="BCR — Battery CodeR" src="docs/assets/bcr-logo-light.png" width="320">
  </picture>
</p>

# BCR — Battery CodeR

**A spec-driven, safety-aware Claude Code framework for battery energy storage system software.**

BCR turns Claude Code into a disciplined engineering team for BESS software: BMS, PCS,
EMS, PPC, thermal management, fire/gas safety, gateways, or any other controller in an
energy storage system. It works for any chemistry, topology, hierarchy, market and
toolchain, because you define those per project instead of BCR assuming them.

It is built on the same ideas as general spec-driven Claude Code frameworks: keep durable
project memory in files, keep the main session lean, and give heavy work to fresh-context
subagents. On top of that it adds what embedded, safety-relevant energy software needs:

| Need | What BCR does |
|---|---|
| Know why every line of code exists | Hazard → safety goal → safety requirement → requirement → code (`@req`) → test (`@verifies`) → evidence, built and checked by a tool |
| Interfaces between vendors and controllers | `.bcr/icd/` as the source of truth; code checked against it |
| "Done" means verified, not "tests pass" | A configurable verification ladder: build, static analysis, unit, coverage, budgets, MIL/SIL/PIL, HIL, bench, FAT, site, grid compliance |
| Don't let an AI touch protections casually | Hooks guard protected paths; agents may not change limits, timing, safe states or interlocks without an approved ID or change request |
| Every project names things differently | `.bcr/GLOSSARY.md` defines levels, controllers, signs, units; every agent uses your words |
| Human tests on rigs | Generates HIL/bench/FAT procedures and records your results as evidence |
| Audits and releases | DVP export, trace reports, release evidence packs with human-only sign-off |

---

## Install

Requirements: [Claude Code](https://docs.claude.com/en/docs/claude-code/overview) and Node.js 18 or later.

```bash
# from the unpacked BCR folder
node install.js --dir /path/to/your/project     # project-local (recommended: versioned with the repo)
node install.js --global                        # or for all your projects (~/.claude)
```

**Windows:** double-click `install.cmd` (not `install.js`; double-clicking a `.js` file
runs Windows Script Host instead of Node and fails with "Invalid character"). Or, in a
terminal opened in the BCR folder: `node install.js --dir "C:\path\to\project"`.

Options: `--no-hooks` (skip guard hooks), `--uninstall`, `--dry-run`.
Re-running the installer upgrades in place and never touches your `.bcr/` project data.

Then start (or restart) Claude Code in the project folder and run `/bcr-help`.

---

## Quick start

```text
/bcr-map-codebase            # only if there is existing code
/bcr-new-project             # interview → PROJECT, GLOSSARY, SYSTEM, TARGETS, STANDARDS,
                             # config (gates, protected paths), research, requirements, roadmap
/bcr-hazard                  # propose hazards, safety goals, safety requirements (you approve)
/bcr-icd pcs-link create docs/pcs.dbc
/bcr-discuss-phase 1         # settle edge cases, fault reactions, parameters, verification
/bcr-plan-phase 1            # research → plans → independent plan check
/bcr-execute-phase 1         # parallel executors, atomic commits, safety checkpoints
/bcr-verify-phase 1          # gates + trace + verifier verdict
/bcr-hil-prep 1              # procedures for your rig → run them → /bcr-record-results 1
```

Use `/clear` freely between steps; `/bcr-progress` or `/bcr-resume` picks up from `.bcr/STATE.md`.

---

## Commands

| Command | Purpose |
|---|---|
| `/bcr-new-project` | Initialise `.bcr/`: scope, nomenclature, architecture, targets, compliance basis, gates, requirements, roadmap |
| `/bcr-map-codebase` | Map existing code: structure, tasks/ISRs, interfaces, safety functions, conventions, tests, concerns |
| `/bcr-research <topic>` | Sourced research on algorithms, hardware, protocols, standards, vendors |
| `/bcr-hazard [scope]` | Hazard log, safety goals, safety requirements, protection layers, limit parameters (proposed → approved by humans) |
| `/bcr-requirements [scope]` | Testable, traceable requirements |
| `/bcr-icd <id> [mode]` | Create/update/diff interface definitions; check code against them |
| `/bcr-discuss-phase [N]` | Capture decisions for a phase |
| `/bcr-plan-phase [N]` | Research, plan, and independently check a phase |
| `/bcr-execute-phase [N]` | Execute plans in waves with fresh executors |
| `/bcr-verify-phase [N]` | Run the gate ladder, audit trace, get a verdict, plan fixes |
| `/bcr-hil-prep N [gate]` | Human-executable procedures for manual gates |
| `/bcr-record-results N` | Record manual test results as evidence |
| `/bcr-review [scope]` | Independent BESS-aware code review |
| `/bcr-trace [mode]` | Build/check/audit traceability, impact analysis, DVP export |
| `/bcr-change-impact <item>` | Impact analysis and change request before changing anything significant |
| `/bcr-quick <task>` | Small change, same rules |
| `/bcr-debug <symptom>` | Hypothesis-driven debugging with a persistent debug file |
| `/bcr-add-phase`, `/bcr-new-milestone` | Grow the roadmap |
| `/bcr-release <version>` | Release evidence pack for sign-off |
| `/bcr-progress`, `/bcr-pause`, `/bcr-resume` | Status and session continuity |
| `/bcr-settings`, `/bcr-profile`, `/bcr-doctor`, `/bcr-help` | Configuration, profiles, health check, help |

### Agents

`bcr-project-researcher`, `bcr-codebase-mapper`, `bcr-safety-analyst`,
`bcr-requirements-engineer`, `bcr-interface-engineer`, `bcr-roadmapper`,
`bcr-phase-researcher`, `bcr-planner`, `bcr-plan-checker`, `bcr-executor`,
`bcr-test-engineer`, `bcr-verifier`, `bcr-code-reviewer`, `bcr-trace-auditor`,
`bcr-debugger`.

---

## Universal by design

BCR never hard-codes a hierarchy, level names, chemistry, topology, standard set or tool.

- **Nomenclature**: `.bcr/GLOSSARY.md` lists every level (any depth: cell → … → site, or
  stack → bay → hall for a flow battery), every controller node, sign conventions, units
  and definitions (SOC, SOH, fault severities). Agents translate BCR's neutral roles
  (`storage-element`, `level-n grouping`, `controller node`, `safe state`) into your terms.
- **Subsystems**: built-in profiles for BMS, PCS, EMS, PPC, TMS, FSS and gateways are
  knowledge packs, not constraints. Customise them or add your own with `/bcr-profile`
  (aux power, metering, DC microgrid controller, charger …).
- **IDs**: prefixes are configurable (`config.json → ids`), e.g. `SWR-` instead of `REQ-`.
- **Tools**: gates are whatever commands your project runs — make, CMake, vendor IDE CLIs,
  Ceedling, GoogleTest, pytest, cppcheck, PC-lint, Polyspace, MATLAB/Simulink Test,
  PLC compilers, HIL automation APIs — or manual.
- **Models are optional**: model-based design is supported (MIL/SIL/PIL gates,
  `trace-links.csv` for model elements) but nothing requires it.

---

## Project files (`.bcr/`)

Commit this folder; it is the project's memory.

| File | Purpose |
|---|---|
| `config.json` | Paths, targets, gates, protected paths, trace rules, git, workflow mode |
| `PROJECT.md` | Scope, stakeholders, constraints, decisions, open questions |
| `GLOSSARY.md` | Nomenclature, sign conventions, units, definitions |
| `SYSTEM.md` | Subsystems, controller nodes, authority, safe states, modes, interfaces, timing chains |
| `TARGETS.md` | Per build target: processor, OS/RTOS, toolchain, coding standard, budgets, tasks |
| `STANDARDS.md` | Confirmed compliance basis and integrity scheme |
| `SAFETY.md` | Hazards, safety goals, safety requirements, protection layers, limit parameters |
| `REQUIREMENTS.md` | Requirements |
| `icd/` | Interface control documents |
| `ROADMAP.md`, `STATE.md` | Milestones/phases; current position and next action |
| `phases/NN-name/` | CONTEXT, RESEARCH, PLANs, SUMMARYs, PLAN-CHECK, VERIFICATION, TEST-PROCEDURES, RESULTS, gate logs |
| `TRACE.csv`, `TRACE-REPORT.md`, `DVP-EXPORT.csv` | Generated traceability outputs |
| `codebase/`, `research/`, `reviews/`, `changes/`, `deviations/`, `debug/`, `quick/`, `releases/` | Supporting records |

---

## Configuring gates

Each gate in `.bcr/config.json → gates` is `auto` (BCR runs `command`), `manual` (a human
runs it; results via `/bcr-record-results`) or `n/a`. A command can be a string or an
object keyed by target id (`"*"` = default).

**MCU firmware (C, make + Ceedling + cppcheck)**

```json
{ "id": "build",  "kind": "auto", "required": true, "command": "make -C fw all WERROR=1" },
{ "id": "static", "kind": "auto", "required": true, "command": "cppcheck --addon=misra --error-exitcode=1 --enable=warning,style -I fw/inc fw/src" },
{ "id": "unit",   "kind": "auto", "required": true, "command": "cd fw && ceedling test:all" },
{ "id": "resources", "kind": "auto", "required": false, "command": "python tools/check_map.py build/app.map --flash 512K --ram 128K" },
{ "id": "hil",    "kind": "manual", "required": true }
```

**Several targets (e.g. two controller nodes plus a site controller)**

```json
{ "id": "unit", "kind": "auto", "required": true,
  "command": { "node-a": "cmake --build build/a --target test", "node-b": "cmake --build build/b --target test", "site": "pytest -q site/tests" } }
```

**Embedded Linux / Python EMS**

```json
{ "id": "static", "kind": "auto", "required": true, "command": "ruff check ems && mypy ems" },
{ "id": "unit",   "kind": "auto", "required": true, "command": "pytest -q --maxfail=1 ems/tests" }
```

**Model-based design (MATLAB on the command line)**

```json
{ "id": "mil", "kind": "auto", "required": true, "command": "matlab -batch \"results = runtests('tests/mil'); assertSuccess(results)\"" }
```

`fast_check` runs after every edit on matching files (`{file}` = absolute path), e.g.
`"command": "clang-format --dry-run --Werror {file}"`. Failures are fed straight back
to Claude.

Gate results (with commit hash, duration and logs) are stored per phase in
`.bcr/phases/NN-*/gates/`.

---

## Safety guardrails

- **Protected paths** (`config.json → safety.protected_paths`, globs) — protection logic,
  limit-parameter files, safe-state handling, safety PLC code.
  - `protection_mode: "ask"` (default): Claude Code asks you before each edit.
  - `protection_mode: "deny"`: edits are blocked until a human creates a time-limited,
    path-scoped approval **in their own terminal**:
    ```bash
    node .claude/bcr/bin/bcr-tools.js approve --cr CR-007 --paths "fw/src/protection/**" --hours 4 --by "Jane Doe"
    ```
    (The command refuses to run from inside Claude Code, and the guard blocks attempts to call it.)
  - `.bcr/config.json` edits always ask; `.bcr/approvals/` is never writable by the assistant.
- **Agent rules** (`references/safety-principles.md`): no changes to limits, thresholds,
  timing, safe states or interlocks without an approved requirement or CR; never weaken a
  check to pass; never claim evidence that does not exist; estimation never the only guard
  in a protection path; fail towards the safe state; flag assumptions.
- **Human sign-off** is required for safety analysis results, safety requirements,
  protected code, waivers and releases. Agents leave approval fields empty.

Hooks are guardrails, not a security boundary. They complement, and do not replace,
your safety process, independent review and verification.

---

## Traceability

Define items in `.bcr/*.md` by heading (`### REQ-BMS-012 — Title`) or as the first cell of
a table row, link parents with `Derived from:` / `Mitigates:`, tag code with
`@req REQ-BMS-012` and tests with `@verifies REQ-BMS-012` in any comment syntax, record
manual results as table rows with `PASS/FAIL/BLOCKED/WAIVED`, and link models or hardware
in `.bcr/trace-links.csv`.

```bash
node .claude/bcr/bin/bcr-tools.js trace build             # TRACE.csv + TRACE-REPORT.md
node .claude/bcr/bin/bcr-tools.js trace check --strict    # CI-friendly exit code
node .claude/bcr/bin/bcr-tools.js trace impact SR-004
node .claude/bcr/bin/bcr-tools.js dvp export              # for your DVP / test management
```

### CI example

```yaml
- run: node .claude/bcr/bin/bcr-tools.js trace check
- run: node .claude/bcr/bin/bcr-tools.js gates run --only build,static,unit
```

---

## Extending BCR

- **Profiles**: `/bcr-profile new <name>` or drop a file in `.bcr/profiles/`.
- **Gates**: add any gate id to `config.json` (e.g. `cyber`, `endurance`, `emc`).
- **Agents/workflows**: edit files under `.claude/bcr/` and `.claude/agents/`; reinstalling
  overwrites them, so keep your changes in the BCR source folder and re-run the installer.
- **Tests for BCR itself**: `node test/run-tests.js`.

---

## Limitations and responsibility

BCR helps produce engineering artifacts and evidence faster. It does not certify anything,
and it does not replace qualified engineers, independent review, a functional-safety
process, or the judgement of certification bodies. Using AI-generated code in safety
functions has tool-qualification implications under several standards; your safety
manager decides how BCR output is reviewed and qualified. The standards list in
`references/standards-landscape.md` is orientation only; confirm applicability and
current editions for your project.

See `docs/ARCHITECTURE.md` for the design.

---

## Brand assets

| File | Use |
|---|---|
| `docs/assets/bcr-logo-light.png` | Light backgrounds (640 px, used by this README in light mode) |
| `docs/assets/bcr-logo-dark.png` | Dark backgrounds (640 px, used by this README in dark mode) |
| `docs/assets/bcr-logo-light-full.png`, `bcr-logo-dark-full.png` | Full resolution (1254 px) for slides and documents |

The README picks the right logo automatically through `<picture>` with `prefers-color-scheme`
(GitHub, GitLab and most Markdown viewers that support HTML).
