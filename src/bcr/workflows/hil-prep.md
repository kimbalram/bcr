# Workflow: prepare manual test procedures

Arguments: `<phase> [gate]` — gate defaults to every `manual` gate required for the phase.

1. Resolve phase directory; read `VERIFICATION.md` (if present) for pending items, and
   `config.json → gates` for the manual gates.
2. Ask the user (if not recorded in `TARGETS.md`/`PROJECT.md`) about the rig: what it
   simulates, which faults it can inject, what is measured and logged, limits of the rig.
3. Spawn `bcr-test-engineer` with gate, phase directory, IDs needing manual evidence and
   the rig description. Output: `TEST-PROCEDURES.md` (append a section per gate if it
   exists).
4. Create or extend `RESULTS.md` from `{{BCR_HOME}}/templates/phase/RESULTS.md` with one
   empty row per test case (Result left blank).
5. Mark the gates as pending:
   `node {{BCR_HOME}}/bin/bcr-tools.js gates record <gate> PENDING --phase N --evidence "procedures prepared"`
6. Tell the user: number of test cases, estimated duration, the file to fill in, and to
   run `/bcr-record-results N` afterwards (they can paste results, attach logs, or edit
   `RESULTS.md` directly).
