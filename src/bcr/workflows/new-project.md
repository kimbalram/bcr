# Workflow: new project

Sets up `.bcr/` for a BESS software project: scope, nomenclature, architecture, targets,
compliance basis, verification capability, optional research, requirements and roadmap.

Read `{{BCR_HOME}}/references/questioning.md` and `{{BCR_HOME}}/references/orchestration.md` first.

## 0. Pre-flight

1. If `.bcr/config.json` exists, stop and tell the user the project is already
   initialised; suggest `/bcr-progress`, `/bcr-new-milestone` or `/bcr-settings`.
2. Check for an existing codebase (source files outside `.bcr/`/`.claude/`). If there is
   one and `.bcr/codebase/` does not exist, recommend running `/bcr-map-codebase` first.
   In guided mode ask; in any case offer to continue without it.
3. Scaffold: `node {{BCR_HOME}}/bin/bcr-tools.js init`
4. Look for documents the user already has (specs, datasheets, architecture docs, DVP,
   hazard analyses, DBC/register maps) in the repo or as attachments, and read them.

## 1. Understand the project (interview)

Ask an open question first: *"What are you building, for which energy storage system,
and what does done look like for the first milestone?"*

Then fill gaps from the checklist in `questioning.md`, in batches of up to 4 questions,
using AskUserQuestion where available. Skip anything already answered by documents or code.
Record "not decided" answers as open questions.

Important topics to confirm explicitly:
- Which subsystems and controller nodes this project builds (and which it only interfaces to)
- Every level of the storage hierarchy and every controller node **in the project's own terms**
- Sign conventions, units, SOC/SOH definitions
- Safe state for each subsystem in scope
- Integrity scheme and who signs off safety items
- Which verification gates exist and which can run by command

## 2. Write the foundation files

Fill from templates (already copied by `init`), using the user's words:

| File | Content |
|---|---|
| `.bcr/PROJECT.md` | scope, stakeholders, constraints, success criteria, open questions |
| `.bcr/GLOSSARY.md` | hierarchy levels, controller nodes, subsystems + profiles, signs, units, definitions |
| `.bcr/SYSTEM.md` | subsystems/nodes, authority, safe states, modes, interface list, timing chains, profiles used |
| `.bcr/TARGETS.md` | one section per build target |
| `.bcr/STANDARDS.md` | only what the user confirmed; mark the rest as open questions |
| `.bcr/icd/INDEX.md` | list of interfaces (details come later via `/bcr-icd`) |

Then update `.bcr/config.json`:
- `project.name`, `project.code`
- `workflow.interaction` (guided/autonomous) and `workflow.depth` (lean/standard/rigorous)
- `paths` and `targets[]` matching `TARGETS.md`
- `safety.integrity_scheme`, `safety.protected_paths` (propose globs for protection
  logic, limit-parameter files, safe-state handling, safety PLC code; confirm with user)
- `gates[]`: set `kind` (auto/manual/n/a), `required` and `command` for what exists.
  If commands are unknown, leave them empty and list that as a follow-up.
- `fast_check.command` if the user has a quick per-file check (e.g. a formatter or a
  single-file static analysis); `{file}` is replaced by the edited file path.
- `git.enabled` based on whether the repo uses git.

If the project uses subsystem types not covered by built-in profiles, copy
`{{BCR_HOME}}/profiles/_custom-template.md` to `.bcr/profiles/<name>.md` and fill what is known.

⏸ Show the user a short summary of the foundation (hierarchy, nodes, safe states,
gates, protected paths) and ask for corrections.

## 3. Research (optional, recommended for new domains)

If `workflow.research_before_planning` is true and the user agrees, spawn
`bcr-project-researcher` agents **in parallel**, one per focus area the project needs
(choose 2–4, e.g. "functions and pitfalls for <subsystems>", "compliance basis for
<market/application>", "<protocol/vendor> integration", "<chemistry> implications for
estimation and protection"). Output: `.bcr/research/<topic>.md`.

Summarise findings for the user in ≤ 10 lines; update STANDARDS.md only with items the
user confirms.

## 4. Safety baseline

Ask whether to run the initial hazard analysis now (recommended before requirements
when any subsystem in scope has safety functions). If yes, follow
`{{BCR_HOME}}/workflows/hazard.md` for the whole system scope. If an analysis already
exists elsewhere, import its items into `SAFETY.md` instead (keep their IDs if they have them).

## 5. Requirements

Spawn `bcr-requirements-engineer` with all foundation files, research, SAFETY.md and
user documents, scope = first milestone. Output: `.bcr/REQUIREMENTS.md`.

⏸ Present a compact list (ID — title — safety yes/no) grouped by subsystem; ask the
user to confirm, cut or add. Apply changes. Requirements the user approves get
`Status: approved`. 🛑 Safety requirements are approved only by the safety owner;
record who approved.

## 6. Roadmap

Spawn `bcr-roadmapper` for the first milestone. Then create phase directories:
`node {{BCR_HOME}}/bin/bcr-tools.js phase create <N> "<name>"` for each phase.

⏸ Show the phase list; adjust on request.

## 7. Finish

- `node {{BCR_HOME}}/bin/bcr-tools.js trace build`
- `node {{BCR_HOME}}/bin/bcr-tools.js state set project="<name>" milestone="<m1 name>" current_phase=1 phase_status=not-started next_action="/bcr-discuss-phase 1"`
- `node {{BCR_HOME}}/bin/bcr-tools.js state log "/bcr-new-project" "initialised"`
- Commit `.bcr/` if git is enabled: `docs(bcr): initialise project`.
- Tell the user: what was created, open questions, gates still unconfigured, and the
  next command (`/bcr-discuss-phase 1`, or `/bcr-icd` if interfaces must be defined first).
