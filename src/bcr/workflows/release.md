# Workflow: release evidence pack

Arguments: `<version> [name]`.

1. Pre-checks: all phases in the milestone verified or explicitly deferred; working tree
   clean; tags/versions known for each target.
2. Run every auto gate on the release commit:
   `node {{BCR_HOME}}/bin/bcr-tools.js gates run` (no phase → results in `.bcr/gates/`).
3. `bcr-tools trace build` and `bcr-tools trace check --strict`.
4. Spawn `bcr-trace-auditor` (output `.bcr/releases/<version>/TRACE-AUDIT.md`).
5. `bcr-tools dvp export` and copy the CSV to `.bcr/releases/<version>/`.
6. Create `.bcr/releases/<version>/RELEASE.md` from `{{BCR_HOME}}/templates/RELEASE.md`:
   versions/commits per target, parameter sets, scope with evidence, gate summary,
   trace summary, open issues, deviations in effect (only `approved` DEVs), changes since
   the previous release (CRs, git log summary).
7. Copy or link evidence: `TRACE.csv`, `TRACE-REPORT.md`, phase `VERIFICATION.md` and
   `RESULTS.md` files, gate result JSONs.
8. 🛑 Ask the user to review. Sign-off fields are left empty for humans. Do not create
   git tags unless the user asks; when asked, use an annotated tag.
9. State log; commit `docs(release): <version> evidence pack`.
