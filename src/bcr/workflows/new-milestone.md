# Workflow: new milestone

1. Check the current milestone: all phases verified (or explicitly deferred). If not,
   show what is open and ask whether to continue.
2. Ask the user for the milestone goal and scope changes (new subsystems, targets,
   markets, standards, hardware revisions). Update `PROJECT.md`, `GLOSSARY.md`,
   `SYSTEM.md`, `TARGETS.md`, `STANDARDS.md` and `config.json` as needed.
3. If the system, application or hardware changed: run `hazard.md` for the changed scope.
4. Run `requirements.md` for the new scope.
5. Spawn `bcr-roadmapper` in extend mode; phase numbers continue from the last phase.
   Create phase directories with `bcr-tools phase create`.
6. `state set milestone="<name>" current_phase=<first new> phase_status=not-started next_action="/bcr-discuss-phase <n>"`;
   state log; commit.
