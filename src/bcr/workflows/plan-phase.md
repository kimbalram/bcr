# Workflow: plan a phase

Produces checked, executable plans for phase `N`.

1. Resolve phase `N` and its directory (`bcr-tools phase dir N`). If `CONTEXT.md` is
   missing, recommend `/bcr-discuss-phase N` (guided: ask; autonomous: continue and note it).
2. Pre-checks:
   - every requirement in scope is `approved` (proposed safety items block planning of
     the functions they cover — tell the user);
   - ICDs needed by the phase exist with no blocking open items;
   - required gates for the phase have commands or are manual (warn otherwise).
3. **Research** (if `workflow.research_before_planning` and `RESEARCH.md` is missing or
   arguments include `--research`): spawn `bcr-phase-researcher`. Check `RESEARCH.md` exists.
   Surface blocking unknowns to the user before planning.
4. **Plan**: spawn `bcr-planner` with the phase directory and paths. Check that
   `NN-PP-PLAN.md` files exist with valid frontmatter.
5. **Check** (if `workflow.plan_check`): spawn `bcr-plan-checker`. If verdict is `ISSUES`
   with blocking items, spawn `bcr-planner` again in revision mode with the
   `PLAN-CHECK.md` path. Repeat up to `workflow.max_plan_check_iterations`. If still
   failing, show the remaining issues to the user and ask how to proceed.
6. **Present** (⏸): a table of plans — wave, title, IDs, files, safety flag, protected
   flag — plus checkpoints (🛑 items) and any blocked tasks.
7. `state set current_phase=N phase_status=planned next_action="/bcr-execute-phase N"`;
   state log; commit `docs(bcr): phase N plans`.
