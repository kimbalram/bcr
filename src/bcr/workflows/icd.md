# Workflow: interface control

Arguments: `<interface-id> [create|update|check-code|diff] [source paths…]`, or `list`.

1. `list`: show `.bcr/icd/INDEX.md` with status and open-item counts; stop.
2. Resolve the interface in `SYSTEM.md §6` / `icd/INDEX.md`. If new, confirm both
   parties, physical layer and protocol with the user and add it to both files.
3. Locate sources (arguments, repo, attachments). Binary spreadsheets: convert to CSV
   with available tools before handing to the agent.
4. Spawn `bcr-interface-engineer` with mode, interface id, sources and paths to
   `GLOSSARY.md`, `SYSTEM.md`, the existing ICD file (if any), and code locations
   from `codebase/INTERFACES.md`.
5. Review the returned open items and mismatches with the user:
   - open items → owner and date in the ICD;
   - code/ICD mismatches → decide which is right. If the released ICD must change,
     follow `{{BCR_HOME}}/workflows/change-impact.md` first.
   - proposed `IF-*` requirements → ⏸ approve/edit/drop.
6. If the interface carries safety-relevant signals (limits, trip commands, safe-state
   requests), make sure the related SRs reference it and the ICD file path is considered
   for `safety.protected_paths` (ask the user).
7. Trace build; state log; commit (`docs(icd): <id> <mode>`).
