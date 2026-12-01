# Workflow: requirements

Creates or updates requirements in `.bcr/REQUIREMENTS.md`.

1. Scope from arguments: `all`, a subsystem/scope tag, a feature, a source document
   path, or `from-safety` (refine approved SRs into software requirements).
2. Spawn `bcr-requirements-engineer` with the scope and paths to foundation files,
   `SAFETY.md`, `icd/`, research, codebase maps and source documents.
3. ⏸ Present changes compactly (ID — title — type — safety — verification). Ask the
   user to approve, edit or drop. Apply decisions; approved items get `Status: approved`.
   🛑 Requirements marked `Safety: yes` need the safety owner's approval.
4. If requirements were added for the current milestone, check `ROADMAP.md`: every
   approved requirement must map to a phase. Offer to update the roadmap (spawn
   `bcr-roadmapper` in extend mode) or `/bcr-add-phase`.
5. `node {{BCR_HOME}}/bin/bcr-tools.js trace build` and report new gaps.
6. State log; commit (`docs(bcr): requirements <scope>`).
