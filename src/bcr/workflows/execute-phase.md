# Workflow: execute a phase

Runs all plans of phase `N` in waves, one fresh `bcr-executor` per plan.

1. Resolve phase `N` and directory. List plans and their frontmatter (`wave`,
   `depends_on`, `status`, `touches_protected`). Skip plans with `status: done`.
2. Record the phase start point for later review:
   `node {{BCR_HOME}}/bin/bcr-tools.js state set phase_start_commit=$(git rev-parse HEAD 2>/dev/null || echo none)`
   (only if not already set for this phase).
3. Check the working tree is clean (if git is enabled). If not, ask the user whether to
   commit, stash or continue.
4. For each wave in order:
   a. Plans with `touches_protected: true`: 🛑 before spawning, tell the user which
      protected files the plan will edit and why (cite the authorising IDs). In `ask`
      protection mode the user will also see permission prompts for each edit; in `deny`
      mode they must create an approval first with
      `node {{BCR_HOME}}/bin/bcr-tools.js approve --cr <CR/ID> --paths "<globs>" --hours <h>`
      **in their own terminal**. Never run `approve` yourself.
   b. Spawn one `bcr-executor` per plan in the wave **in parallel** (if
      `workflow.parallel_execution`; otherwise sequentially), passing the plan path and
      summary path.
   c. When they return, check each `SUMMARY.md` exists and plan status is updated.
   d. If a plan is `blocked` or `partial`: show the reason. Options: fix inline (small
      and non-safety), re-plan (`/bcr-plan-phase N` for that plan), or ask the user.
      Do not start dependent plans.
   e. `state set current_plan=<last plan> phase_status=executing`.
5. After all waves: run fast gates as a smoke test:
   `node {{BCR_HOME}}/bin/bcr-tools.js gates run --phase N --only build,static,unit`
   (only gates that are `auto`). Report failures; fix via a new executor run if needed.
6. `state set phase_status=executed next_action="/bcr-verify-phase N"`; state log.
7. If `workflow.auto_verify_after_execute`, continue with
   `{{BCR_HOME}}/workflows/verify-phase.md`; otherwise tell the user the next command.
