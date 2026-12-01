# Workflow: discuss a phase

Captures the decisions the user cares about before planning, into `CONTEXT.md`.

1. Resolve phase `N` (argument, else `current_phase` from STATE). Get the directory:
   `node {{BCR_HOME}}/bin/bcr-tools.js phase dir N` (create it with `phase create` if missing).
2. Read the phase section of `ROADMAP.md`, its requirements, related SRs, ICDs, and the
   profiles for the subsystems involved. Read `codebase/` maps for brownfield.
3. Identify **gray areas** — places where a reasonable engineer could choose differently
   and the choice matters: behaviour on edge cases and faults, sequences, timing,
   parameters and where their values come from, latching/recovery, mode interactions,
   interface fallbacks, diagnostics and logging, verification approach and rigs.
   Use the "Questions to ask in discuss-phase" sections of the relevant profiles.
4. Ask about them in batches of up to 4 (AskUserQuestion where available), offering
   concrete options. Skip what requirements already settle. Stop when the user says
   "enough" or the gray areas are covered.
5. Write `CONTEXT.md` from `{{BCR_HOME}}/templates/phase/CONTEXT.md`:
   decisions (with who decided), behaviour details, safety notes (safety IDs,
   protected files likely touched — check with
   `node {{BCR_HOME}}/bin/bcr-tools.js protected <path>`, limit parameters),
   verification expectations, open questions.
6. If a decision changes or adds a requirement, update `REQUIREMENTS.md` (⏸ confirm) —
   for safety requirements follow `hazard.md` / CR process instead.
7. `state set current_phase=N phase_status=discussed next_action="/bcr-plan-phase N"`;
   state log; commit `docs(bcr): phase N context`.
