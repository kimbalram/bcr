# Workflow: hazard and safety analysis

Creates or extends `.bcr/SAFETY.md`. BCR proposes; the safety owner approves.

1. Read `.bcr/STANDARDS.md` and `config.json → safety.integrity_scheme`. Determine:
   - scope (arguments: `system`, a subsystem, a function, a phase, or a CR id);
   - method: use the project's method if recorded in `SAFETY.md`; otherwise ask the user
     (HAZOP / HARA / FMEA / FTA / STPA / own). Default suggestion: HARA-style hazard log
     plus FMEA for detailed functions.
   - severity/likelihood scales: use the project's; if none, the analyst proposes them.
2. Gather inputs: existing analyses (user documents), `SYSTEM.md` safe states,
   `codebase/SAFETY-FUNCTIONS.md` if brownfield, ICDs for interfaces in scope.
3. Spawn `bcr-safety-analyst` with scope, method, paths and output note path
   `.bcr/research/safety-review-<YYYY-MM-DD>.md`.
4. Review the result yourself briefly: items are in project terms, IDs are unique,
   every SG has a safe state, every SR has allocation, reaction budget and verification,
   limit values without sources are TBD.
5. 🛑 Present to the user: counts, the hazard list (ID — hazard — severity), safety
   goals, assumptions and data needed. Ask the safety owner to approve, change or
   reject items. Record approvals in `SAFETY.md §8` (date, reviewer, scope, outcome)
   and set statuses accordingly. Never mark items approved without an explicit human
   decision in this conversation.
6. If new SRs were approved, offer `/bcr-requirements` to refine them into software
   requirements, and update `config.json → safety.protected_paths` if new protection
   code locations are implied.
7. `node {{BCR_HOME}}/bin/bcr-tools.js trace build`; state log; commit `.bcr/SAFETY.md`
   (type `safety`, scope `bcr`).
