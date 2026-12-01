# Workflow: change impact

Arguments: an ID (`REQ-…`, `SR-…`, `IF-…`, `HAZ-…`), an ICD signal name, a limit
parameter name, a file path, or a free-text description of the change.

1. Get the next CR id: `node {{BCR_HOME}}/bin/bcr-tools.js next-id CR` and create
   `.bcr/changes/CR-<n>.md` from `{{BCR_HOME}}/templates/CHANGE-IMPACT.md`.
2. Mechanical impact: `bcr-tools trace build`, then `bcr-tools trace impact <item>` for
   each affected ID or file. For signals and parameters, grep code, ICDs, tests and
   `.bcr/` for the name.
3. Judgement impact: spawn `bcr-trace-auditor` (output `.bcr/changes/CR-<n>-trace.md`)
   and, if anything safety-related is touched or unclear, `bcr-safety-analyst` in change
   mode (it may propose new or modified HAZ/SG/SR as `proposed`). Run them in parallel.
4. Fill the CR: impacted items, re-verification needed (which gates for which scope),
   counterparties to inform (from ICD owners), implementation plan (quick task or phase).
5. 🛑 Present the CR to the user. Safety-related changes need the safety owner's
   approval. Record `Approved by` only from an explicit human decision.
6. On approval: offer `/bcr-quick` (small) or `/bcr-add-phase` (larger). Protected-path
   edits will reference this CR id.
7. Trace build; state log; commit `docs(bcr): CR-<n>`.
