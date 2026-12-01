# Workflow: quick task

For small, well-understood changes that do not justify a phase. Same rules, less ceremony.

1. Describe the task from arguments. Classify:
   - touches safety behaviour, limit parameters, safe states, interlocks or protected
     paths → it still needs an authorising ID/CR; if none exists, stop and offer
     `/bcr-change-impact` first;
   - touches an interface definition → ICD must be updated first (`/bcr-icd`);
   - larger than ~3 files or unclear behaviour → suggest a phase instead (⏸ guided).
2. Create `.bcr/quick/<NNN>-<slug>/QUICK.md` from `{{BCR_HOME}}/templates/phase/QUICK.md`
   (NNN = next three-digit number in `.bcr/quick/`). Write a 1–5 step plan and the IDs affected.
3. Write a minimal plan file `PLAN.md` in the same directory in the standard plan format
   (one or two tasks) and spawn one `bcr-executor` on it, summary path `SUMMARY.md`.
   (For trivial non-code edits, do it inline.)
4. Run `node {{BCR_HOME}}/bin/bcr-tools.js gates run --only build,static,unit` (auto gates only).
5. Fill the Result section; trace build; state log
   `state log "/bcr-quick" "<NNN> <slug>: <result>"`.
